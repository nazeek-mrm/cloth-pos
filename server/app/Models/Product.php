<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Product extends Model
{
    use SoftDeletes;

    protected $fillable = ['name', 'slug', 'category_id', 'brand_id', 'description', 'image_url', 'is_active', 'is_online'];

    protected $casts = ['is_active' => 'boolean', 'is_online' => 'boolean'];

    protected static function booted(): void
    {
        // Stable, readable web address for the website: /products/linen-shirt-12
        static::created(function (Product $p) {
            // older migrations create products before the slug column exists
            if (! $p->slug && \Illuminate\Support\Facades\Schema::hasColumn('products', 'slug')) {
                $p->slug = \Illuminate\Support\Str::slug($p->name) . '-' . $p->id;
                $p->saveQuietly();
            }
        });
    }

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function brand(): BelongsTo
    {
        return $this->belongsTo(Brand::class);
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ProductVariant::class)->orderBy('id');
    }
}
