<?php

namespace App\Services;

use App\Models\Order;
use App\Models\StockMovement;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class StockService
{
    public static function stock(int $variantId): int
    {
        return (int) StockMovement::where('variant_id', $variantId)->sum('qty');
    }

    /** Units promised to website orders that are not finished yet. */
    public static function reserved(int $variantId): int
    {
        return (int) DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->where('order_items.variant_id', $variantId)
            ->whereIn('orders.status', Order::RESERVING)
            ->sum('order_items.qty');
    }

    /** What can still be sold, at the counter or online: on hand minus reserved. */
    public static function available(int $variantId): int
    {
        return max(0, self::stock($variantId) - self::reserved($variantId));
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
