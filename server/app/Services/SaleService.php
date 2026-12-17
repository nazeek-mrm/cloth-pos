<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\Shift;
use App\Models\User;
use App\Support\Audit;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class SaleService
{
    private static function fail(string $key, string $message): never
    {
        throw ValidationException::withMessages([$key => [$message]]);
    }

    /**
     * Completes a bill: checks stock, takes prices from the database (never from the browser),
     * applies discounts and points, records payments, reduces stock and updates the customer.
     * Everything happens in one transaction, so a bill is saved fully or not at all.
     */
    public static function complete(User $user, Shift $shift, array $data, ?Carbon $at = null): Sale
    {
        return DB::transaction(function () use ($user, $shift, $data, $at) {
            $at = $at ?? now();

            // merge duplicate lines of the same variant
            $lines = [];
            foreach ($data['items'] as $it) {
                $id = (int) $it['variant_id'];
                $lines[$id]['qty'] = ($lines[$id]['qty'] ?? 0) + (int) $it['qty'];
                $lines[$id]['discount'] = ($lines[$id]['discount'] ?? 0) + (int) ($it['discount'] ?? 0);
            }

            $variants = ProductVariant::with('product')
                ->whereIn('id', array_keys($lines))
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $rows = [];
            $grossTotal = 0;
            $lineDiscounts = 0;
            $subtotal = 0;

            foreach ($lines as $id => $l) {
                $v = $variants->get($id);
                if (! $v) {
                    self::fail('items', 'An item in the cart is no longer available.');
                }

                $available = StockService::stock($id);
                if ($available < $l['qty']) {
                    self::fail('items', "Not enough stock for {$v->product->name} ({$available} left).");
                }

                $gross = $v->sell_price * $l['qty'];
                $disc = min(max($l['discount'], 0), $gross);

                $rows[] = [
                    'variant_id'   => $id,
                    'product_name' => $v->product->name,
                    'size'         => $v->size,
                    'color'        => $v->color,
                    'sku'          => $v->sku,
                    'qty'          => $l['qty'],
                    'unit_price'   => $v->sell_price,
                    'unit_cost'    => $v->cost_price,
                    'discount'     => $disc,
                    'line_total'   => $gross - $disc,
                ];

                $grossTotal += $gross;
                $lineDiscounts += $disc;
                $subtotal += $gross - $disc;
            }

            $billDiscount = min(max((int) ($data['bill_discount'] ?? 0), 0), $subtotal);

            // cashiers have a discount limit
            if ($user->hasRole('cashier')) {
                $limit = (int) floor($grossTotal * config('shop.cashier_max_discount_percent') / 100);
                if ($lineDiscounts + $billDiscount > $limit) {
                    self::fail('bill_discount', 'Discount is above the limit for cashiers. Please ask the manager.');
                }
            }

            // loyalty points
            $customer = null;
            $pointsUsed = (int) ($data['points_used'] ?? 0);
            if (! empty($data['customer_id'])) {
                $customer = Customer::lockForUpdate()->find($data['customer_id']);
            }
            if ($pointsUsed > 0) {
                if (! $customer) {
                    self::fail('points_used', 'Choose a customer to use points.');
                }
                if ($pointsUsed > $customer->points) {
                    self::fail('points_used', 'The customer does not have that many points.');
                }
            }
            $pointsDiscount = min($pointsUsed * 100, $subtotal - $billDiscount);
            $pointsUsed = (int) ceil($pointsDiscount / 100);

            $total = $subtotal - $billDiscount - $pointsDiscount;

            // Share the bill-level and points discount across the lines, so a later return refunds only what was paid.
            $extra = $billDiscount + $pointsDiscount;
            $given = 0;
            $lastRow = count($rows) - 1;
            foreach ($rows as $i => $row) {
                $share = $i === $lastRow
                    ? $extra - $given
                    : ($subtotal > 0 ? intdiv($extra * $row['line_total'], $subtotal) : 0);
                $share = max(0, min($share, $row['line_total']));
                $rows[$i]['bill_discount_share'] = $share;
                $given += $share;
            }

            // payments
            $methods = [];
            $tendered = 0;
            foreach ($data['payments'] ?? [] as $p) {
                $amt = (int) $p['amount'];
                if ($amt <= 0) {
                    continue;
                }
                $methods[$p['method']] = ($methods[$p['method']] ?? 0) + $amt;
                $tendered += $amt;
            }
            if ($tendered < $total) {
                self::fail('payments', 'The payment is less than the bill total.');
            }
            $change = $tendered - $total;
            if ($change > ($methods['cash'] ?? 0)) {
                self::fail('payments', 'Change can only be given from the cash amount.');
            }
            if ($change > 0) {
                $methods['cash'] -= $change;
            }

            // invoice number: KC-20261129-0001 (taken from a locked counter row, so numbers never repeat)
            $counterName = 'invoice-' . $at->format('Ymd');
            DB::table('counters')->insertOrIgnore(['name' => $counterName, 'value' => 0]);
            $counter = DB::table('counters')->where('name', $counterName)->lockForUpdate()->first();
            $next = (int) $counter->value + 1;
            DB::table('counters')->where('name', $counterName)->update(['value' => $next]);
            $invoice = 'KC-' . $at->format('Ymd') . '-' . str_pad((string) $next, 4, '0', STR_PAD_LEFT);

            $earned = $customer ? intdiv($total, (int) config('shop.points_per_cents')) : 0;

            $sale = Sale::create([
                'invoice_no'    => $invoice,
                'shift_id'      => $shift->id,
                'user_id'       => $user->id,
                'customer_id'   => $customer?->id,
                'status'        => 'completed',
                'subtotal'      => $grossTotal,
                'discount'      => $lineDiscounts + $billDiscount + $pointsDiscount,
                'total'         => $total,
                'paid'          => $tendered,
                'change_due'    => $change,
                'points_earned' => $earned,
                'points_used'   => $pointsUsed,
                'note'          => $data['note'] ?? null,
                'completed_at'  => $at,
                'created_at'    => $at,
                'updated_at'    => $at,
            ]);

            foreach ($rows as $row) {
                $sale->items()->create($row);
                StockService::move($row['variant_id'], -$row['qty'], 'sale', $sale, $invoice, null, $user->id, $at);
            }

            foreach ($methods as $method => $amount) {
                if ($amount > 0) {
                    $sale->payments()->create(['method' => $method, 'amount' => $amount]);
                }
            }

            if ($customer) {
                $customer->update(['points' => $customer->points - $pointsUsed + $earned]);
            }

            // a recalled held bill is removed once it is paid
            if (! empty($data['hold_id'])) {
                Sale::where('id', $data['hold_id'])
                    ->where('status', 'held')
                    ->where('user_id', $user->id)
                    ->delete();
            }

            return self::detail($sale);
        });
    }

    public static function void(User $user, Sale $sale, string $reason): Sale
    {
        return DB::transaction(function () use ($user, $sale, $reason) {
            $sale = Sale::lockForUpdate()->findOrFail($sale->id);

            if ($sale->status !== 'completed') {
                self::fail('sale', 'Only completed bills can be voided.');
            }
            if ($sale->returns()->exists()) {
                self::fail('sale', 'This bill already has returns, so it cannot be voided.');
            }

            foreach ($sale->items as $item) {
                StockService::move($item->variant_id, $item->qty, 'void', $sale, "Void {$sale->invoice_no}", null, $user->id);
            }

            if ($sale->customer_id && $customer = Customer::lockForUpdate()->find($sale->customer_id)) {
                $customer->update(['points' => max(0, $customer->points - $sale->points_earned + $sale->points_used)]);
            }

            $sale->update([
                'status'      => 'voided',
                'void_reason' => $reason,
                'voided_at'   => now(),
                'voided_by'   => $user->id,
            ]);

            Audit::log('sale_voided', "Voided bill {$sale->invoice_no} (LKR " . number_format($sale->total / 100, 2) . "). Reason: {$reason}", $sale);

            return self::detail($sale);
        });
    }

    public static function detail(Sale $sale): Sale
    {
        return $sale->load(['items', 'payments', 'customer:id,name,phone,points', 'user:id,name', 'returns.items']);
    }
}
