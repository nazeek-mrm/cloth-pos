import { Link, NavLink, Outlet } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { formatLKR } from '../lib/money';
import type { ShopInfo } from '../lib/types';
import { useBag } from '../store/cart';
import { BagDrawer } from './BagDrawer';

export function useShopInfo() {
  return useQuery({
    queryKey: ['shop-info'],
    queryFn: async () => (await api.get<ShopInfo>('/shop/info')).data,
    staleTime: 5 * 60 * 1000,
  });
}

export function StoreLayout() {
  const { data: shop } = useShopInfo();
  const { items, openDrawer } = useBag();
  const count = items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="flex min-h-screen flex-col">
      {/* Classical boutique announcement strip */}
      <div className="bg-wine px-4 py-2 text-center text-[11px] font-medium tracking-[0.14em] text-cream uppercase">
        Complimentary Islandwide Delivery on Orders Over{' '}
        <span className="num text-gold">{formatLKR(shop?.free_shipping_over ?? 1500000)}</span>
        {' · '}Cash on Delivery &amp; Bank Transfer
      </div>

      {/* Sticky glass navigation header */}
      <header className="sticky top-0 z-40 border-b border-gold/30 bg-white/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
          <Link to="/" className="flex items-center gap-3">
            <svg viewBox="0 0 48 48" className="h-10 w-10" aria-hidden="true">
              <circle cx="24" cy="24" r="23" fill="#FAF6F0" stroke="#B08D57" strokeWidth="1.6" />
              <g fill="none" stroke="#3B1E54" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                <path d="M24 14a3.5 3.5 0 1 1 3.5 3.5c-2 .6-3.5 1.6-3.5 3.5v2" />
                <path d="M24 23 9 33h30z" />
              </g>
            </svg>
            <div className="leading-tight">
              <div className="font-serif text-xl font-semibold text-wine">
                {shop?.name ?? "Ken's Collection"}
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.24em] text-gold">
                {shop?.address || 'Colombo · Sri Lanka'}
              </div>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 rounded-2xl border border-rose/60 bg-cream/80 p-1 sm:flex">
            {[
              { to: '/', label: 'Atelier' },
              { to: '/shop', label: 'Collection' },
              { to: '/track', label: 'Track Order' },
            ].map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-2 text-sm font-medium transition ${
                    isActive ? 'bg-wine text-cream shadow-sm' : 'text-wine/85 hover:bg-rose/35 hover:text-wine'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            onClick={openDrawer}
            className="inline-flex items-center gap-2 rounded-xl border border-rose bg-white px-3.5 py-2 text-sm font-semibold text-wine shadow-xs transition hover:border-wine hover:bg-cream"
          >
            <span>Bag</span>
            <span className="num flex h-5 min-w-5 items-center justify-center rounded-full bg-wine px-1.5 text-[11px] font-semibold text-cream">
              {count}
            </span>
          </button>
        </div>

        {/* Compact mobile nav bar */}
        <div className="flex justify-center gap-6 border-t border-rose/40 bg-cream/70 py-2 text-xs font-semibold text-wine sm:hidden">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'text-gold underline' : '')}>
            Atelier
          </NavLink>
          <NavLink to="/shop" className={({ isActive }) => (isActive ? 'text-gold underline' : '')}>
            Collection
          </NavLink>
          <NavLink to="/track" className={({ isActive }) => (isActive ? 'text-gold underline' : '')}>
            Track Order
          </NavLink>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="mt-12 border-t border-gold/30 bg-wine text-cream">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
          <div>
            <div className="font-serif text-xl font-semibold">{shop?.name ?? "Ken's Collection"}</div>
            <p className="mt-2 text-xs leading-relaxed text-rose/85">
              Timeless tailoring and modern everyday essentials, synchronised live with our Colombo showroom inventory.
            </p>
          </div>
          <div className="text-xs space-y-2">
            <div className="font-semibold uppercase tracking-[0.2em] text-gold">Explore</div>
            <div><Link to="/shop" className="text-rose/90 hover:text-white">Full Collection</Link></div>
            <div><Link to="/track" className="text-rose/90 hover:text-white">Track Your Order</Link></div>
            <div><Link to="/checkout" className="text-rose/90 hover:text-white">Checkout</Link></div>
          </div>
          <div className="text-xs space-y-2">
            <div className="font-semibold uppercase tracking-[0.2em] text-gold">Showroom &amp; Care</div>
            <p className="text-rose/90">{shop?.address || 'Colombo, Sri Lanka'}</p>
            {shop?.phone && <p className="text-rose/90">{shop.phone}</p>}
            <p className="text-rose/75">{shop?.receipt_footer || 'Thank you for shopping with us!'}</p>
          </div>
        </div>
        <div className="border-t border-mauve/30 py-4 text-center text-[11px] uppercase tracking-[0.25em] text-rose/70">
          &copy; {new Date().getFullYear()} {shop?.name ?? "Ken's Collection"} · Live Unified Stock
        </div>
      </footer>

      <BagDrawer shop={shop} />
    </div>
  );
}
