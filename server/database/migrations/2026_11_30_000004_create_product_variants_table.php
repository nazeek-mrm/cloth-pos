<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('product_variants', function (Blueprint $t) {
            $t->id();
            $t->foreignId('product_id')->constrained()->cascadeOnDelete();
            $t->string('sku', 40)->nullable()->unique();
            $t->string('barcode', 40)->nullable()->unique();
            $t->string('size', 20)->nullable();
            $t->string('color', 40)->nullable();
            // Money is stored as integer cents (LKR x 100)
            $t->unsignedBigInteger('cost_price')->default(0);
            $t->unsignedBigInteger('sell_price')->default(0);
            $t->unsignedInteger('reorder_level')->default(5);
            $t->boolean('is_active')->default(true);
            $t->softDeletes();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('product_variants');
    }
};
