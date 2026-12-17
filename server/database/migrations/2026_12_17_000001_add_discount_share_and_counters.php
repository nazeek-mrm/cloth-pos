<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        // Share of the bill-level and points discount that belongs to each line.
        // Returns refund (line_total - bill_discount_share), so a customer never gets back more than was paid.
        Schema::table('sale_items', function (Blueprint $t) {
            $t->unsignedBigInteger('bill_discount_share')->default(0)->after('discount');
        });

        // One locked row per counter. Used for invoice numbers so two bills can never get the same number.
        Schema::create('counters', function (Blueprint $t) {
            $t->string('name', 60)->primary();
            $t->unsignedBigInteger('value')->default(0);
        });

        $this->backfillDiscountShares();
        $this->seedInvoiceCounters();
    }

    public function down(): void
    {
        Schema::dropIfExists('counters');
        Schema::table('sale_items', function (Blueprint $t) {
            $t->dropColumn('bill_discount_share');
        });
    }

    /** Old bills: split (sale discount - line discounts) across the lines in proportion to their value. */
    private function backfillDiscountShares(): void
    {
        DB::table('sales')->whereNotNull('invoice_no')->orderBy('id')->each(function ($sale) {
            $items = DB::table('sale_items')->where('sale_id', $sale->id)->orderBy('id')->get();
            $extra = (int) $sale->discount - (int) $items->sum('discount');
            $base = (int) $items->sum('line_total');

            if ($extra <= 0 || $base <= 0) {
                return;
            }

            $given = 0;
            $last = $items->count() - 1;
            foreach ($items as $i => $item) {
                $share = $i === $last ? $extra - $given : intdiv($extra * (int) $item->line_total, $base);
                $share = max(0, min($share, (int) $item->line_total));
                $given += $share;
                DB::table('sale_items')->where('id', $item->id)->update(['bill_discount_share' => $share]);
            }
        });
    }

    /** Start each day's counter at the highest invoice number already used that day. */
    private function seedInvoiceCounters(): void
    {
        $max = [];
        DB::table('sales')->whereNotNull('invoice_no')->pluck('invoice_no')->each(function ($no) use (&$max) {
            if (preg_match('/^KC-(\d{8})-(\d+)$/', $no, $m)) {
                $key = 'invoice-' . $m[1];
                $max[$key] = max($max[$key] ?? 0, (int) $m[2]);
            }
        });

        foreach ($max as $name => $value) {
            DB::table('counters')->insert(['name' => $name, 'value' => $value]);
        }
    }
};
