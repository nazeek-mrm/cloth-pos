<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ProductVariant extends Model
{
    use SoftDeletes;

    /** Stock on hand = sum of the stock ledger. */
    public const STOCK_SQL = '(select coalesce(sum(qty), 0) from stock_movements where stock_movements.variant_id = product_variants.id)';

    protected $fillable = [
        'product_id', 'sku', 'barcode', 'size', 'color', 'image_url',
        'cost_price', 'sell_price', 'reorder_level', 'is_active',
    ];

    protected $casts = [
        'cost_price'    => 'integer',
        'sell_price'    => 'integer',
        'reorder_level' => 'integer',
        'is_active'     => 'boolean',
        'stock'         => 'integer',
    ];

    protected static function booted(): void
    {
        // Auto-generate SKU and a scannable EAN-13 barcode when they are left empty.
        static::created(function (ProductVariant $v) {
            $changed = false;

            if (! $v->sku) {
                $v->sku = sprintf('KC%06d', $v->id);
                $changed = true;
            }
            if (! $v->barcode) {
                $v->barcode = self::ean13('200' . str_pad((string) $v->id, 9, '0', STR_PAD_LEFT));
                $changed = true;
            }
            if ($changed) {
                $v->saveQuietly();
            }
        });
    }

    /** Takes 12 digits and returns the 13-digit EAN-13 with its check digit. */
    public static function ean13(string $twelve): string
    {
        $sum = 0;
        foreach (str_split($twelve) as $i => $digit) {
            $sum += (int) $digit * ($i % 2 === 0 ? 1 : 3);
        }

        return $twelve . ((10 - $sum % 10) % 10);
    }

    public function scopeWithStock(Builder $q): Builder
    {
        return $q->select('product_variants.*')->selectRaw(self::STOCK_SQL . ' as stock');
    }

    public function scopeLowStock(Builder $q): Builder
    {
        return $q->whereRaw(self::STOCK_SQL . ' <= product_variants.reorder_level');
    }

    public function product(): BelongsTo
    {
        return $this->belongsTo(Product::class)->withTrashed();
    }

    public function movements(): HasMany
    {
        return $this->hasMany(StockMovement::class, 'variant_id');
    }
}
