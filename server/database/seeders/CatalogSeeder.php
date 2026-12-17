<?php

namespace Database\Seeders;

use App\Models\Brand;
use App\Models\Category;
use App\Models\Product;
use Illuminate\Database\Seeder;

class CatalogSeeder extends Seeder
{
    public function run(): void
    {
        $categories = [];
        foreach (['Shirts', 'T-Shirts', 'Trousers', 'Jeans', 'Shorts', 'Shoes', 'Accessories'] as $name) {
            $categories[$name] = Category::firstOrCreate(['name' => $name]);
        }

        $brands = [];
        foreach (["Ken's Collection", 'Urban Thread', 'Denim Co'] as $name) {
            $brands[$name] = Brand::firstOrCreate(['name' => $name]);
        }

        // name, category, brand, cost (LKR), price (LKR), sizes, colors, default image, per-color images
        $samples = [
            ['Classic Oxford Shirt',    'Shirts',      "Ken's Collection", 2800, 4500, ['S', 'M', 'L', 'XL'], ['White', 'Sky Blue'], '/images/products/oxford-shirt.jpg', ['White' => '/images/products/oxford-shirt-white.jpg', 'Sky Blue' => '/images/products/oxford-shirt.jpg']],
            ['Slim Fit Chino',          'Trousers',    'Urban Thread',     3200, 5200, ['30', '32', '34', '36'], ['Navy', 'Khaki'], '/images/products/slim-chino.jpg', ['Navy' => '/images/products/slim-chino-navy.jpg', 'Khaki' => '/images/products/slim-chino-khaki.jpg']],
            ['Crew Neck T-Shirt',       'T-Shirts',    "Ken's Collection",  900, 1650, ['S', 'M', 'L', 'XL'], ['Black', 'White'], '/images/products/crew-tshirt.jpg', ['Black' => '/images/products/crew-tshirt.jpg', 'White' => '/images/products/crew-tshirt-white.jpg']],
            ['Slim Fit Jeans',          'Jeans',       'Denim Co',         3500, 5800, ['30', '32', '34'], ['Indigo'], '/images/products/slim-jeans.jpg', ['Indigo' => '/images/products/slim-jeans.jpg']],
            ['Leather Belt',            'Accessories', "Ken's Collection", 1200, 2200, [null], ['Brown', 'Black'], '/images/products/leather-belt.jpg', ['Brown' => '/images/products/leather-belt.jpg', 'Black' => '/images/products/leather-belt-black.jpg']],

            ['Linen Casual Shirt',      'Shirts',      "Ken's Collection", 2900, 4800, ['S', 'M', 'L', 'XL'], ['Beige', 'White'], '/images/products/linen-shirt.jpg', ['Beige' => '/images/products/linen-shirt.jpg', 'White' => '/images/products/oxford-shirt-white.jpg']],
            ['Checked Flannel Shirt',   'Shirts',      'Urban Thread',     2600, 4400, ['S', 'M', 'L', 'XL'], ['Red', 'Navy'], '/images/products/flannel-shirt.jpg', ['Red' => '/images/products/flannel-shirt.jpg', 'Navy' => '/images/products/flannel-shirt.jpg']],
            ['Polo Collar T-Shirt',     'T-Shirts',    "Ken's Collection", 1600, 2900, ['S', 'M', 'L', 'XL'], ['Navy', 'White'], '/images/products/polo-tshirt.jpg', ['Navy' => '/images/products/polo-tshirt.jpg', 'White' => '/images/products/crew-tshirt-white.jpg']],
            ['Oversized Graphic Tee',   'T-Shirts',    'Urban Thread',     1300, 2400, ['S', 'M', 'L', 'XL'], ['Black', 'White'], '/images/products/crew-tshirt.jpg', ['Black' => '/images/products/crew-tshirt.jpg', 'White' => '/images/products/crew-tshirt-white.jpg']],
            ['V-Neck Cotton Tee',       'T-Shirts',    "Ken's Collection",  950, 1750, ['S', 'M', 'L'], ['White', 'Black'], '/images/products/crew-tshirt-white.jpg', ['White' => '/images/products/crew-tshirt-white.jpg', 'Black' => '/images/products/crew-tshirt.jpg']],
            ['Formal Pleated Trousers', 'Trousers',    "Ken's Collection", 3600, 5900, ['30', '32', '34', '36'], ['Navy', 'Khaki'], '/images/products/slim-chino-navy.jpg', ['Navy' => '/images/products/slim-chino-navy.jpg', 'Khaki' => '/images/products/slim-chino-khaki.jpg']],
            ['Cargo Utility Pants',     'Trousers',    'Urban Thread',     3400, 5600, ['30', '32', '34'], ['Khaki', 'Navy'], '/images/products/slim-chino-khaki.jpg', ['Khaki' => '/images/products/slim-chino-khaki.jpg', 'Navy' => '/images/products/slim-chino-navy.jpg']],
            ['Relaxed Fit Jeans',       'Jeans',       'Denim Co',         3400, 5600, ['30', '32', '34', '36'], ['Indigo'], '/images/products/slim-jeans.jpg', ['Indigo' => '/images/products/slim-jeans.jpg']],
            ['Distressed Denim Jeans',  'Jeans',       'Denim Co',         3800, 6200, ['30', '32', '34'], ['Indigo'], '/images/products/slim-jeans.jpg', ['Indigo' => '/images/products/slim-jeans.jpg']],
            ['Chino Summer Shorts',     'Shorts',      'Urban Thread',     1800, 3200, ['S', 'M', 'L', 'XL'], ['Khaki', 'Red'], '/images/products/shorts-khaki.jpg', ['Khaki' => '/images/products/shorts-khaki.jpg', 'Red' => '/images/products/shorts-black.jpg']],
            ['Athletic Jogger Shorts',  'Shorts',      'Urban Thread',     1500, 2700, ['S', 'M', 'L', 'XL'], ['Red', 'Khaki'], '/images/products/shorts-black.jpg', ['Red' => '/images/products/shorts-black.jpg', 'Khaki' => '/images/products/shorts-khaki.jpg']],
            ['Canvas Low-Top Sneakers', 'Shoes',       'Urban Thread',     4200, 6800, ['40', '41', '42', '43', '44'], ['White'], '/images/products/sneakers-white.jpg', ['White' => '/images/products/sneakers-white.jpg']],
            ['Leather Chelsea Boots',   'Shoes',       "Ken's Collection", 6500, 9800, ['40', '41', '42', '43'], ['Brown'], '/images/products/chelsea-boots.jpg', ['Brown' => '/images/products/chelsea-boots.jpg']],
            ['Suede Loafers',           'Shoes',       "Ken's Collection", 5200, 7900, ['40', '41', '42', '43'], ['Brown'], '/images/products/loafers-tan.jpg', ['Brown' => '/images/products/loafers-tan.jpg']],
            ['Classic Leather Wallet',  'Accessories', "Ken's Collection", 1500, 2800, [null], ['Brown'], '/images/products/wallet-brown.jpg', ['Brown' => '/images/products/wallet-brown.jpg']],
        ];

        foreach ($samples as [$name, $cat, $brand, $cost, $price, $sizes, $colors, $imageUrl, $colorImages]) {
            if (Product::where('name', $name)->exists()) {
                continue;
            }

            $product = Product::create([
                'name'        => $name,
                'category_id' => $categories[$cat]->id,
                'brand_id'    => $brands[$brand]->id,
                'image_url'   => $imageUrl,
            ]);

            foreach ($sizes as $size) {
                foreach ($colors as $color) {
                    $product->variants()->create([
                        'size'          => $size,
                        'color'         => $color,
                        'image_url'     => $colorImages[$color] ?? $imageUrl,
                        'cost_price'    => $cost * 100,
                        'sell_price'    => $price * 100,
                        'reorder_level' => 5,
                    ]);
                }
            }
        }
    }
}
