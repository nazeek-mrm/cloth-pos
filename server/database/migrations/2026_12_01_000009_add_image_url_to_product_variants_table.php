<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('product_variants', function (Blueprint $t) {
            $t->string('image_url', 500)->nullable()->after('color');
        });

        $map = [
            ['Classic Oxford Shirt', 'White',    '/images/products/oxford-shirt-white.jpg'],
            ['Classic Oxford Shirt', 'Sky Blue', '/images/products/oxford-shirt.jpg'],
            ['Slim Fit Chino',       'Navy',     '/images/products/slim-chino-navy.jpg'],
            ['Slim Fit Chino',       'Khaki',    '/images/products/slim-chino-khaki.jpg'],
            ['Crew Neck T-Shirt',    'Black',    '/images/products/crew-tshirt.jpg'],
            ['Crew Neck T-Shirt',    'White',    '/images/products/crew-tshirt-white.jpg'],
            ['Slim Fit Jeans',       'Indigo',   '/images/products/slim-jeans.jpg'],
            ['Leather Belt',         'Brown',    '/images/products/leather-belt.jpg'],
            ['Leather Belt',         'Black',    '/images/products/leather-belt-black.jpg'],
        ];

        foreach ($map as [$productName, $color, $url]) {
            $productId = DB::table('products')->where('name', $productName)->value('id');
            if ($productId) {
                DB::table('product_variants')
                    ->where('product_id', $productId)
                    ->where('color', $color)
                    ->update(['image_url' => $url]);
            }
        }
    }

    public function down(): void
    {
        Schema::table('product_variants', function (Blueprint $t) {
            $t->dropColumn('image_url');
        });
    }
};
