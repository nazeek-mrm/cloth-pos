<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\OrderService;
use Illuminate\Http\Request;

/** Staff side of website orders (admin and manager). */
class OrderController extends Controller
{
    public function index(Request $request)
    {
        $search = trim((string) $request->query('search', ''));

        return Order::query()
            ->withCount('items')
            ->when($request->query('status'), fn ($q, $s) => $q->where('status', $s))
            ->when($search !== '', fn ($q) => $q->where(fn ($w) => $w
                ->where('order_no', 'like', "%{$search}%")
                ->orWhere('name', 'like', "%{$search}%")
                ->orWhere('phone', 'like', "%{$search}%")))
            ->latest('id')
            ->paginate(15);
    }

    public function show(Order $order)
    {
        return $order->load(['items', 'customer:id,name,phone,points', 'sale:id,invoice_no']);
    }

    public function status(Request $request, Order $order)
    {
        $data = $request->validate([
            'status' => 'required|in:confirmed,packed,shipped,completed,cancelled',
            'reason' => 'nullable|string|max:255',
        ]);

        return OrderService::changeStatus($request->user(), $order, $data['status'], $data['reason'] ?? null)
            ->load(['customer:id,name,phone,points', 'sale:id,invoice_no']);
    }

    public function paid(Request $request, Order $order)
    {
        return OrderService::markPaid($request->user(), $order)
            ->load(['customer:id,name,phone,points', 'sale:id,invoice_no']);
    }
}
