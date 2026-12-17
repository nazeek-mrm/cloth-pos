<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\Order;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\User;
use App\Support\Audit;
use App\Support\Counter;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Website orders. They live in the same database as POS bills and use the same stock ledger:
 * stock is RESERVED while an order is open, and only taken from the ledger when the order is completed,
 * at which point the order becomes a normal sale (so reports, returns and loyalty points all keep working).
 */
class OrderService
{
    /** Allowed next steps for each status. */
    public const FLOW = [
        'pending'   => ['confirmed', 'cancelled'],
        'confirmed' => ['packed', 'cancelled'],
        'packed'    => ['shipped', 'completed', 'cancelled'], // completed = collected in the shop
        'shipped'   => ['completed', 'cancelled'],
        'completed' => [],
        'cancelled' => [],
    ];

    private static function fail(string $key, string $message): never
    {
        throw ValidationException::withMessages([$key => [$message]]);
    }

    public static function normalizePhone(string $phone): string
    {
        return preg_replace('/[^0-9+]/', '', $phone) ?? '';
    }

    /** Creates an order from the website. Prices and stock are checked again here; the browser is never trusted. */
    public static function create(array $data): Order
    {
        return DB::transaction(function () use ($data) {
            $lines = [];
            foreach ($data['items'] as $it) {
                $id = (int) $it['variant_id'];
                $lines[$id] = ($lines[$id] ?? 0) + (int) $it['qty'];
            }

            $variants = ProductVariant::with('product')
                ->whereIn('id', array_keys($lines))
                ->orderBy('id')
                ->lockForUpdate()
                ->get()
                ->keyBy('id');

            $rows = [];
            $subtotal = 0;

            foreach ($lines as $id => $qty) {
                $v = $variants->get($id);

                if (! $v || ! $v->is_active || ! $v->product || ! $v->product->is_active || ! $v->product->is_online) {
                    self::fail('items', 'An item in your cart is no longer available.');
                }

                $available = StockService::available($id);
                if ($available < $qty) {
                    self::fail('items', $available > 0
                        ? "Only {$available} of {$v->product->name} left."
                        : "{$v->product->name} is out of stock.");
                }

                $line = $v->sell_price * $qty;
                $subtotal += $line;
                $rows[] = [
                    'variant_id'   => $id,
                    'product_name' => $v->product->name,
                    'size'         => $v->size,
                    'color'        => $v->color,
                    'sku'          => $v->sku,
                    'qty'          => $qty,
                    'unit_price'   => $v->sell_price,
                    'line_total'   => $line,
                ];
            }

            $shipping = $subtotal >= (int) config('shop.free_shipping_over') ? 0 : (int) config('shop.shipping_fee');

            $phone = self::normalizePhone($data['phone']);
            $customer = Customer::firstOrCreate(
                ['phone' => $phone],
                ['name' => $data['name'], 'email' => $data['email'] ?? null]
            );

            $at = now();
            $orderNo = 'WEB-' . $at->format('Ymd') . '-' . str_pad((string) Counter::next('order-' . $at->format('Ymd')), 4, '0', STR_PAD_LEFT);

            $order = Order::create([
                'order_no'       => $orderNo,
                'customer_id'    => $customer->id,
                'name'           => $data['name'],
                'phone'          => $phone,
                'email'          => $data['email'] ?? null,
                'address'        => $data['address'],
                'city'           => $data['city'],
                'note'           => $data['note'] ?? null,
                'status'         => 'pending',
                'payment_method' => $data['payment_method'],
                'payment_status' => 'unpaid',
                'subtotal'       => $subtotal,
                'shipping_fee'   => $shipping,
                'total'          => $subtotal + $shipping,
            ]);

            $order->items()->createMany($rows);

            return $order->load('items');
        });
    }

    /** Staff marks a bank transfer as received. */
    public static function markPaid(User $user, Order $order): Order
    {
        return DB::transaction(function () use ($user, $order) {
            $order = Order::lockForUpdate()->findOrFail($order->id);

            if (in_array($order->status, ['cancelled', 'completed'], true)) {
                self::fail('order', 'This order is already closed.');
            }

            $order->update(['payment_status' => 'paid', 'handled_by' => $user->id]);
            Audit::log('order_paid', "Order {$order->order_no} marked as paid (LKR " . number_format($order->total / 100, 2) . ')', $order);

            return $order->load('items');
        });
    }

    public static function changeStatus(User $user, Order $order, string $to, ?string $reason = null): Order
    {
        return DB::transaction(function () use ($user, $order, $to, $reason) {
            $order = Order::lockForUpdate()->findOrFail($order->id);

            if (! in_array($to, self::FLOW[$order->status] ?? [], true)) {
                self::fail('status', "An order that is {$order->status} cannot be changed to {$to}.");
            }

            if ($to === 'cancelled') {
                if (! $reason || trim($reason) === '') {
                    self::fail('reason', 'Please give a reason for cancelling.');
                }
                $order->update([
                    'status' => 'cancelled', 'cancel_reason' => $reason,
                    'cancelled_at' => now(), 'handled_by' => $user->id,
                ]);
                Audit::log('order_cancelled', "Order {$order->order_no} cancelled. Reason: {$reason}", $order);

                return $order->load('items');
            }

            // a bank transfer must be received before the goods leave the shop
            if (in_array($to, ['shipped', 'completed'], true) && $order->payment_method === 'bank' && $order->payment_status !== 'paid') {
                self::fail('payment', 'Mark the bank transfer as received before shipping or completing this order.');
            }

            if ($to === 'completed') {
                $sale = self::convertToSale($user, $order);
                $order->update([
                    'status' => 'completed', 'payment_status' => 'paid', 'sale_id' => $sale->id,
                    'completed_at' => now(), 'handled_by' => $user->id,
                ]);
                Audit::log('order_completed', "Order {$order->order_no} completed as bill {$sale->invoice_no}", $order);

                return $order->load('items');
            }

            $order->update(['status' => $to, 'handled_by' => $user->id]);
            Audit::log('order_status', "Order {$order->order_no} is now {$to}", $order);

            return $order->load('items');
        });
    }

    /** Turns a finished order into a normal completed sale and takes the stock out of the ledger. */
    private static function convertToSale(User $user, Order $order): Sale
    {
        $order->load('items');
        $variants = ProductVariant::whereIn('id', $order->items->pluck('variant_id'))
            ->orderBy('id')->lockForUpdate()->get()->keyBy('id');

        foreach ($order->items as $item) {
            $onHand = StockService::stock($item->variant_id);
            if ($onHand < $item->qty) {
                self::fail('items', "Not enough stock on hand for {$item->product_name} ({$onHand} left). Please adjust stock first.");
            }
        }

        $at = now();
        $invoice = SaleService::nextInvoiceNo($at);
        $earned = $order->customer_id ? intdiv($order->subtotal, (int) config('shop.points_per_cents')) : 0;

        $sale = Sale::create([
            'invoice_no'    => $invoice,
            'shift_id'      => null,
            'user_id'       => $user->id,
            'customer_id'   => $order->customer_id,
            'status'        => 'completed',
            'channel'       => 'online',
            'subtotal'      => $order->subtotal,
            'discount'      => 0,
            'total'         => $order->total,
            'paid'          => $order->total,
            'change_due'    => 0,
            'points_earned' => $earned,
            'points_used'   => 0,
            'note'          => "Website order {$order->order_no}",
            'completed_at'  => $at,
        ]);

        foreach ($order->items as $item) {
            $sale->items()->create([
                'variant_id'          => $item->variant_id,
                'product_name'        => $item->product_name,
                'size'                => $item->size,
                'color'               => $item->color,
                'sku'                 => $item->sku,
                'qty'                 => $item->qty,
                'unit_price'          => $item->unit_price,
                'unit_cost'           => $variants[$item->variant_id]->cost_price ?? 0,
                'discount'            => 0,
                'bill_discount_share' => 0,
                'line_total'          => $item->line_total,
            ]);
            StockService::move($item->variant_id, -$item->qty, 'sale', $sale, "{$invoice} / {$order->order_no}", null, $user->id, $at);
        }

        // cash on delivery is collected in cash; a bank transfer was paid to the bank
        $sale->payments()->create([
            'method' => $order->payment_method === 'bank' ? 'bank' : 'cash',
            'amount' => $order->total,
        ]);

        if ($order->customer_id && $earned > 0) {
            Customer::whereKey($order->customer_id)->increment('points', $earned);
        }

        return $sale;
    }
}
