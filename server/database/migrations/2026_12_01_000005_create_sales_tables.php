<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('sales', function (Blueprint $t) {
            $t->id();
            $t->string('invoice_no', 30)->nullable()->unique(); // empty for held bills
            $t->foreignId('shift_id')->nullable()->constrained()->nullOnDelete();
            $t->foreignId('user_id')->constrained()->restrictOnDelete();
            $t->foreignId('customer_id')->nullable()->constrained()->nullOnDelete();
            $t->string('status', 12)->default('completed')->index(); // completed | held | voided
            $t->unsignedBigInteger('subtotal')->default(0);
            $t->unsignedBigInteger('discount')->default(0); // all discounts together
            $t->unsignedBigInteger('total')->default(0);
            $t->unsignedBigInteger('paid')->default(0);       // amount handed over by the customer
            $t->unsignedBigInteger('change_due')->default(0);
            $t->unsignedInteger('points_earned')->default(0);
            $t->unsignedInteger('points_used')->default(0);
            $t->string('note', 255)->nullable();
            $t->string('void_reason', 255)->nullable();
            $t->timestamp('voided_at')->nullable();
            $t->foreignId('voided_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamp('completed_at')->nullable()->index();
            $t->timestamps();
        });

        Schema::create('sale_items', function (Blueprint $t) {
            $t->id();
            $t->foreignId('sale_id')->constrained()->cascadeOnDelete();
            $t->foreignId('variant_id')->constrained('product_variants')->restrictOnDelete();
            // snapshot, so old bills never change when a product is edited
            $t->string('product_name', 150);
            $t->string('size', 20)->nullable();
            $t->string('color', 40)->nullable();
            $t->string('sku', 40)->nullable();
            $t->unsignedInteger('qty');
            $t->unsignedBigInteger('unit_price');
            $t->unsignedBigInteger('unit_cost')->default(0);
            $t->unsignedBigInteger('discount')->default(0);
            $t->unsignedBigInteger('line_total');
            $t->unsignedInteger('returned_qty')->default(0);
            $t->timestamps();
        });

        Schema::create('payments', function (Blueprint $t) {
            $t->id();
            $t->foreignId('sale_id')->constrained()->cascadeOnDelete();
            $t->string('method', 10); // cash | card | bank (cash is stored after change is taken out)
            $t->unsignedBigInteger('amount');
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
        Schema::dropIfExists('sale_items');
        Schema::dropIfExists('sales');
    }
};
