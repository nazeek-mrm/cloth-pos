<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\ProductVariant;
use Illuminate\Http\Request;

class PosController extends Controller
{
    /** Flat list of sellable variants with stock. Used by the selling screen and purchase orders. */
    public function variants(Request $request)
    {
        $search = trim((string) $request->query('search', ''));
        $staff = $request->user()->hasAnyRole(['admin', 'manager']);

        $rows = ProductVariant::query()
            ->withStock()
            ->with(['product:id,name,category_id,image_url', 'product.category:id,name'])
            ->whereHas('product', fn ($p) => $p->where('is_active', true))
            ->when($request->query('barcode'), fn ($q, $b) => $q->where('barcode', $b))
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($w) use ($search) {
                    $w->where('sku', 'like', "%{$search}%")
                      ->orWhere('barcode', 'like', "%{$search}%")
                      ->orWhereHas('product', fn ($p) => $p->where('name', 'like', "%{$search}%"));
                });
            })
            ->when($request->query('category_id'), fn ($q, $c) => $q->whereHas('product', fn ($p) => $p->where('category_id', $c)))
            ->orderBy('product_id')
            ->orderBy('id')
            ->limit(250)
            ->get();

        return $rows->map(fn ($v) => [
            'id'            => $v->id,
            'product_id'    => $v->product_id,
            'product_name'  => $v->product?->name,
            'category_id'   => $v->product?->category_id,
            'category_name' => $v->product?->category?->name,
            'image_url'     => $v->image_url ?: $v->product?->image_url,
            'size'          => $v->size,
            'color'         => $v->color,
            'sku'           => $v->sku,
            'barcode'       => $v->barcode,
            'sell_price'    => $v->sell_price,
            'cost_price'    => $staff ? $v->cost_price : null,
            'stock'         => max(0, (int) $v->stock - (int) $v->reserved), // sellable now (on hand minus website reservations)
            'reserved'      => (int) $v->reserved,
        ]);
    }

    public function categories()
    {
        return Category::orderBy('name')->get(['id', 'name']);
    }
}
