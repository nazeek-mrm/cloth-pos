import { Link } from 'react-router-dom';
import { formatLKR } from '../lib/money';
import type { ProductCard } from '../lib/types';

export function ProductCardView({ p }: { p: ProductCard }) {
  const priceLabel =
    p.price_from === p.price_to
      ? formatLKR(p.price_from)
      : `${formatLKR(p.price_from)} – ${formatLKR(p.price_to)}`;

  return (
    <Link
      to={`/products/${p.slug}`}
      className="group card flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-wine/50 hover:shadow-xl"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-cream">
        {p.image_url ? (
          <img
            src={p.image_url}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center font-serif text-xl text-mauve/60">
            Ken&rsquo;s Collection
          </div>
        )}

        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {!p.in_stock ? (
            <span className="rounded-full bg-wine px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-cream shadow">
              Sold out
            </span>
          ) : (
            <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-wine backdrop-blur">
              In stock
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-gold">
            {p.category?.name ?? p.brand ?? 'Atelier'}
          </div>
          <h3 className="mt-1 font-serif text-lg font-semibold leading-snug text-wine group-hover:text-[#144735]">
            {p.name}
          </h3>
          {p.colors.length > 0 && (
            <p className="mt-1 truncate text-xs text-mauve">{p.colors.join(' · ')}</p>
          )}
        </div>

        <div className="mt-3 flex items-baseline justify-between border-t border-rose/40 pt-3">
          <span className="num font-serif text-base font-semibold text-wine">{priceLabel}</span>
          {p.sizes.length > 0 && (
            <span className="text-[11px] font-medium text-mauve">{p.sizes.slice(0, 4).join(' / ')}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
