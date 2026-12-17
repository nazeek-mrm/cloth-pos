import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { formatLKR } from '../lib/money';
import type { ProductDetail as ProductDetailType, ShopVariant } from '../lib/types';
import { useBag } from '../store/cart';

export default function ProductDetail() {
  const { slug } = useParams<{ slug: string }>();
  const { addItem } = useBag();

  const product = useQuery({
    queryKey: ['shop-product', slug],
    queryFn: async () => (await api.get<ProductDetailType>(`/shop/products/${slug}`)).data,
    enabled: Boolean(slug),
  });

  const p = product.data;
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!p || p.variants.length === 0) return;
    const firstInStock = p.variants.find((v) => v.available > 0) ?? p.variants[0];
    setSelectedId(firstInStock.id);
    setQty(1);
  }, [p]);

  if (product.isLoading) {
    return <div className="py-16 text-center text-sm text-mauve">Loading garment details...</div>;
  }

  if (!p) {
    return (
      <div className="card p-12 text-center">
        <h1 className="font-serif text-2xl font-semibold text-wine">Garment not found</h1>
        <p className="mt-2 text-sm text-mauve">This piece may have been removed from the online wardrobe.</p>
        <Link to="/shop" className="mt-5 inline-flex rounded-xl bg-wine px-5 py-2.5 text-sm font-semibold text-cream">
          Return to Collection
        </Link>
      </div>
    );
  }

  const activeVariant: ShopVariant | undefined =
    p.variants.find((v) => v.id === selectedId) ?? p.variants[0];
  const displayImage = activeVariant?.image_url || p.image_url;
  const available = activeVariant?.available ?? 0;

  return (
    <div className="page-enter">
      <nav className="mb-6 text-xs text-mauve">
        <Link to="/" className="hover:text-wine">Atelier</Link>
        {' / '}
        <Link to="/shop" className="hover:text-wine">Collection</Link>
        {p.category && (
          <>
            {' / '}
            <Link to={`/shop?category=${p.category.id}`} className="hover:text-wine">
              {p.category.name}
            </Link>
          </>
        )}
        {' / '}
        <span className="font-medium text-wine">{p.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Image Frame */}
        <div className="card overflow-hidden bg-cream">
          <div className="aspect-[4/5] w-full">
            {displayImage ? (
              <img src={displayImage} alt={p.name} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center font-serif text-2xl text-mauve/60">
                Ken&rsquo;s Collection
              </div>
            )}
          </div>
        </div>

        {/* Details & Variant Picker */}
        <div className="flex flex-col justify-center">
          <div className="eyebrow">
            {p.brand ? `${p.brand} · ` : ''}
            {p.category?.name ?? 'Signature Piece'}
          </div>
          <h1 className="mt-1.5 font-serif text-3xl font-semibold text-wine sm:text-4xl">{p.name}</h1>

          <div className="num mt-3 font-serif text-2xl font-semibold text-wine">
            {activeVariant ? formatLKR(activeVariant.price) : formatLKR(p.price_from)}
          </div>

          <div className="rule my-5"><span /></div>

          {p.description && (
            <p className="text-sm leading-relaxed text-ink/85">{p.description}</p>
          )}

          {/* Variant Selector */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-mauve">
                Select Size / Colour
              </span>
              {activeVariant?.sku && (
                <span className="font-mono text-xs text-mauve">SKU: {activeVariant.sku}</span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              {p.variants.map((v) => {
                const label = [v.size, v.color].filter(Boolean).join(' / ') || 'Standard';
                const isSelected = v.id === activeVariant?.id;
                const soldOut = v.available <= 0;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(v.id);
                      setQty(1);
                    }}
                    className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                      isSelected
                        ? 'border-wine bg-wine text-cream shadow-md'
                        : soldOut
                        ? 'border-rose/50 bg-paper/70 text-mauve line-through'
                        : 'border-rose bg-white text-wine hover:border-wine'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Shared Stock Indicator */}
          <div className="mt-5 flex items-center gap-2 text-sm">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                available > 3 ? 'bg-emerald-600' : available > 0 ? 'bg-gold' : 'bg-rose'
              }`}
            />
            {available > 5 ? (
              <span className="font-medium text-emerald-800">
                In stock ({available} available in our showroom)
              </span>
            ) : available > 0 ? (
              <span className="font-semibold text-[#7a5a2b]">
                Only {available} left in stock — order soon
              </span>
            ) : (
              <span className="font-semibold text-mauve">Currently out of stock in this option</span>
            )}
          </div>

          {/* Quantity + Add to Bag */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-xl border border-rose bg-white">
              <button
                type="button"
                disabled={available <= 0 || qty <= 1}
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3.5 py-2.5 text-sm font-bold text-wine disabled:opacity-40"
              >
                −
              </button>
              <span className="num px-4 text-sm font-semibold text-wine">{qty}</span>
              <button
                type="button"
                disabled={available <= 0 || qty >= available}
                onClick={() => setQty((q) => Math.min(available, q + 1))}
                className="px-3.5 py-2.5 text-sm font-bold text-wine disabled:opacity-40"
              >
                +
              </button>
            </div>

            <button
              type="button"
              disabled={!activeVariant || available <= 0}
              onClick={() => {
                if (!activeVariant) return;
                addItem(
                  {
                    variantId: activeVariant.id,
                    slug: p.slug,
                    name: p.name,
                    size: activeVariant.size,
                    color: activeVariant.color,
                    price: activeVariant.price,
                    maxAvailable: activeVariant.available,
                    imageUrl: displayImage,
                  },
                  qty
                );
              }}
              className="flex-1 rounded-xl bg-wine px-6 py-3 text-sm font-semibold text-cream shadow-md shadow-wine/25 transition hover:bg-[#144735] disabled:opacity-50"
            >
              {available > 0 ? 'Add to Shopping Bag' : 'Sold Out'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
