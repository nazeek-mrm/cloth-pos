<?php

namespace App\Http\Controllers;

use App\Models\ProductVariant;
use App\Models\Sale;
use App\Models\SaleItem;
use App\Models\SaleReturn;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ReportController extends Controller
{
    /** Numbers for the home screen. Cashiers only see their own sales. */
    public function dashboard(Request $request)
    {
        $user = $request->user();
        $cashier = $user->hasRole('cashier');
        $today = today();

        $sales = fn () => Sale::where('status', 'completed')
            ->when($cashier, fn ($q) => $q->where('user_id', $user->id));

        $todaySales = $sales()->whereDate('completed_at', $today);

        $itemsSold = SaleItem::whereHas('sale', fn ($q) => $q
            ->where('status', 'completed')
            ->whereDate('completed_at', $today)
            ->when($cashier, fn ($w) => $w->where('user_id', $user->id)))
            ->sum('qty');

        $rows = $sales()
            ->whereDate('completed_at', '>=', today()->subDays(6))
            ->selectRaw('DATE(completed_at) as d, SUM(total) as t')
            ->groupBy('d')
            ->pluck('t', 'd');

        $week = [];
        for ($i = 6; $i >= 0; $i--) {
            $d = today()->subDays($i)->toDateString();
            $week[] = ['date' => $d, 'total' => (int) ($rows[$d] ?? 0)];
        }

        $out = [
            'today' => [
                'sales' => (int) (clone $todaySales)->sum('total'),
                'bills' => (clone $todaySales)->count(),
                'items' => (int) $itemsSold,
            ],
            'week'   => $week,
            'recent' => $sales()->with('user:id,name')->latest('completed_at')->limit(5)
                ->get(['id', 'invoice_no', 'total', 'completed_at', 'user_id']),
        ];

        if (! $cashier) {
            $cost = DB::table('sale_items')
                ->join('sales', 'sales.id', '=', 'sale_items.sale_id')
                ->where('sales.status', 'completed')
                ->whereDate('sales.completed_at', $today)
                ->sum(DB::raw('sale_items.unit_cost * sale_items.qty'));

            $out['today']['profit'] = $out['today']['sales'] - (int) $cost;
            $out['low_stock_count'] = ProductVariant::lowStock()->count();
            $out['pending_orders'] = \App\Models\Order::where('status', 'pending')->count();
            $out['low_stock'] = ProductVariant::withStock()->with('product:id,name')
                ->lowStock()->orderByRaw(ProductVariant::STOCK_SQL)->limit(5)->get()
                ->map(fn ($v) => [
                    'id'    => $v->id,
                    'name'  => $v->product?->name,
                    'size'  => $v->size,
                    'color' => $v->color,
                    'stock' => $v->stock,
                ]);
        }

        return $out;
    }

    private function range(Request $request): array
    {
        $d = $request->validate(['from' => 'required|date', 'to' => 'required|date|after_or_equal:from']);

        return [$d['from'] . ' 00:00:00', $d['to'] . ' 23:59:59'];
    }

    /** Daily sales, payment methods and cashier performance. */
    public function sales(Request $request)
    {
        [$from, $to] = $this->range($request);

        $daily = Sale::where('status', 'completed')
            ->whereBetween('completed_at', [$from, $to])
            ->selectRaw('DATE(completed_at) as d, COUNT(*) as bills, SUM(total) as total, SUM(discount) as discount')
            ->groupBy('d')->orderBy('d')->get()->keyBy('d');

        $cost = DB::table('sale_items')
            ->join('sales', 'sales.id', '=', 'sale_items.sale_id')
            ->where('sales.status', 'completed')
            ->whereBetween('sales.completed_at', [$from, $to])
            ->selectRaw('DATE(sales.completed_at) as d, SUM(sale_items.unit_cost * sale_items.qty) as cost')
            ->groupBy('d')->pluck('cost', 'd');

        $returns = SaleReturn::whereBetween('created_at', [$from, $to])
            ->selectRaw('DATE(created_at) as d, SUM(refund_total) as t')
            ->groupBy('d')->pluck('t', 'd');

        $rows = [];
        foreach ($daily as $d => $r) {
            $rows[] = [
                'date'     => $d,
                'bills'    => (int) $r->bills,
                'discount' => (int) $r->discount,
                'total'    => (int) $r->total,
                'returns'  => (int) ($returns[$d] ?? 0),
                'cost'     => (int) ($cost[$d] ?? 0),
                'profit'   => (int) $r->total - (int) ($cost[$d] ?? 0),
            ];
        }

        $methods = DB::table('payments')
            ->join('sales', 'sales.id', '=', 'payments.sale_id')
            ->where('sales.status', 'completed')
            ->whereBetween('sales.completed_at', [$from, $to])
            ->groupBy('payments.method')
            ->selectRaw('payments.method as method, SUM(payments.amount) as total')
            ->get();

        $cashiers = DB::table('sales')
            ->join('users', 'users.id', '=', 'sales.user_id')
            ->where('sales.status', 'completed')
            ->whereBetween('sales.completed_at', [$from, $to])
            ->groupBy('users.id', 'users.name')
            ->selectRaw('users.name as name, COUNT(*) as bills, SUM(sales.total) as total')
            ->orderByDesc('total')->get();

        return [
            'rows'     => $rows,
            'methods'  => $methods,
            'cashiers' => $cashiers,
            'totals'   => [
                'bills'    => array_sum(array_column($rows, 'bills')),
                'discount' => array_sum(array_column($rows, 'discount')),
                'total'    => array_sum(array_column($rows, 'total')),
                'returns'  => array_sum(array_column($rows, 'returns')),
                'profit'   => array_sum(array_column($rows, 'profit')),
            ],
        ];
    }

    /** Best sellers. */
    public function products(Request $request)
    {
        [$from, $to] = $this->range($request);

        return DB::table('sale_items')
            ->join('sales', 'sales.id', '=', 'sale_items.sale_id')
            ->where('sales.status', 'completed')
            ->whereBetween('sales.completed_at', [$from, $to])
            ->groupBy('sale_items.variant_id', 'sale_items.product_name', 'sale_items.size', 'sale_items.color', 'sale_items.sku')
            ->selectRaw('sale_items.product_name as name, sale_items.size as size, sale_items.color as color, sale_items.sku as sku,
                SUM(sale_items.qty) as qty, SUM(sale_items.line_total) as revenue,
                SUM(sale_items.line_total - sale_items.unit_cost * sale_items.qty) as profit')
            ->orderByDesc('qty')
            ->limit(25)
            ->get();
    }

    /** What the stock on the shelf is worth. */
    public function stock()
    {
        $rows = ProductVariant::withStock()->with('product:id,name')
            ->orderBy('product_id')->orderBy('id')->get()
            ->map(fn ($v) => [
                'name'         => $v->product?->name,
                'size'         => $v->size,
                'color'        => $v->color,
                'sku'          => $v->sku,
                'stock'        => $v->stock,
                'reorder'      => $v->reorder_level,
                'cost_value'   => $v->stock * $v->cost_price,
                'retail_value' => $v->stock * $v->sell_price,
            ]);

        return [
            'rows'   => $rows,
            'totals' => [
                'units'        => $rows->sum('stock'),
                'cost_value'   => $rows->sum('cost_value'),
                'retail_value' => $rows->sum('retail_value'),
            ],
        ];
    }
}
