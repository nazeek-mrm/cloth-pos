<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Services\OrderService;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Public API for the website. No login. It never returns cost prices, staff names or raw stock ledgers,
 * only what a customer may see: price and how many are still available.
 */
class ShopController extends Controller
{
    /** Shop details that are safe to show on the website and on receipts. */
    public function info()
    {
        return [
            'name'                => config('shop.name'),
            'currency'            => config('shop.currency'),
            'address'             => config('shop.address'),
            'phone'               => config('shop.phone'),
            'receipt_footer'      => config('shop.receipt_footer'),
            'shipping_fee'        => (int) config('shop.shipping_fee'),
            'free_shipping_over'  => (int) config('shop.free_shipping_over'),
            'bank_details'        => config('shop.bank_details'),
        ];
    }

    public function categories()
    {
        return Category::query()
            ->whereHas('products', fn ($p) => $p->where('is_active', true)->where('is_online', true))
            ->withCount(['products as products_count' => fn ($p) => $p->where('is_active', true)->where('is_online', true)])
            ->orderBy('name')
            ->get(['id', 'name']);
    }

    private function visibleProducts()
    {
        return Product::query()
            ->where('is_active', true)
            ->where('is_online', true)
            ->whereHas('variants', fn ($v) => $v->where('is_active', true));
    }

    private function variantsOf(Product $p): array
    {
        return $p->variants->where('is_active', true)->map(fn ($v) => [
            'id'        => $v->id,
            'size'      => $v->size,
            'color'     => $v->color,
            'sku'       => $v->sku,
            'price'     => $v->sell_price,
            'available' => max(0, (int) $v->stock - (int) $v->reserved),
            'image_url' => $v->image_url,
        ])->values()->all();
    }

    private function card(Product $p): array
    {
        $variants = $this->variantsOf($p);
        $prices = array_column($variants, 'price');

        return [
            'id'          => $p->id,
            'slug'        => $p->slug,
            'name'        => $p->name,
            'summary'     => Str::limit((string) $p->description, 140),
            'category'    => $p->category?->only(['id', 'name']),
            'brand'       => $p->brand?->name,
            'image_url'   => $p->image_url ?: ($variants[0]['image_url'] ?? null),
            'price_from'  => $prices ? min($prices) : 0,
            'price_to'    => $prices ? max($prices) : 0,
            'sizes'       => array_values(array_unique(array_filter(array_column($variants, 'size')))),
            'colors'      => array_values(array_unique(array_filter(array_column($variants, 'color')))),
            'in_stock'    => (bool) array_sum(array_column($variants, 'available')),
        ];
    }

    public function products(Request $request)
    {
        $request->validate(['sort' => 'nullable|in:newest,price_asc,price_desc,name']);
        $search = trim((string) $request->query('search', ''));

        $q = $this->visibleProducts()
            ->with(['category:id,name', 'brand:id,name', 'variants' => fn ($v) => $v->withStock()])
            ->withMin(['variants as min_price' => fn ($v) => $v->where('is_active', true)], 'sell_price')
            ->when($search !== '', fn ($w) => $w->where(fn ($s) => $s
                ->where('name', 'like', "%{$search}%")
                ->orWhere('description', 'like', "%{$search}%")))
            ->when($request->query('category_id'), fn ($w, $c) => $w->where('category_id', $c));

        match ($request->query('sort', 'newest')) {
            'price_asc'  => $q->orderBy('min_price')->orderBy('id'),
            'price_desc' => $q->orderByDesc('min_price')->orderBy('id'),
            'name'       => $q->orderBy('name'),
            default      => $q->latest('id'),
        };

        $page = $q->paginate(12)->withQueryString();
        $page->getCollection()->transform(fn (Product $p) => $this->card($p));

        return $page;
    }

    public function product(string $slug)
    {
        $p = $this->visibleProducts()
            ->with(['category:id,name', 'brand:id,name', 'variants' => fn ($v) => $v->withStock()])
            ->where('slug', $slug)
            ->firstOrFail();

        return $this->card($p) + [
            'description' => $p->description,
            'variants'    => $this->variantsOf($p),
        ];
    }

    public function placeOrder(Request $request)
    {
        $data = $request->validate([
            'name'                => 'required|string|max:120',
            'phone'               => ['required', 'string', 'max:30', 'regex:/^[0-9+\s\-()]{7,}$/'],
            'email'               => 'nullable|email|max:120',
            'address'             => 'required|string|max:255',
            'city'                => 'required|string|max:80',
            'note'                => 'nullable|string|max:255',
            'payment_method'      => 'required|in:cod,bank',
            'items'               => 'required|array|min:1|max:30',
            'items.*.variant_id'  => 'required|integer|exists:product_variants,id',
            'items.*.qty'         => 'required|integer|min:1|max:20',
        ]);

        $order = OrderService::create($data);

        return response()->json($this->orderPayload($order, true), 201);
    }

    /** Customer tracking: the order number AND the phone used when ordering are both needed. */
    public function trackOrder(Request $request, string $orderNo)
    {
        $request->validate(['phone' => 'required|string|max:30']);

        $order = Order::with('items')->where('order_no', $orderNo)->first();
        $phone = OrderService::normalizePhone((string) $request->query('phone'));

        abort_if(! $order || $order->phone !== $phone, 404, 'We could not find that order.');

        return $this->orderPayload($order, $order->payment_method === 'bank' && $order->payment_status !== 'paid');
    }

    private function orderPayload(Order $order, bool $withBank): array
    {
        return [
            'order_no'       => $order->order_no,
            'status'         => $order->status,
            'payment_method' => $order->payment_method,
            'payment_status' => $order->payment_status,
            'subtotal'       => $order->subtotal,
            'shipping_fee'   => $order->shipping_fee,
            'total'          => $order->total,
            'created_at'     => $order->created_at,
            'items'          => $order->items->map(fn ($i) => [
                'product_name' => $i->product_name, 'size' => $i->size, 'color' => $i->color,
                'qty' => $i->qty, 'unit_price' => $i->unit_price, 'line_total' => $i->line_total,
            ]),
            'bank_details'   => $withBank && $order->payment_method === 'bank' ? config('shop.bank_details') : null,
        ];
    }
}
