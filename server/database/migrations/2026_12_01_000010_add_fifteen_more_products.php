<?php

use App\Models\ProductVariant;
use App\Models\StockMovement;
use App\Models\User;
use App\Services\StockService;
use Database\Seeders\CatalogSeeder;
use Illuminate\Database\Migrations\Migration;

return new class extends Migration {
    public function up(): void
    {
        (new CatalogSeeder())->run();

        $admin = User::where('email', 'admin@kens.lk')->first() ?? User::first();
        if (! $admin) {
            return;
        }

        $variants = ProductVariant::all();
        foreach ($variants as $v) {
            if (StockMovement::where('variant_id', $v->id)->doesntExist()) {
                StockService::move($v->id, mt_rand(20, 45), 'adjust', null, 'Opening stock', $v->cost_price, $admin->id);
            }
        }
    }

    public function down(): void
    {
        // Non-destructive seed migration
    }
};
