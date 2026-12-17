<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use App\Models\Shift;
use App\Services\StockService;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class ReturnController extends Controller
{
    public function index(Request $request)
    {
        return SaleReturn::with(['sale:id,invoice_no', 'user:id,name'])
            ->withCount('items')
            ->when($request->user()->hasRole('cashier'), fn ($q) => $q->where('user_id', $request->user()->id))
            ->latest('id')
            ->paginate(15);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'sale_id'                => 'required|exists:sales,id',
            'items'                  => 'required|array|min:1',
            'items.*.sale_item_id'   => 'required|integer|exists:sale_items,id',
            'items.*.qty'            => 'required|integer|min:1',
            'items.*.restock'        => 'nullable|boolean',
            'refund_method'          => 'required|in:cash,card,bank',
            'reason'                 => 'nullable|string|max:255',
        ]);

        $shift = Shift::where('user_id', $request->user()->id)->where('status', 'open')->first();
        abort_if(! $shift, 422, 'Please open your shift before processing a return.');

        $return = DB::transaction(function () use ($data, $request, $shift) {
            $sale = Sale::lockForUpdate()->findOrFail($data['sale_id']);

            if ($sale->status !== 'completed') {
                throw ValidationException::withMessages(['sale_id' => ['Only completed bills can be returned.']]);
            }
            if ($sale->completed_at->lt(now()->subDays((int) config('shop.return_days')))) {
                throw ValidationException::withMessages(['sale_id' => ['This bill is older than ' . config('shop.return_days') . ' days.']]);
            }

            $return = SaleReturn::create([
                'sale_id'       => $sale->id,
                'shift_id'      => $shift->id,
                'user_id'       => $request->user()->id,
                'refund_method' => $data['refund_method'],
                'refund_total'  => 0,
                'reason'        => $data['reason'] ?? null,
            ]);
            $return->update(['return_no' => sprintf('RT-%05d', $return->id)]);

            $refundTotal = 0;

            foreach ($data['items'] as $line) {
                $item = SaleItem::lockForUpdate()->find($line['sale_item_id']);

                if (! $item || $item->sale_id !== $sale->id) {
                    throw ValidationException::withMessages(['items' => ['An item does not belong to this bill.']]);
                }

                $left = $item->qty - $item->returned_qty;
                if ($line['qty'] > $left) {
                    throw ValidationException::withMessages(['items' => ["Only {$left} of {$item->product_name} can still be returned."]]);
                }

                // Refund what the customer really paid for this line (after line, bill and points discounts).
                // The last unit takes the remainder, so partial returns always add up to the exact amount paid.
                $netLine = max(0, $item->line_total - $item->bill_discount_share);
                $refund = $line['qty'] === $left
                    ? $netLine - (int) DB::table('sale_return_items')->where('sale_item_id', $item->id)->sum('refund_amount')
                    : (int) round($netLine * $line['qty'] / $item->qty);
                $refund = max(0, $refund);
                $restock = $line['restock'] ?? true;

                $return->items()->create([
                    'sale_item_id'  => $item->id,
                    'variant_id'    => $item->variant_id,
                    'qty'           => $line['qty'],
                    'refund_amount' => $refund,
                    'restocked'     => $restock,
                ]);

                $item->update(['returned_qty' => $item->returned_qty + $line['qty']]);

                if ($restock) {
                    StockService::move($item->variant_id, $line['qty'], 'return', $return, $return->return_no, null, $request->user()->id);
                }

                $refundTotal += $refund;
            }

            $return->update(['refund_total' => $refundTotal]);

            // take back the points that were earned on the refunded amount
            if ($sale->customer_id && $customer = Customer::lockForUpdate()->find($sale->customer_id)) {
                $back = intdiv($refundTotal, (int) config('shop.points_per_cents'));
                $customer->update(['points' => max(0, $customer->points - $back)]);
            }

            Audit::log(
                'return_created',
                "Return {$return->return_no} for bill {$sale->invoice_no}: refund LKR "
                    . number_format($refundTotal / 100, 2) . " by {$data['refund_method']}",
                $return
            );

            return $return;
        });

        return response()->json($return->load('items'), 201);
    }
}
