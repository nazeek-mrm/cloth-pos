<?php

namespace App\Http\Controllers;

use App\Models\ProductVariant;
use App\Models\StockMovement;
use App\Services\StockService;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class InventoryController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->query('search', ''));

        return ProductVariant::query()
            ->withStock()
            ->with('product:id,name')
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($w) use ($search) {
                    $w->where('sku', 'like', "%{$search}%")
                      ->orWhere('barcode', 'like', "%{$search}%")
                      ->orWhereHas('product', fn ($p) => $p->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($request->boolean('low'), fn ($q) => $q->lowStock())
            ->orderBy('product_id')
            ->orderBy('id')
            ->paginate(15);
    }

    public function movements(ProductVariant $variant)
    {
        return StockMovement::with('user:id,name')
            ->where('variant_id', $variant->id)
            ->latest('id')
            ->paginate(10);
    }

    /** Manual correction, for example a stock count or damaged goods. A reason is always required. */
    public function adjust(Request $request)
    {
        $data = $request->validate([
            'variant_id' => 'required|exists:product_variants,id',
            'qty'        => 'required|integer|not_in:0',
            'reason'     => 'required|string|max:255',
        ]);

        DB::transaction(function () use ($data) {
            $variant = ProductVariant::with('product')->lockForUpdate()->findOrFail($data['variant_id']);
            $current = StockService::stock($variant->id);

            if ($current + $data['qty'] < 0) {
                throw ValidationException::withMessages(['qty' => ["Stock cannot go below zero (now {$current})."]]);
            }

            StockService::move($variant->id, $data['qty'], 'adjust', null, $data['reason']);

            Audit::log(
                'stock_adjusted',
                "Adjusted {$variant->product->name} ({$variant->sku}) by {$data['qty']}: {$data['reason']}",
                $variant,
                ['before' => $current, 'after' => $current + $data['qty']]
            );
        });

        return response()->json(['message' => 'Stock updated.']);
    }
}
