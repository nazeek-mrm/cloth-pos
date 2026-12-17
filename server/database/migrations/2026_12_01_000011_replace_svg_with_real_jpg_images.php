<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        $replacements = [
            '/images/products/shorts-khaki.svg'   => '/images/products/shorts-khaki.jpg',
            '/images/products/shorts-black.svg'   => '/images/products/shorts-black.jpg',
            '/images/products/sneakers-white.svg' => '/images/products/sneakers-white.jpg',
            '/images/products/chelsea-boots.svg'  => '/images/products/chelsea-boots.jpg',
            '/images/products/loafers-tan.svg'    => '/images/products/loafers-tan.jpg',
            '/images/products/wallet-brown.svg'   => '/images/products/wallet-brown.jpg',
        ];

        foreach ($replacements as $old => $new) {
            DB::table('products')->where('image_url', $old)->update(['image_url' => $new]);
            DB::table('product_variants')->where('image_url', $old)->update(['image_url' => $new]);
        }
    }

    public function down(): void
    {
        // No-op
    }
};
