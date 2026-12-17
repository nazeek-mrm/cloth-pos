import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import type { Paginated, ProductCard, ShopCategory } from '../lib/types';
import { ProductCardView } from '../components/ProductCardView';

export default function Collection() {
  const [params, setParams] = useSearchParams();
  const initialCat = params.get('category') ?? '';

  const [category, setCategory] = useState(initialCat);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<'newest' | 'price_asc' | 'price_desc' | 'name'>('newest');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setCategory(params.get('category') ?? '');
    setPage(1);
  }, [params]);

  useEffect(() => {
    const id = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(id);
  }, [search]);

  const categories = useQuery({
    queryKey: ['shop-categories'],
    queryFn: async () => (await api.get<ShopCategory[]>('/shop/categories')).data,
  });

  const products = useQuery({
    queryKey: ['shop-products', category, q, sort, page],
    queryFn: async () =>
      (
        await api.get<Paginated<ProductCard>>('/shop/products', {
          params: {
            category_id: category || undefined,
            search: q || undefined,
            sort,
            page,
          },
        })
      ).data,
    placeholderData: keepPreviousData,
  });

  const chooseCategory = (id: string) => {
    setCategory(id);
    setPage(1);
    if (id) setParams({ category: id });
    else setParams({});
  };

  return (
    <div className="page-enter">
      <div className="text-center">
        <div className="eyebrow">Ken&rsquo;s Collection</div>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-wine sm:text-4xl">The Wardrobe</h1>
        <p className="mt-1 text-sm text-mauve">
          {products.data ? `${products.data.total} pieces available online` : 'Loading collection...'}
        </p>
        <div className="rule mx-auto mt-4 max-w-sm"><span /></div>
      </div>

      {/* Category Pills */}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => chooseCategory('')}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
            category === ''
              ? 'bg-wine text-cream shadow-sm'
              : 'border border-rose bg-white text-wine hover:bg-cream'
          }`}
        >
          All Pieces
        </button>
        {categories.data?.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => chooseCategory(String(c.id))}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
              category === String(c.id)
                ? 'bg-wine text-cream shadow-sm'
                : 'border border-rose bg-white text-wine hover:bg-cream'
            }`}
          >
            {c.name} ({c.products_count})
          </button>
        ))}
      </div>

      {/* Search & Sort Bar */}
      <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_220px]">
        <input
          className="w-full rounded-xl border border-rose/80 bg-white px-4 py-2.5 text-sm outline-none focus:border-wine focus:ring-4 focus:ring-mauve/20"
          placeholder="Search garments by name or fabric..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="w-full rounded-xl border border-rose/80 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-wine"
          value={sort}
          onChange={(e) => {
            setSort(e.target.value as typeof sort);
            setPage(1);
          }}
        >
          <option value="newest">Sort: Newest arrivals</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name">Name: A to Z</option>
        </select>
      </div>

      {/* Product Grid */}
      {products.data && products.data.data.length === 0 ? (
        <div className="card mt-8 p-12 text-center">
          <p className="font-serif text-xl font-semibold text-wine">No matching garments</p>
          <p className="mt-1 text-sm text-mauve">Try clearing your search or choosing another category.</p>
        </div>
      ) : (
        <div className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {(products.data?.data ?? []).map((p) => (
            <ProductCardView key={p.id} p={p} />
          ))}
        </div>
      )}

      {/* Pagination */}
      {products.data && products.data.last_page > 1 && (
        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-xl border border-rose bg-white px-4 py-2 text-sm font-semibold text-wine disabled:opacity-45"
          >
            Previous
          </button>
          <span className="text-sm text-mauve">
            Page <b className="num text-wine">{page}</b> of <span className="num">{products.data.last_page}</span>
          </span>
          <button
            type="button"
            disabled={page >= products.data.last_page}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-xl border border-rose bg-white px-4 py-2 text-sm font-semibold text-wine disabled:opacity-45"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
