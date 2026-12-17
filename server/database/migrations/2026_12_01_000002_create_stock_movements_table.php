<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Stock on hand = SUM(qty) of this ledger. It is never edited, only added to.
        Schema::create('stock_movements', function (Blueprint $t) {
            $t->id();
            $t->foreignId('variant_id')->constrained('product_variants')->restrictOnDelete();
            $t->string('type', 20); // purchase | sale | return | adjust | void
            $t->integer('qty');     // positive = stock in, negative = stock out
            $t->unsignedBigInteger('unit_cost')->nullable();
            $t->string('ref_type', 60)->nullable();
            $t->unsignedBigInteger('ref_id')->nullable();
            $t->string('note', 255)->nullable();
            $t->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $t->timestamps();
            $t->index('variant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('stock_movements');
    }
};
