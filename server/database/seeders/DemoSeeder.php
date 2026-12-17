<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\Shift;
use App\Models\StockMovement;
use App\Models\Supplier;
use App\Models\User;
use App\Services\SaleService;
use App\Services\ShiftService;
use App\Services\StockService;
use Illuminate\Database\Seeder;
use Illuminate\Validation\ValidationException;

/**
 * Demo data for the viva: opening stock, suppliers, customers and two weeks of past sales,
 * so the dashboard and reports are not empty. Safe to run once; it skips itself if bills exist.
 */
class DemoSeeder extends Seeder
{
    public function run(): void
    {
        if (Sale::exists()) {
            return;
        }

        mt_srand(42); // same demo data every time

        $cashier = User::where('email', 'cashier@kens.lk')->first();
        $admin = User::where('email', 'admin@kens.lk')->first();
        if (! $cashier || ! $admin) {
            return;
        }

        Supplier::firstOrCreate(['name' => 'Colombo Garments (Pvt) Ltd'], ['phone' => '0112345678', 'address' => 'Pettah, Colombo']);
        Supplier::firstOrCreate(['name' => 'Kandy Textile Traders'], ['phone' => '0812233445', 'address' => 'Kandy']);

        $customers = collect([
            ['Nuwan Perera', '0771234567'],
            ['Kasun Silva', '0712345678'],
            ['Dilshan Fernando', '0759876543'],
            ['Ravindu Jayasinghe', '0701122334'],
        ])->map(fn ($c) => Customer::firstOrCreate(['phone' => $c[1]], ['name' => $c[0]]));

        // opening stock
        $variants = ProductVariant::all();
        foreach ($variants as $v) {
            if (StockMovement::where('variant_id', $v->id)->doesntExist()) {
                StockService::move($v->id, mt_rand(25, 60), 'adjust', null, 'Opening stock', $v->cost_price, $admin->id, now()->subDays(15));
            }
        }

        // two weeks of sales
        for ($day = 14; $day >= 1; $day--) {
            $date = now()->subDays($day)->startOfDay();

            $shift = Shift::create([
                'user_id'      => $cashier->id,
                'status'       => 'open',
                'opened_at'    => $date->copy()->setTime(9, 0),
                'opening_cash' => 500000,
            ]);

            $bills = mt_rand(3, 8);
            for ($b = 0; $b < $bills; $b++) {
                $items = [];
                foreach (range(1, mt_rand(1, 3)) as $_) {
                    $items[] = ['variant_id' => $variants->random()->id, 'qty' => mt_rand(1, 2), 'discount' => 0];
                }

                $est = collect($items)->sum(fn ($i) => $variants->firstWhere('id', $i['variant_id'])->sell_price * $i['qty']);
                $method = ['cash', 'cash', 'card', 'bank'][mt_rand(0, 3)];
                $tender = $method === 'cash' ? (int) (ceil($est / 100000) * 100000) : $est;

                try {
                    SaleService::complete($cashier, $shift, [
                        'items'       => $items,
                        'customer_id' => mt_rand(0, 2) === 0 ? $customers->random()->id : null,
                        'payments'    => [['method' => $method, 'amount' => $tender]],
                    ], $date->copy()->setTime(mt_rand(9, 17), mt_rand(0, 59)));
                } catch (ValidationException $e) {
                    // out of stock for a random pick: skip this bill
                }
            }

            $summary = ShiftService::summary($shift);
            $counted = $summary['expected_cash'] + [0, 0, 0, -5000, 2000][mt_rand(0, 4)];
            $shift->update([
                'status'        => 'closed',
                'closed_at'     => $date->copy()->setTime(18, 0),
                'closing_cash'  => $counted,
                'expected_cash' => $summary['expected_cash'],
                'difference'    => $counted - $summary['expected_cash'],
            ]);
        }
    }
}
