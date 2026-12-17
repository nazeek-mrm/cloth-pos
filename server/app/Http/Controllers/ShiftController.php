<?php

namespace App\Http\Controllers;

use App\Models\Shift;
use App\Services\ShiftService;
use App\Support\Audit;
use Illuminate\Http\Request;

class ShiftController extends Controller
{
    private function mine(Request $request): ?Shift
    {
        return Shift::where('user_id', $request->user()->id)->where('status', 'open')->first();
    }

    public function current(Request $request)
    {
        $shift = $this->mine($request);

        return $shift
            ? ['shift' => $shift, 'summary' => ShiftService::summary($shift)]
            : ['shift' => null, 'summary' => null];
    }

    public function open(Request $request)
    {
        $data = $request->validate(['opening_cash' => 'required|integer|min:0']);

        abort_if($this->mine($request), 422, 'You already have an open shift.');

        $shift = Shift::create([
            'user_id'      => $request->user()->id,
            'status'       => 'open',
            'opened_at'    => now(),
            'opening_cash' => $data['opening_cash'],
        ]);

        return response()->json(['shift' => $shift, 'summary' => ShiftService::summary($shift)], 201);
    }

    public function close(Request $request)
    {
        $data = $request->validate([
            'closing_cash' => 'required|integer|min:0',
            'notes'        => 'nullable|string|max:500',
        ]);

        $shift = $this->mine($request);
        abort_if(! $shift, 422, 'You do not have an open shift.');

        $summary = ShiftService::summary($shift);

        $shift->update([
            'status'        => 'closed',
            'closed_at'     => now(),
            'closing_cash'  => $data['closing_cash'],
            'expected_cash' => $summary['expected_cash'],
            'difference'    => $data['closing_cash'] - $summary['expected_cash'],
            'notes'         => $data['notes'] ?? null,
        ]);

        Audit::log(
            'shift_closed',
            'Closed shift #' . $shift->id . '. Expected LKR ' . number_format($summary['expected_cash'] / 100, 2)
                . ', counted LKR ' . number_format($data['closing_cash'] / 100, 2),
            $shift
        );

        return ['shift' => $shift->fresh(), 'summary' => $summary];
    }

    /** Shift history for managers. */
    public function index()
    {
        return Shift::with('user:id,name')->latest('id')->paginate(15);
    }
}
