<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Support\Audit;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->query('search', ''));

        return Product::with(['category:id,name', 'brand:id,name', 'variants'])
            ->when($search !== '', function ($q) use ($search) {
                $q->where(function ($w) use ($search) {
                    $w->where('name', 'like', "%{$search}%")
                      ->orWhereHas('variants', fn ($v) => $v
                          ->where('sku', 'like', "%{$search}%")
                          ->orWhere('barcode', 'like', "%{$search}%"));
                });
            })
            ->when($request->query('category_id'), fn ($q, $c) => $q->where('category_id', $c))
            ->latest('id')
            ->paginate(12);
    }

    public function show(Product $product)
    {
        return $product->load(['category:id,name', 'brand:id,name', 'variants']);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules($request));

        $product = DB::transaction(function () use ($data) {
            $product = Product::create($this->productFields($data));
            $this->syncVariants($product, $data['variants']);

            return $product;
        });

        return response()->json($product->load(['category:id,name', 'brand:id,name', 'variants']), 201);
    }

    public function update(Request $request, Product $product)
    {
        $data = $request->validate($this->rules($request));

        DB::transaction(function () use ($product, $data) {
            $product->update($this->productFields($data));
            $this->syncVariants($product, $data['variants']);
        });

        return $product->fresh()->load(['category:id,name', 'brand:id,name', 'variants']);
    }

    public function destroy(Product $product)
    {
        DB::transaction(function () use ($product) {
            $product->variants()->delete();
            $product->delete();
            Audit::log('product_deleted', "Deleted product {$product->name}", $product);
        });

        return response()->noContent();
    }

    private function productFields(array $data): array
    {
        return [
            'name'        => $data['name'],
            'category_id' => $data['category_id'],
            'brand_id'    => $data['brand_id'] ?? null,
            'description' => $data['description'] ?? null,
            'image_url'   => $data['image_url'] ?? null,
            'is_active'   => $data['is_active'] ?? true,
            'is_online'   => $data['is_online'] ?? true,
        ];
    }

    /** Updates existing variants, creates new ones, and soft-deletes the ones that were removed. */
    private function syncVariants(Product $product, array $variants): void
    {
        $keep = [];

        foreach ($variants as $v) {
            $payload = Arr::only($v, ['size', 'color', 'image_url', 'cost_price', 'sell_price', 'reorder_level']);

            // Only overwrite SKU / barcode when one was typed; empty means "keep or auto-generate".
            foreach (['sku', 'barcode'] as $field) {
                if (! empty($v[$field])) {
                    $payload[$field] = $v[$field];
                }
            }

            $existing = ! empty($v['id']) ? $product->variants()->find($v['id']) : null;

            if ($existing) {
                $oldSell = $existing->sell_price;
                $oldCost = $existing->cost_price;
                $existing->update($payload);

                if ($oldSell !== (int) $payload['sell_price'] || $oldCost !== (int) $payload['cost_price']) {
                    Audit::log(
                        'price_changed',
                        "Price changed for {$product->name} ({$existing->sku}): sell LKR " . number_format($oldSell / 100, 2)
                            . ' to ' . number_format($payload['sell_price'] / 100, 2)
                            . ', cost LKR ' . number_format($oldCost / 100, 2) . ' to ' . number_format($payload['cost_price'] / 100, 2),
                        $existing
                    );
                }
                $keep[] = $existing->id;
            } else {
                $keep[] = $product->variants()->create($payload)->id;
            }
        }

        $product->variants()->whereNotIn('id', $keep)->delete();
    }

    private function rules(Request $request): array
    {
        $rules = [
            'name'        => 'required|string|max:150',
            'category_id' => 'required|exists:categories,id',
            'brand_id'    => 'nullable|exists:brands,id',
            'description' => 'nullable|string|max:2000',
            'image_url'   => 'nullable|string|max:500',
            'is_active'   => 'sometimes|boolean',
            'is_online'   => 'sometimes|boolean',
            'variants'    => 'required|array|min:1',
            'variants.*.id'            => 'nullable|integer',
            'variants.*.size'          => 'nullable|string|max:20',
            'variants.*.color'         => 'nullable|string|max:40',
            'variants.*.image_url'     => 'nullable|string|max:500',
            'variants.*.cost_price'    => 'required|integer|min:0',
            'variants.*.sell_price'    => 'required|integer|min:0',
            'variants.*.reorder_level' => 'required|integer|min:0',
        ];

        foreach (array_keys((array) $request->input('variants', [])) as $i) {
            $id = $request->input("variants.$i.id");

            $rules["variants.$i.sku"] = ['nullable', 'string', 'max:40',
                Rule::unique('product_variants', 'sku')->ignore($id)];
            $rules["variants.$i.barcode"] = ['nullable', 'string', 'max:40',
                Rule::unique('product_variants', 'barcode')->ignore($id)];
        }

        return $rules;
    }
}
