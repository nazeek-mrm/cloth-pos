<?php

namespace App\Services;

use App\Models\Sale;
use App\Models\SaleReturn;
use App\Models\Shift;
use Illuminate\Support\Facades\DB;

class ShiftService
{
    /** Totals for one shift, including how much cash should be in the drawer. */
    public static function summary(Shift $shift): array
    {
        $byMethod = DB::table('payments')
            ->join('sales', 'sales.id', '=', 'payments.sale_id')
            ->where('sales.shift_id', $shift->id)
            ->where('sales.status', 'completed')
            ->groupBy('payments.method')
            ->selectRaw('payments.method as m, SUM(payments.amount) as t')
            ->pluck('t', 'm');

        $refunds = SaleReturn::where('shift_id', $shift->id)
            ->groupBy('refund_method')
            ->selectRaw('refund_method as m, SUM(refund_total) as t')
            ->pluck('t', 'm');

        $sales = Sale::where('shift_id', $shift->id)->where('status', 'completed');

        $cash = (int) $byMethod->get('cash', 0);
        $cashRefunds = (int) $refunds->get('cash', 0);

        return [
            'bills'         => (clone $sales)->count(),
            'sales_total'   => (int) (clone $sales)->sum('total'),
            'cash'          => $cash,
            'card'          => (int) $byMethod->get('card', 0),
            'bank'          => (int) $byMethod->get('bank', 0),
            'refunds_total' => (int) $refunds->sum(),
            'cash_refunds'  => $cashRefunds,
            'expected_cash' => (int) $shift->opening_cash + $cash - $cashRefunds,
        ];
    }
}
