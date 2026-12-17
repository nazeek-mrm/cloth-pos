<?php

namespace App\Services;

use App\Models\StockMovement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

class StockService
{
    public static function stock(int $variantId): int
    {
        return (int) StockMovement::where('variant_id', $variantId)->sum('qty');
    }

    /** Adds one line to the stock ledger. qty is positive for stock in, negative for stock out. */
    public static function move(
        int $variantId,
        int $qty,
        string $type,
        ?Model $ref = null,
        ?string $note = null,
        ?int $unitCost = null,
        ?int $userId = null,
        ?Carbon $at = null
    ): StockMovement {
        $data = [
            'variant_id' => $variantId,
            'type'       => $type,
            'qty'        => $qty,
            'unit_cost'  => $unitCost,
            'ref_type'   => $ref ? class_basename($ref) : null,
            'ref_id'     => $ref?->getKey(),
            'note'       => $note,
            'user_id'    => $userId ?? auth()->id(),
        ];

        if ($at) {
            $data['created_at'] = $at;
            $data['updated_at'] = $at;
        }

        return StockMovement::create($data);
    }
}
