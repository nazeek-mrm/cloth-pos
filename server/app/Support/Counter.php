<?php

namespace App\Support;

use Illuminate\Support\Facades\DB;

class Counter
{
    /**
     * Next number of a named counter (for example "invoice-20261217"). Must be called inside a
     * transaction: the row is locked, so two requests can never receive the same number.
     */
    public static function next(string $name): int
    {
        DB::table('counters')->insertOrIgnore(['name' => $name, 'value' => 0]);
        $row = DB::table('counters')->where('name', $name)->lockForUpdate()->first();
        $next = (int) $row->value + 1;
        DB::table('counters')->where('name', $name)->update(['value' => $next]);

        return $next;
    }
}
