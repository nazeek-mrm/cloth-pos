import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { formatLKR } from '../lib/money';
import type { Named, Paginated, Product } from '../lib/types';
import { btnOutline, btnPrimary, inputCls } from '../lib/ui';
import { Icon } from '../components/Icon';

function priceRange(p: Product) {
  if (p.variants.length === 0) return '-';
  const prices = p.variants.map((v) => v.sell_price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max ? formatLKR(min) : `${formatLKR(min)} - ${formatLKR(max)}`;
}

export default function Products() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [category, setCategory] = useState('');
  const [page, setPage] = useState(1);

  // wait a moment after typing before searching
  useEffect(() => {
    const t = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<Named[]>('/categories')).data,
  });

  const list = useQuery({
    queryKey: ['products', q, category, page],
    queryFn: async () =>
      (
        await api.get<Paginated<Product>>('/products', {
          params: { search: q || undefined, category_id: category || undefined, page },
        })
      ).data,
    placeholderData: keepPreviousData,
  });

  const result = list.data;

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-wine sm:text-3xl">Products</h1>
          <p className="mt-1 text-mauve">{result ? `${result.total} products` : 'Loading...'}</p>
        </div>
        <Link to="/products/new" className={btnPrimary}>
          <Icon name="plus" className="h-4 w-4" /> Add product
        </Link>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_220px]">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mauve">
            <Icon name="search" className="h-4 w-4" />
          </span>
          <input
            className={`${inputCls} pl-9`}
            placeholder="Search by name, SKU or barcode"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className={inputCls}
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All categories</option>
          {categories.data?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-5 space-y-3">
        {result?.data.length === 0 && (
          <div className="rounded-xl border border-dashed border-rose bg-white p-8 text-center text-mauve">
            No products found.
          </div>
        )}

        {result?.data.map((p) => (
          <Link
            key={p.id}
            to={`/products/${p.id}`}
            className="flex flex-col gap-2 rounded-xl border border-rose/60 bg-white p-4 shadow-sm transition hover:border-wine sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="truncate font-serif text-lg font-semibold text-wine">{p.name}</div>
              <div className="text-sm text-mauve">
                {p.category?.name}
                {p.brand ? ` · ${p.brand.name}` : ''} · {p.variants.length} variant{p.variants.length === 1 ? '' : 's'}
              </div>
            </div>
            <div className="flex items-center gap-3 sm:text-right">
              <div className="font-medium text-wine">{priceRange(p)}</div>
              <span
                className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  p.is_active ? 'bg-cream text-wine' : 'bg-neutral-200 text-neutral-600'
                }`}
              >
                {p.is_active ? 'Active' : 'Hidden'}
              </span>
            </div>
          </Link>
        ))}
      </div>

      {result && result.last_page > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
          <button className={btnOutline} disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </button>
          <span className="text-sm text-mauve">
            Page {result.current_page} of {result.last_page}
          </span>
          <button className={btnOutline} disabled={page >= result.last_page} onClick={() => setPage(page + 1)}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}
