<?php

namespace App\Http\Controllers;

use App\Models\PurchaseOrder;
use App\Services\StockService;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class PurchaseOrderController extends Controller
{
    private function full(PurchaseOrder $po): PurchaseOrder
    {
        return $po->load(['supplier:id,name,phone', 'user:id,name', 'items.variant.product']);
    }

    public function index(Request $request)
    {
        return PurchaseOrder::with('supplier:id,name')
            ->withCount('items')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->latest('id')
            ->paginate(12);
    }

    public function show(PurchaseOrder $purchaseOrder)
    {
        return $this->full($purchaseOrder);
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'supplier_id'          => 'required|exists:suppliers,id',
            'notes'                => 'nullable|string|max:500',
            'items'                => 'required|array|min:1',
            'items.*.variant_id'   => 'required|integer|exists:product_variants,id',
            'items.*.qty'          => 'required|integer|min:1',
            'items.*.unit_cost'    => 'required|integer|min:0',
        ]);

        $po = DB::transaction(function () use ($data, $request) {
            $po = PurchaseOrder::create([
                'supplier_id' => $data['supplier_id'],
                'user_id'     => $request->user()->id,
                'status'      => 'ordered',
                'notes'       => $data['notes'] ?? null,
                'total_cost'  => collect($data['items'])->sum(fn ($i) => $i['qty'] * $i['unit_cost']),
            ]);

            $po->update(['po_number' => sprintf('PO-%05d', $po->id)]);
            $po->items()->createMany($data['items']);

            Audit::log('po_created', "Created purchase order {$po->po_number}", $po);

            return $po;
        });

        return response()->json($this->full($po), 201);
    }

    /** Goods arrived: add every line to stock and update the cost price. */
    public function receive(PurchaseOrder $purchaseOrder)
    {
        abort_if($purchaseOrder->status !== 'ordered', 422, 'Only ordered purchase orders can be received.');

        DB::transaction(function () use ($purchaseOrder) {
            foreach ($purchaseOrder->items()->with('variant')->get() as $item) {
                StockService::move(
                    $item->variant_id, $item->qty, 'purchase', $purchaseOrder,
                    $purchaseOrder->po_number, $item->unit_cost
                );

                if ($item->variant && $item->variant->cost_price !== (int) $item->unit_cost) {
                    $item->variant->update(['cost_price' => $item->unit_cost]);
                }
            }

            $purchaseOrder->update(['status' => 'received', 'received_at' => now()]);

            Audit::log('po_received', "Received purchase order {$purchaseOrder->po_number} into stock", $purchaseOrder);
        });

        return $this->full($purchaseOrder->fresh());
    }

    public function cancel(PurchaseOrder $purchaseOrder)
    {
        abort_if($purchaseOrder->status !== 'ordered', 422, 'Only ordered purchase orders can be cancelled.');

        $purchaseOrder->update(['status' => 'cancelled']);
        Audit::log('po_cancelled', "Cancelled purchase order {$purchaseOrder->po_number}", $purchaseOrder);

        return $this->full($purchaseOrder);
    }
}
