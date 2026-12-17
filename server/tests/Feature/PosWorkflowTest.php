<?php

namespace Tests\Feature;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Customer;
use App\Models\Product;
use App\Models\ProductVariant;
use App\Models\User;
use App\Services\StockService;
use Database\Seeders\RoleSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PosWorkflowTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $manager;
    private User $cashier;
    private ProductVariant $variant;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(RoleSeeder::class);

        $this->admin   = User::where('email', 'admin@kens.lk')->firstOrFail();
        $this->manager = User::where('email', 'manager@kens.lk')->firstOrFail();
        $this->cashier = User::where('email', 'cashier@kens.lk')->firstOrFail();

        $cat     = Category::firstOrCreate(['name' => 'Shirts']);
        $brand   = Brand::firstOrCreate(['name' => 'Ken']);
        $product = Product::create([
            'name'        => 'Test Linen Shirt',
            'category_id' => $cat->id,
            'brand_id'    => $brand->id,
            'is_active'   => true,
        ]);

        $this->variant = ProductVariant::create([
            'product_id'    => $product->id,
            'sku'           => 'TEST-LIN-M-WHT',
            'barcode'       => '890199999001',
            'size'          => 'M',
            'color'         => 'White',
            'cost_price'    => 200000, // LKR 2,000
            'sell_price'    => 350000, // LKR 3,500
            'reorder_level' => 5,
            'is_active'     => true,
        ]);

        StockService::move($this->variant->id, 10, 'purchase', null, 'Initial test stock');
    }

    public function test_login_and_role_based_access_control(): void
    {
        $this->postJson('/api/login', [
            'email'    => 'cashier@kens.lk',
            'password' => 'WrongPass123',
        ])->assertStatus(422);

        $this->postJson('/api/login', [
            'email'    => 'cashier@kens.lk',
            'password' => 'Password@123',
        ])->assertOk()->assertJsonPath('user.role', 'cashier');

        Sanctum::actingAs($this->cashier);
        $this->getJson('/api/users')->assertForbidden();
        $this->getJson('/api/audit-logs')->assertForbidden();
        $this->getJson('/api/products')->assertForbidden();
        $this->getJson('/api/reports/sales')->assertForbidden();

        Sanctum::actingAs($this->manager);
        $this->getJson('/api/products')->assertOk();
        $this->getJson('/api/reports/sales?from=2026-12-01&to=2026-12-31')->assertOk();
        $this->getJson('/api/users')->assertForbidden();
        $this->getJson('/api/audit-logs')->assertForbidden();

        Sanctum::actingAs($this->admin);
        $this->getJson('/api/users')->assertOk();
        $this->getJson('/api/audit-logs')->assertOk();
    }

    public function test_inventory_adjustment_blocks_negative_stock(): void
    {
        Sanctum::actingAs($this->manager);

        $this->postJson('/api/inventory/adjust', [
            'variant_id' => $this->variant->id,
            'qty'        => -15,
            'reason'     => 'Invalid reduction',
        ])->assertStatus(422);

        $this->postJson('/api/inventory/adjust', [
            'variant_id' => $this->variant->id,
            'qty'        => 5,
            'reason'     => 'Stock count correction',
        ])->assertOk();

        $this->assertSame(15, StockService::stock($this->variant->id));
    }

    public function test_shift_discount_limits_split_payment_and_loyalty_points(): void
    {
        $customer = Customer::create(['name' => 'Nimal Perera', 'phone' => '0771234567']);

        Sanctum::actingAs($this->cashier);

        // Cannot sell without an open shift
        $this->postJson('/api/sales', [
            'items'    => [['variant_id' => $this->variant->id, 'qty' => 1]],
            'payments' => [['method' => 'cash', 'amount' => 350000]],
        ])->assertStatus(422);

        // Open shift
        $this->postJson('/api/shifts/open', ['opening_cash' => 500000])->assertCreated();

        // Cashier discount above 10% (350,000 -> 50,000 = ~14.3%) is refused
        $this->postJson('/api/sales', [
            'items'         => [['variant_id' => $this->variant->id, 'qty' => 1]],
            'bill_discount' => 50000,
            'payments'      => [['method' => 'cash', 'amount' => 300000]],
        ])->assertStatus(422);

        // Selling above available stock (10) is refused
        $this->postJson('/api/sales', [
            'items'    => [['variant_id' => $this->variant->id, 'qty' => 12]],
            'payments' => [['method' => 'cash', 'amount' => 4200000]],
        ])->assertStatus(422);

        // Valid split payment sale (2 x 350,000 = 700,000 cents = LKR 7,000 -> 70 points)
        $res = $this->postJson('/api/sales', [
            'customer_id' => $customer->id,
            'items'       => [['variant_id' => $this->variant->id, 'qty' => 2]],
            'payments'    => [
                ['method' => 'cash', 'amount' => 400000],
                ['method' => 'card', 'amount' => 300000],
            ],
        ])->assertCreated();

        $this->assertSame(8, StockService::stock($this->variant->id));
        $this->assertSame(70, $customer->fresh()->points);
        $this->assertNotEmpty($res->json('invoice_no'));

        // Manager can apply >10% discount on their own open shift
        Sanctum::actingAs($this->manager);
        $this->postJson('/api/shifts/open', ['opening_cash' => 100000])->assertCreated();
        $this->postJson('/api/sales', [
            'items'         => [['variant_id' => $this->variant->id, 'qty' => 1]],
            'bill_discount' => 50000,
            'payments'      => [['method' => 'cash', 'amount' => 300000]],
        ])->assertCreated();
    }

    public function test_returns_and_bill_voiding_rules(): void
    {
        Sanctum::actingAs($this->manager);
        $this->postJson('/api/shifts/open', ['opening_cash' => 200000])->assertCreated();

        $sale1 = $this->postJson('/api/sales', [
            'items'    => [['variant_id' => $this->variant->id, 'qty' => 2]],
            'payments' => [['method' => 'cash', 'amount' => 700000]],
        ])->assertCreated();

        $sale1Id     = $sale1->json('id');
        $sale1ItemId = $sale1->json('items.0.id');

        // Over-return is refused
        $this->postJson('/api/returns', [
            'sale_id'       => $sale1Id,
            'refund_method' => 'cash',
            'items'         => [['sale_item_id' => $sale1ItemId, 'qty' => 3, 'restock' => true]],
        ])->assertStatus(422);

        // Return 1 item with restock
        $this->postJson('/api/returns', [
            'sale_id'       => $sale1Id,
            'refund_method' => 'cash',
            'reason'        => 'Size mismatch',
            'items'         => [['sale_item_id' => $sale1ItemId, 'qty' => 1, 'restock' => true]],
        ])->assertCreated();

        $this->assertSame(9, StockService::stock($this->variant->id));

        // Bill with returns cannot be voided
        $this->postJson("/api/sales/{$sale1Id}/void", ['reason' => 'Mistake'])
            ->assertStatus(422);

        // Clean bill can be voided and restores stock
        $sale2 = $this->postJson('/api/sales', [
            'items'    => [['variant_id' => $this->variant->id, 'qty' => 2]],
            'payments' => [['method' => 'cash', 'amount' => 700000]],
        ])->assertCreated();

        $this->assertSame(7, StockService::stock($this->variant->id));

        $this->postJson("/api/sales/{$sale2->json('id')}/void", ['reason' => 'Wrong customer'])
            ->assertOk();

        $this->assertSame(9, StockService::stock($this->variant->id));
    }

    public function test_return_refunds_only_what_the_customer_paid_after_bill_discount(): void
    {
        Sanctum::actingAs($this->manager);
        $this->postJson('/api/shifts/open', ['opening_cash' => 100000])->assertCreated();

        // 2 x LKR 3,500 = 700,000 cents, bill discount 100,000 -> customer pays 600,000
        $sale = $this->postJson('/api/sales', [
            'items'         => [['variant_id' => $this->variant->id, 'qty' => 2]],
            'bill_discount' => 100000,
            'payments'      => [['method' => 'cash', 'amount' => 600000]],
        ])->assertCreated();

        $this->assertSame(600000, $sale->json('total'));
        $itemId = $sale->json('items.0.id');

        $first = $this->postJson('/api/returns', [
            'sale_id' => $sale->json('id'), 'refund_method' => 'cash',
            'items'   => [['sale_item_id' => $itemId, 'qty' => 1, 'restock' => true]],
        ])->assertCreated();

        $second = $this->postJson('/api/returns', [
            'sale_id' => $sale->json('id'), 'refund_method' => 'cash',
            'items'   => [['sale_item_id' => $itemId, 'qty' => 1, 'restock' => true]],
        ])->assertCreated();

        // never more than the 600,000 that was paid
        $this->assertSame(600000, $first->json('refund_total') + $second->json('refund_total'));
    }

    public function test_invoice_numbers_are_sequential_and_never_repeat(): void
    {
        Sanctum::actingAs($this->manager);
        $this->postJson('/api/shifts/open', ['opening_cash' => 100000])->assertCreated();

        $numbers = [];
        foreach (range(1, 3) as $_) {
            $numbers[] = $this->postJson('/api/sales', [
                'items'    => [['variant_id' => $this->variant->id, 'qty' => 1]],
                'payments' => [['method' => 'cash', 'amount' => 350000]],
            ])->assertCreated()->json('invoice_no');
        }

        $this->assertCount(3, array_unique($numbers));
        $this->assertStringEndsWith('-0001', $numbers[0]);
        $this->assertStringEndsWith('-0003', $numbers[2]);
    }
}
