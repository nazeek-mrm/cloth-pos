<?php

namespace App\Http\Controllers;

use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\Shift;
use App\Services\SaleService;
use Illuminate\Http\Request;

class SaleController extends Controller
{
    private function openShift(Request $request): Shift
    {
        $shift = Shift::where('user_id', $request->user()->id)->where('status', 'open')->first();
        abort_if(! $shift, 422, 'Please open your shift before selling.');

        return $shift;
    }

    private function itemRules(): array
    {
        return [
            'customer_id'         => 'nullable|exists:customers,id',
            'items'               => 'required|array|min:1',
            'items.*.variant_id'  => 'required|integer|exists:product_variants,id',
            'items.*.qty'         => 'required|integer|min:1',
            'items.*.discount'    => 'nullable|integer|min:0',
            'bill_discount'       => 'nullable|integer|min:0',
            'note'                => 'nullable|string|max:255',
        ];
    }

    private function canSee(Request $request, Sale $sale): void
    {
        abort_if(
            $request->user()->hasRole('cashier') && $sale->user_id !== $request->user()->id,
            403,
            'You can only open your own bills.'
        );
    }

    public function index(Request $request)
    {
        $search = trim((string) $request->query('search', ''));

        return Sale::with(['user:id,name', 'customer:id,name'])
            ->where('status', '!=', 'held')
            ->when($request->user()->hasRole('cashier'), fn ($q) => $q->where('user_id', $request->user()->id))
            ->when($search !== '', fn ($q) => $q->where('invoice_no', 'like', "%{$search}%"))
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($request->query('from'), fn ($q, $d) => $q->where('completed_at', '>=', $d . ' 00:00:00'))
            ->when($request->query('to'), fn ($q, $d) => $q->where('completed_at', '<=', $d . ' 23:59:59'))
            ->latest('id')
            ->paginate(15);
    }

    public function show(Request $request, Sale $sale)
    {
        $this->canSee($request, $sale);

        return SaleService::detail($sale);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->itemRules() + [
            'points_used'        => 'nullable|integer|min:0',
            'hold_id'            => 'nullable|integer',
            'payments'           => 'nullable|array',
            'payments.*.method'  => 'required|in:cash,card,bank',
            'payments.*.amount'  => 'required|integer|min:0',
        ]);

        $sale = SaleService::complete($request->user(), $this->openShift($request), $data);

        return response()->json($sale, 201);
    }

    public function void(Request $request, Sale $sale)
    {
        $data = $request->validate(['reason' => 'required|string|max:255']);

        return SaleService::void($request->user(), $sale, $data['reason']);
    }

    // ---- held bills (customer is still shopping) ----

    public function held(Request $request)
    {
        return Sale::with('customer:id,name')
            ->where('status', 'held')
            ->where('user_id', $request->user()->id)
            ->latest('id')
            ->get(['id', 'customer_id', 'total', 'note', 'created_at'])
            ->map(fn ($s) => [
                'id'         => $s->id,
                'customer'   => $s->customer?->name,
                'total'      => $s->total,
                'note'       => $s->note,
                'created_at' => $s->created_at,
            ]);
    }

    public function hold(Request $request)
    {
        $data = $request->validate($this->itemRules());
        $shift = $this->openShift($request);

        $variants = ProductVariant::whereIn('id', collect($data['items'])->pluck('variant_id'))->get()->keyBy('id');

        $gross = 0;
        $discount = (int) ($data['bill_discount'] ?? 0);
        foreach ($data['items'] as $it) {
            $gross += $variants[$it['variant_id']]->sell_price * $it['qty'];
            $discount += (int) ($it['discount'] ?? 0);
        }

        $sale = Sale::create([
            'shift_id'    => $shift->id,
            'user_id'     => $request->user()->id,
            'customer_id' => $data['customer_id'] ?? null,
            'status'      => 'held',
            'subtotal'    => $gross,
            'discount'    => min($discount, $gross),
            'total'       => max($gross - $discount, 0),
            'note'        => $data['note'] ?? null,
        ]);

        foreach ($data['items'] as $it) {
            $v = $variants[$it['variant_id']];
            $sale->items()->create([
                'variant_id'   => $v->id,
                'product_name' => $v->product->name,
                'size'         => $v->size,
                'color'        => $v->color,
                'sku'          => $v->sku,
                'qty'          => $it['qty'],
                'unit_price'   => $v->sell_price,
                'unit_cost'    => $v->cost_price,
                'discount'     => (int) ($it['discount'] ?? 0),
                'line_total'   => max($v->sell_price * $it['qty'] - (int) ($it['discount'] ?? 0), 0),
            ]);
        }

        return response()->json(['id' => $sale->id], 201);
    }

    /** Returns a held bill with today's prices and stock so it can be loaded back into the cart. */
    public function showHeld(Request $request, Sale $sale)
    {
        abort_unless($sale->status === 'held' && $sale->user_id === $request->user()->id, 404);

        $sale->load(['items', 'customer:id,name,phone,points']);

        $current = ProductVariant::withStock()->whereIn('id', $sale->items->pluck('variant_id'))->get()->keyBy('id');

        return [
            'id'       => $sale->id,
            'customer' => $sale->customer,
            'discount' => $sale->discount,
            'note'     => $sale->note,
            'items'    => $sale->items->map(fn ($i) => [
                'variant_id' => $i->variant_id,
                'name'       => $i->product_name,
                'size'       => $i->size,
                'color'      => $i->color,
                'sku'        => $i->sku,
                'qty'        => $i->qty,
                'discount'   => $i->discount,
                'price'      => $current[$i->variant_id]->sell_price ?? $i->unit_price,
                'stock'      => $current[$i->variant_id]->stock ?? 0,
            ])->values(),
        ];
    }

    public function discardHeld(Request $request, Sale $sale)
    {
        abort_unless($sale->status === 'held' && $sale->user_id === $request->user()->id, 404);
        $sale->delete();

        return response()->noContent();
    }
}
