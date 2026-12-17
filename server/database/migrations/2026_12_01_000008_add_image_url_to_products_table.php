<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('products', function (Blueprint $t) {
            $t->string('image_url', 500)->nullable()->after('description');
        });

        $images = [
            'Classic Oxford Shirt' => '/images/products/oxford-shirt.jpg',
            'Slim Fit Chino'       => '/images/products/slim-chino.jpg',
            'Crew Neck T-Shirt'    => '/images/products/crew-tshirt.jpg',
            'Slim Fit Jeans'       => '/images/products/slim-jeans.jpg',
            'Leather Belt'         => '/images/products/leather-belt.jpg',
        ];

        foreach ($images as $name => $url) {
            DB::table('products')->where('name', $name)->whereNull('image_url')->update(['image_url' => $url]);
        }
    }

    public function down(): void
    {
        Schema::table('products', function (Blueprint $t) {
            $t->dropColumn('image_url');
        });
    }
};
