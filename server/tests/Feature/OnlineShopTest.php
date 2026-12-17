<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\StockService;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

/** The website and the POS use ONE database and ONE stock. These tests prove it. */
class OnlineShopTest extends TestCase
{
    use RefreshDatabase;

    private User $manager;
    private User $cashier;
    private Product $product;
    private ProductVariant $variant;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $this->manager = User::where('email', 'manager@kens.lk')->firstOrFail();
        $this->cashier = User::where('email', 'cashier@kens.lk')->firstOrFail();

        $this->product = Product::create([
            'name'        => 'Web Test Dress',
            'category_id' => Category::firstOrCreate(['name' => 'Dresses'])->id,
            'brand_id'    => Brand::firstOrCreate(['name' => 'Ken'])->id,
            'description' => 'A soft cotton dress.',
            'is_active'   => true,
        ]);

        $this->variant = ProductVariant::create([
            'product_id' => $this->product->id, 'sku' => 'WEB-DRESS-M', 'barcode' => '890199999777',
            'size' => 'M', 'color' => 'Plum', 'cost_price' => 300000, 'sell_price' => 500000,
            'reorder_level' => 2, 'is_active' => true,
        ]);

        StockService::move($this->variant->id, 10, 'purchase', null, 'Test stock');
    }

    private function orderPayload(int $qty, string $payment = 'cod'): array
    {
        return [
            'name' => 'Kamal Silva', 'phone' => '0771112222', 'address' => '12 Temple Road',
            'city' => 'Colombo', 'payment_method' => $payment,
            'items' => [['variant_id' => $this->variant->id, 'qty' => $qty]],
        ];
    }

    public function test_public_catalogue_hides_cost_and_offline_products(): void
    {
        $res = $this->getJson('/api/shop/products')->assertOk();
        $json = json_encode($res->json());

        $this->assertStringContainsString('Web Test Dress', $json);
        $this->assertStringNotContainsString('cost_price', $json);
        $this->assertStringNotContainsString('300000', $json);

        $detail = $this->getJson('/api/shop/products/' . $this->product->fresh()->slug)->assertOk();
        $detail->assertJsonPath('variants.0.available', 10);
        $detail->assertJsonPath('variants.0.price', 500000);

        $this->product->update(['is_online' => false]);
        $this->getJson('/api/shop/products/' . $this->product->slug)->assertNotFound();
    }

    public function test_public_shop_info_never_leaks_internal_settings(): void
    {
        $json = json_encode($this->getJson('/api/shop')->assertOk()->json());

        $this->assertStringNotContainsString('recovery', $json);
        $this->assertStringNotContainsString('cashier_max_discount', $json);
        $this->assertStringContainsString('name', $json);
    }

    public function test_online_order_reserves_stock_so_the_counter_cannot_sell_it(): void
    {
        $this->postJson('/api/shop/orders', $this->orderPayload(4))->assertCreated()
            ->assertJsonPath('status', 'pending');

        // 10 on hand, 4 promised to the website -> 6 sellable
        $this->assertSame(10, StockService::stock($this->variant->id));
        $this->assertSame(6, StockService::available($this->variant->id));

        // Another online customer cannot take the reserved units
        $this->postJson('/api/shop/orders', $this->orderPayload(7))->assertStatus(422);

        // The POS counter cannot sell them either
        Sanctum::actingAs($this->manager);
        $this->postJson('/api/shifts/open', ['opening_cash' => 100000])->assertCreated();
        $this->postJson('/api/sales', [
            'items'    => [['variant_id' => $this->variant->id, 'qty' => 7]],
            'payments' => [['method' => 'cash', 'amount' => 3500000]],
        ])->assertStatus(422);

        $pos = $this->getJson('/api/pos/variants?search=Web%20Test')->assertOk();
        $this->assertSame(6, $pos->json('0.stock'));
        $this->assertSame(4, $pos->json('0.reserved'));
    }

    public function test_cancelling_an_order_releases_the_reservation(): void
    {
        $order = $this->postJson('/api/shop/orders', $this->orderPayload(4))->assertCreated();
        $id = \App\Models\Order::where('order_no', $order->json('order_no'))->value('id');

        Sanctum::actingAs($this->manager);
        $this->postJson("/api/orders/{$id}/status", ['status' => 'cancelled'])->assertStatus(422); // reason needed
        $this->postJson("/api/orders/{$id}/status", ['status' => 'cancelled', 'reason' => 'Customer changed mind'])->assertOk();

        $this->assertSame(10, StockService::available($this->variant->id));
        $this->assertSame(10, StockService::stock($this->variant->id)); // ledger untouched
    }

    public function test_completing_an_order_becomes_a_normal_sale_and_reduces_the_shared_stock(): void
    {
        $order = $this->postJson('/api/shop/orders', $this->orderPayload(2))->assertCreated();
        $id = \App\Models\Order::where('order_no', $order->json('order_no'))->value('id');

        Sanctum::actingAs($this->manager);
        foreach (['confirmed', 'packed', 'shipped'] as $step) {
            $this->postJson("/api/orders/{$id}/status", ['status' => $step])->assertOk();
        }
        $done = $this->postJson("/api/orders/{$id}/status", ['status' => 'completed'])->assertOk();

        $this->assertSame('completed', $done->json('status'));
        $this->assertNotNull($done->json('sale.invoice_no'));

        // the ledger now shows the sale; nothing is reserved any more
        $this->assertSame(8, StockService::stock($this->variant->id));
        $this->assertSame(0, StockService::reserved($this->variant->id));
        $this->assertDatabaseHas('sales', ['channel' => 'online', 'status' => 'completed']);

        // a finished order cannot be changed again
        $this->postJson("/api/orders/{$id}/status", ['status' => 'cancelled', 'reason' => 'x'])->assertStatus(422);
    }

    public function test_bank_transfer_must_be_marked_paid_before_shipping(): void
    {
        $order = $this->postJson('/api/shop/orders', $this->orderPayload(1, 'bank'))->assertCreated();
        $id = \App\Models\Order::where('order_no', $order->json('order_no'))->value('id');

        Sanctum::actingAs($this->manager);
        $this->postJson("/api/orders/{$id}/status", ['status' => 'confirmed'])->assertOk();
        $this->postJson("/api/orders/{$id}/status", ['status' => 'packed'])->assertOk();
        $this->postJson("/api/orders/{$id}/status", ['status' => 'shipped'])->assertStatus(422);

        $this->postJson("/api/orders/{$id}/paid")->assertOk();
        $this->postJson("/api/orders/{$id}/status", ['status' => 'shipped'])->assertOk();
    }

    public function test_customer_tracking_needs_the_matching_phone_and_cashiers_cannot_manage_orders(): void
    {
        $order = $this->postJson('/api/shop/orders', $this->orderPayload(1))->assertCreated();
        $no = $order->json('order_no');

        $this->getJson("/api/shop/orders/{$no}?phone=0771112222")->assertOk()->assertJsonPath('order_no', $no);
        $this->getJson("/api/shop/orders/{$no}?phone=0779999999")->assertNotFound();

        Sanctum::actingAs($this->cashier);
        $this->getJson('/api/orders')->assertForbidden();
    }

    public function test_order_total_uses_server_prices_and_shipping_rule(): void
    {
        // 1 x LKR 5,000 is below the free-shipping limit, so the flat fee applies
        $small = $this->postJson('/api/shop/orders', $this->orderPayload(1))->assertCreated();
        $this->assertSame(500000, $small->json('subtotal'));
        $this->assertSame(35000, $small->json('shipping_fee'));
        $this->assertSame(535000, $small->json('total'));

        // 3 x LKR 5,000 = LKR 15,000 -> free delivery
        $big = $this->postJson('/api/shop/orders', $this->orderPayload(3))->assertCreated();
        $this->assertSame(0, $big->json('shipping_fee'));
    }
}
