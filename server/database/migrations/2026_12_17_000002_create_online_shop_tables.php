<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

return new class extends Migration {
    public function up(): void
    {
        // Website-facing fields on the same products the POS already uses.
        Schema::table('products', function (Blueprint $t) {
            $t->string('slug', 190)->nullable()->unique()->after('name');
            $t->boolean('is_online')->default(true)->after('is_active'); // show on the website
        });

        DB::table('products')->orderBy('id')->each(function ($p) {
            DB::table('products')->where('id', $p->id)->update(['slug' => Str::slug($p->name) . '-' . $p->id]);
        });

        // Tells POS bills apart from website orders in the same sales table (one set of reports).
        Schema::table('sales', function (Blueprint $t) {
            $t->string('channel', 10)->default('pos')->index()->after('status'); // pos | online
        });

        Schema::create('orders', function (Blueprint $t) {
            $t->id();
            $t->string('order_no', 24)->unique();
            $t->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $t->string('name', 120);
            $t->string('phone', 30)->index();
            $t->string('email', 120)->nullable();
            $t->string('address', 255);
            $t->string('city', 80);
            $t->string('note', 255)->nullable();
            // pending -> confirmed -> packed -> shipped -> completed (or cancelled)
            $t->string('status', 12)->default('pending')->index();
            $t->string('payment_method', 10);                 // cod | bank
            $t->string('payment_status', 10)->default('unpaid'); // unpaid | paid
            $t->unsignedBigInteger('subtotal');
            $t->unsignedBigInteger('shipping_fee')->default(0);
            $t->unsignedBigInteger('total');
            $t->foreignId('sale_id')->nullable()->constrained('sales')->nullOnDelete();
            $t->string('cancel_reason', 255)->nullable();
            $t->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('completed_at')->nullable();
            $t->timestamp('cancelled_at')->nullable();
            $t->timestamps();
        });

        Schema::create('order_items', function (Blueprint $t) {
            $t->id();
            $t->foreignId('order_id')->constrained()->cascadeOnDelete();
            $t->foreignId('variant_id')->constrained('product_variants')->restrictOnDelete();
            $t->string('product_name', 150);
            $t->string('size', 20)->nullable();
            $t->string('color', 40)->nullable();
            $t->string('sku', 40)->nullable();
            $t->unsignedInteger('qty');
            $t->unsignedBigInteger('unit_price');
            $t->unsignedBigInteger('line_total');
            $t->timestamps();
            $t->index('variant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('order_items');
        Schema::dropIfExists('orders');
        Schema::table('sales', fn (Blueprint $t) => $t->dropColumn('channel'));
        Schema::table('products', function (Blueprint $t) {
            $t->dropColumn(['slug', 'is_online']);
        });
    }
};
