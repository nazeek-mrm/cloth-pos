import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Paginated, ProductCard, ShopCategory } from '../lib/types';
import { ProductCardView } from '../components/ProductCardView';

export default function Home() {
  const categories = useQuery({
    queryKey: ['shop-categories'],
    queryFn: async () => (await api.get<ShopCategory[]>('/shop/categories')).data,
  });

  const latest = useQuery({
    queryKey: ['shop-latest'],
    queryFn: async () =>
      (await api.get<Paginated<ProductCard>>('/shop/products', { params: { sort: 'newest' } })).data,
  });

  return (
    <div className="page-enter space-y-14">
      {/* Modern-Classical Hero */}
      <section className="relative overflow-hidden rounded-3xl border border-gold/40 bg-gradient-to-br from-[#2B1540] via-wine to-[#1E0E2F] px-6 py-14 text-center text-cream shadow-2xl sm:px-14 sm:py-20">
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-mauve/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-gold/20 blur-3xl" />

        <div className="relative mx-auto max-w-2xl">
          <div className="text-xs font-semibold uppercase tracking-[0.28em] text-gold">
            Colombo Atelier &amp; Ready-to-Wear
          </div>
          <h1 className="mt-4 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
            Classical Tailoring, <span className="italic text-rose">Modern Ease.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-rose/90 sm:text-base">
            Crafted shirts, chinos, footwear, and leather goods — connected live to our showroom stock so every size you see online is genuinely ready for you.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              to="/shop"
              className="rounded-xl bg-gold px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-black/25 transition hover:brightness-110"
            >
              Explore the Collection
            </Link>
            <Link
              to="/track"
              className="rounded-xl border border-rose/50 bg-white/10 px-6 py-3 text-sm font-semibold text-cream backdrop-blur transition hover:bg-white/20"
            >
              Track an Order
            </Link>
          </div>
        </div>
      </section>

      {/* Boutique Pillars */}
      <section className="grid gap-4 sm:grid-cols-3">
        {[
          {
            eyebrow: 'Live Inventory',
            title: 'Real Showroom Stock',
            text: 'Directly linked to our in-store POS ledger — placing an order reserves your exact size immediately.',
          },
          {
            eyebrow: 'Flexible Settlement',
            title: 'Cash on Delivery or Bank',
            text: 'Pay comfortably at your doorstep in LKR or settle via direct bank transfer.',
          },
          {
            eyebrow: 'Sri Lanka Wide',
            title: 'Carefully Dispatched',
            text: 'Every garment is inspected, packed at our counter, and tracked from confirmation to delivery.',
          },
        ].map((p) => (
          <div key={p.title} className="card p-6">
            <div className="eyebrow">{p.eyebrow}</div>
            <h2 className="mt-1.5 font-serif text-xl font-semibold text-wine">{p.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-mauve">{p.text}</p>
          </div>
        ))}
      </section>

      {/* Categories */}
      {(categories.data?.length ?? 0) > 0 && (
        <section>
          <div className="text-center">
            <div className="eyebrow">Curated Departments</div>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-wine">Shop by Category</h2>
            <div className="rule mx-auto mt-3 max-w-xs"><span /></div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {categories.data?.map((c) => (
              <Link
                key={c.id}
                to={`/shop?category=${c.id}`}
                className="card flex items-center gap-2.5 px-5 py-3 text-sm font-semibold text-wine transition hover:-translate-y-0.5 hover:border-wine"
              >
                <span className="font-serif text-base">{c.name}</span>
                <span className="num rounded-full bg-paper px-2 py-0.5 text-xs text-mauve">
                  {c.products_count}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* New Arrivals */}
      <section>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="eyebrow">Fresh from the Rack</div>
            <h2 className="mt-1 font-serif text-3xl font-semibold text-wine">New Arrivals</h2>
          </div>
          <Link
            to="/shop"
            className="text-sm font-semibold text-wine underline decoration-gold decoration-2 underline-offset-4"
          >
            View all garments →
          </Link>
        </div>
        <div className="rule mt-4"><span /></div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(latest.data?.data ?? []).slice(0, 8).map((p) => (
            <ProductCardView key={p.id} p={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
