<?php

namespace App\Http\Controllers;

use App\Models\Supplier;
use Illuminate\Http\Request;

class SupplierController extends Controller
{
    private function rules(): array
    {
        return [
            'name'    => 'required|string|max:120',
            'phone'   => 'nullable|string|max:30',
            'email'   => 'nullable|email|max:120',
            'address' => 'nullable|string|max:500',
        ];
    }

    public function index()
    {
        return Supplier::withCount('purchaseOrders')->orderBy('name')->get();
    }

    public function store(Request $request)
    {
        return response()->json(Supplier::create($request->validate($this->rules())), 201);
    }

    public function update(Request $request, Supplier $supplier)
    {
        $supplier->update($request->validate($this->rules()));

        return $supplier;
    }

    public function destroy(Supplier $supplier)
    {
        if ($supplier->purchaseOrders()->exists()) {
            return response()->json(['message' => 'This supplier has purchase orders, so it cannot be deleted.'], 422);
        }

        $supplier->delete();

        return response()->noContent();
    }
}
