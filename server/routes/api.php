<?php

use App\Http\Controllers\AuditLogController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BrandController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\InventoryController;
use App\Http\Controllers\OrderController;
use App\Http\Controllers\PosController;
use App\Http\Controllers\ProductController;
use App\Http\Controllers\PurchaseOrderController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\ReturnController;
use App\Http\Controllers\SaleController;
use App\Http\Controllers\ShiftController;
use App\Http\Controllers\ShopController;
use App\Http\Controllers\SupplierController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Shop details used on receipts. Only safe fields are returned (never staff emails or discount limits).
Route::get('/shop', [ShopController::class, 'info']);

// ---- public website API (no login, rate limited) ----
Route::prefix('shop')->group(function () {
    Route::middleware('throttle:120,1')->group(function () {
        Route::get('/info', [ShopController::class, 'info']);
        Route::get('/categories', [ShopController::class, 'categories']);
        Route::get('/products', [ShopController::class, 'products']);
        Route::get('/products/{slug}', [ShopController::class, 'product']);
    });
    Route::post('/orders', [ShopController::class, 'placeOrder'])->middleware('throttle:10,1');
    Route::get('/orders/{orderNo}', [ShopController::class, 'trackOrder'])->middleware('throttle:30,1');
});

Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:6,1');
Route::post('/forgot-password', [AuthController::class, 'forgotPassword'])->middleware('throttle:5,1');
Route::post('/reset-password', [AuthController::class, 'resetPassword'])->middleware('throttle:6,1');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // ---- every signed-in role ----
    Route::get('/dashboard', [ReportController::class, 'dashboard']);

    Route::get('/pos/variants', [PosController::class, 'variants']);
    Route::get('/pos/categories', [PosController::class, 'categories']);

    Route::get('/shifts/current', [ShiftController::class, 'current']);
    Route::post('/shifts/open', [ShiftController::class, 'open']);
    Route::post('/shifts/close', [ShiftController::class, 'close']);

    // held bills must be declared before /sales/{sale}
    Route::get('/sales/held', [SaleController::class, 'held']);
    Route::post('/sales/hold', [SaleController::class, 'hold']);
    Route::get('/sales/held/{sale}', [SaleController::class, 'showHeld']);
    Route::delete('/sales/held/{sale}', [SaleController::class, 'discardHeld']);

    Route::get('/sales', [SaleController::class, 'index']);
    Route::post('/sales', [SaleController::class, 'store']);
    Route::get('/sales/{sale}', [SaleController::class, 'show']);

    Route::get('/returns', [ReturnController::class, 'index']);
    Route::post('/returns', [ReturnController::class, 'store']);

    Route::get('/customers', [CustomerController::class, 'index']);
    Route::post('/customers', [CustomerController::class, 'store']);
    Route::get('/customers/{customer}', [CustomerController::class, 'show']);

    // ---- admin and manager ----
    Route::middleware('role:admin|manager')->group(function () {
        Route::apiResource('categories', CategoryController::class)->except('show');
        Route::apiResource('brands', BrandController::class)->except('show');
        Route::apiResource('products', ProductController::class);

        Route::apiResource('suppliers', SupplierController::class)->except('show');
        Route::get('/purchase-orders', [PurchaseOrderController::class, 'index']);
        Route::post('/purchase-orders', [PurchaseOrderController::class, 'store']);
        Route::get('/purchase-orders/{purchaseOrder}', [PurchaseOrderController::class, 'show']);
        Route::post('/purchase-orders/{purchaseOrder}/receive', [PurchaseOrderController::class, 'receive']);
        Route::post('/purchase-orders/{purchaseOrder}/cancel', [PurchaseOrderController::class, 'cancel']);

        Route::get('/inventory', [InventoryController::class, 'index']);
        Route::get('/inventory/{variant}/movements', [InventoryController::class, 'movements']);
        Route::post('/inventory/adjust', [InventoryController::class, 'adjust']);

        Route::put('/customers/{customer}', [CustomerController::class, 'update']);
        Route::delete('/customers/{customer}', [CustomerController::class, 'destroy']);

        Route::post('/sales/{sale}/void', [SaleController::class, 'void']);

        // website orders
        Route::get('/orders', [OrderController::class, 'index']);
        Route::get('/orders/{order}', [OrderController::class, 'show']);
        Route::post('/orders/{order}/status', [OrderController::class, 'status']);
        Route::post('/orders/{order}/paid', [OrderController::class, 'paid']);
        Route::get('/shifts', [ShiftController::class, 'index']);

        Route::get('/reports/sales', [ReportController::class, 'sales']);
        Route::get('/reports/products', [ReportController::class, 'products']);
        Route::get('/reports/stock', [ReportController::class, 'stock']);
    });

    // ---- admin only ----
    Route::middleware('role:admin')->group(function () {
        Route::get('/users', [UserController::class, 'index']);
        Route::post('/users', [UserController::class, 'store']);
        Route::put('/users/{user}', [UserController::class, 'update']);

        Route::get('/audit-logs', [AuditLogController::class, 'index']);
        Route::get('/audit-logs/actions', [AuditLogController::class, 'actions']);
    });
});
