import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { formatLKR } from '../lib/money';
import type { Named, Paginated, Product } from '../lib/types';
import { btnPrimary, inputCls } from '../lib/ui';
import { Icon } from '../components/Icon';
import { Badge, EmptyState, PageHeader, Pager } from '../components/ui';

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
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        subtitle={result ? `${result.total} garments in catalogue` : 'Loading...'}
        action={
          <Link to="/products/new" className={btnPrimary}>
            <Icon name="plus" className="h-4 w-4" /> Add product
          </Link>
        }
      />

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
          <div className="card">
            <EmptyState icon="box" title="No products found" text="Try another search or add a new garment." />
          </div>
        )}

        {result?.data.map((p) => (
          <Link
            key={p.id}
            to={`/products/${p.id}`}
            className="flex flex-col gap-2 card p-4 transition hover:-translate-y-px hover:border-wine/60 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <div className="truncate font-serif text-lg font-semibold text-wine">{p.name}</div>
              <div className="text-sm text-mauve">
                {p.category?.name}
                {p.brand ? ` · ${p.brand.name}` : ''} · {p.variants.length} variant{p.variants.length === 1 ? '' : 's'}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 sm:text-right">
              <div className="num font-serif text-base font-semibold text-wine">{priceRange(p)}</div>
              {p.is_online !== false && <Badge tone="warn">Website</Badge>}
              <Badge tone={p.is_active ? 'ok' : 'muted'}>{p.is_active ? 'Active' : 'Hidden'}</Badge>
            </div>
          </Link>
        ))}
      </div>

      <Pager page={page} last={result?.last_page ?? 1} onPage={setPage} />
    </div>
  );
}
