import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import type { Named, Product } from '../lib/types';
import { btnOutline, btnPrimary, inputCls, labelCls } from '../lib/ui';
import { Icon } from '../components/Icon';

interface VForm {
  id?: number;
  size: string;
  color: string;
  sku: string;
  barcode: string;
  cost: string; // LKR as typed
  price: string; // LKR as typed
  reorder: string;
}

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', '38'];

const toCents = (v: string) => Math.round((parseFloat(v) || 0) * 100);
const toLKR = (cents: number) => (cents / 100).toFixed(2);
const blank = (): VForm => ({ size: '', color: '', sku: '', barcode: '', cost: '', price: '', reorder: '5' });

export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [brandId, setBrandId] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [active, setActive] = useState(true);
  const [online, setOnline] = useState(true);
  const [variants, setVariants] = useState<VForm[]>([blank()]);
  const [error, setError] = useState('');

  // quick variant generator
  const [genSizes, setGenSizes] = useState<string[]>([]);
  const [genColors, setGenColors] = useState('');
  const [genCost, setGenCost] = useState('');
  const [genPrice, setGenPrice] = useState('');

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: async () => (await api.get<Named[]>('/categories')).data,
  });
  const brands = useQuery({
    queryKey: ['brands'],
    queryFn: async () => (await api.get<Named[]>('/brands')).data,
  });
  const existing = useQuery({
    queryKey: ['product', id],
    queryFn: async () => (await api.get<Product>(`/products/${id}`)).data,
    enabled: isEdit,
  });

  useEffect(() => {
    const p = existing.data;
    if (!p) return;
    setName(p.name);
    setCategoryId(String(p.category_id));
    setBrandId(p.brand_id ? String(p.brand_id) : '');
    setDescription(p.description ?? '');
    setImageUrl(p.image_url ?? '');
    setActive(p.is_active);
      setOnline(p.is_online ?? true);
    setVariants(
      p.variants.map((v) => ({
        id: v.id,
        size: v.size ?? '',
        color: v.color ?? '',
        sku: v.sku ?? '',
        barcode: v.barcode ?? '',
        cost: toLKR(v.cost_price),
        price: toLKR(v.sell_price),
        reorder: String(v.reorder_level),
      }))
    );
  }, [existing.data]);

  const save = useMutation({
    mutationFn: () => {
      const payload = {
        name: name.trim(),
        category_id: Number(categoryId),
        brand_id: brandId ? Number(brandId) : null,
        description: description.trim() || null,
        image_url: imageUrl.trim() || null,
        is_active: active,
      is_online: online,
        variants: variants.map((v) => ({
          id: v.id,
          size: v.size.trim() || null,
          color: v.color.trim() || null,
          sku: v.sku.trim() || null,
          barcode: v.barcode.trim() || null,
          cost_price: toCents(v.cost),
          sell_price: toCents(v.price),
          reorder_level: parseInt(v.reorder) || 0,
        })),
      };
      return isEdit ? api.put(`/products/${id}`, payload) : api.post('/products', payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['product', id] });
      qc.invalidateQueries({ queryKey: ['categories'] });
      qc.invalidateQueries({ queryKey: ['brands'] });
      navigate('/products');
    },
    onError: (e) => setError(errMsg(e)),
  });

  const remove = useMutation({
    mutationFn: () => api.delete(`/products/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      navigate('/products');
    },
    onError: (e) => setError(errMsg(e)),
  });

  const setVariant = (i: number, patch: Partial<VForm>) =>
    setVariants((list) => list.map((v, idx) => (idx === i ? { ...v, ...patch } : v)));

  const removeVariant = (i: number) => setVariants((list) => list.filter((_, idx) => idx !== i));

  const toggleSize = (s: string) =>
    setGenSizes((list) => (list.includes(s) ? list.filter((x) => x !== s) : [...list, s]));

  const generate = () => {
    const colors = genColors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    const sizes = genSizes.length ? genSizes : [''];
    const cols = colors.length ? colors : [''];

    // drop the empty starter row, keep everything else
    const base = variants.filter((v) => v.id || v.size || v.color);
    const seen = new Set(base.map((v) => `${v.size}|${v.color}`));
    const added: VForm[] = [];

    for (const s of sizes) {
      for (const c of cols) {
        const key = `${s}|${c}`;
        if (seen.has(key)) continue;
        seen.add(key);
        added.push({ ...blank(), size: s, color: c, cost: genCost, price: genPrice });
      }
    }
    setVariants([...base, ...added]);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Please enter the product name.');
    if (!categoryId) return setError('Please choose a category.');
    if (variants.length === 0) return setError('Add at least one variant.');
    if (variants.some((v) => toCents(v.price) <= 0)) return setError('Every variant needs a selling price.');
    save.mutate();
  };

  const lowMargin = variants.some((v) => toCents(v.price) > 0 && toCents(v.price) < toCents(v.cost));

  if (isEdit && existing.isLoading) return <p className="text-mauve">Loading...</p>;

  return (
    <form onSubmit={submit} className="max-w-5xl">
      <Link to="/products" className="text-sm text-mauve hover:text-wine">
        &larr; Back to products
      </Link>
      <h1 className="mt-2 font-serif text-2xl font-semibold text-wine sm:text-3xl">
        {isEdit ? 'Edit product' : 'New product'}
      </h1>

      {error && <div className="mt-4 rounded-lg border border-rose bg-cream px-3 py-2 text-sm text-wine">{error}</div>}

      {/* Basic details */}
      <section className="mt-5 card p-5">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="md:col-span-3">
            <label className={labelCls}>Product name</label>
            <input className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Classic Oxford Shirt" />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select className={inputCls} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Select category</option>
              {categories.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Brand (optional)</label>
            <select className={inputCls} value={brandId} onChange={(e) => setBrandId(e.target.value)}>
              <option value="">No brand</option>
              {brands.data?.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-end">
            <label className="flex flex-col gap-1 pb-2 text-sm text-wine">
              <span className="flex items-center gap-2">
                <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="h-4 w-4 accent-[#0E3326]" />
                Active (can be sold)
              </span>
              <span className="flex items-center gap-2">
                <input type="checkbox" checked={online} onChange={(e) => setOnline(e.target.checked)} className="h-4 w-4 accent-[#0E3326]" />
                Show on the website
              </span>
            </label>
          </div>
          <div className="md:col-span-3">
            <label className={labelCls}>Description (optional)</label>
            <textarea className={inputCls} rows={2} value={description} onChange={(e) => setDescription(e.target.value)} />
          </div>
          <div className="md:col-span-3">
            <label className={labelCls}>Product image URL (optional)</label>
            <div className="flex items-center gap-3">
              <input
                className={inputCls}
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="/images/products/oxford-shirt.jpg or https://..."
              />
              {imageUrl.trim() && (
                <img
                  src={imageUrl.trim()}
                  alt="Preview"
                  className="h-11 w-11 shrink-0 rounded-lg border border-rose object-cover"
                />
              )}
            </div>
          </div>
        </div>
        {categories.data?.length === 0 && (
          <p className="mt-3 text-sm text-mauve">
            No categories yet. <Link to="/catalog" className="underline">Create one first.</Link>
          </p>
        )}
      </section>

      {/* Generator */}
      <section className="mt-5 card p-5">
        <h2 className="font-serif text-xl font-semibold text-wine">Quick variant generator</h2>
        <p className="text-sm text-mauve">Pick sizes and type colors. One variant is created for every combination.</p>

        <div className="mt-3 flex flex-wrap gap-2">
          {SIZES.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => toggleSize(s)}
              className={`min-w-11 rounded-lg border px-3 py-1.5 text-sm transition ${
                genSizes.includes(s) ? 'border-wine bg-wine text-cream' : 'border-rose text-wine hover:bg-cream'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <label className={labelCls}>Colors (comma separated)</label>
            <input className={inputCls} value={genColors} onChange={(e) => setGenColors(e.target.value)} placeholder="Black, White, Navy" />
          </div>
          <div>
            <label className={labelCls}>Cost (LKR)</label>
            <input className={inputCls} inputMode="decimal" value={genCost} onChange={(e) => setGenCost(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Price (LKR)</label>
            <input className={inputCls} inputMode="decimal" value={genPrice} onChange={(e) => setGenPrice(e.target.value)} />
          </div>
        </div>
        <button type="button" onClick={generate} className={`${btnOutline} mt-4`}>
          <Icon name="plus" className="h-4 w-4" /> Generate variants
        </button>
      </section>

      {/* Variants */}
      <section className="mt-5 card p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-wine">Variants ({variants.length})</h2>
          <button type="button" onClick={() => setVariants([...variants, blank()])} className={btnOutline}>
            <Icon name="plus" className="h-4 w-4" /> Add row
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {variants.map((v, i) => (
            <div key={v.id ?? `new-${i}`} className="rounded-lg border border-rose/50 bg-paper p-3">
              <div className="grid grid-cols-2 gap-3 md:grid-cols-6">
                <div>
                  <label className={labelCls}>Size</label>
                  <input className={inputCls} value={v.size} onChange={(e) => setVariant(i, { size: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Color</label>
                  <input className={inputCls} value={v.color} onChange={(e) => setVariant(i, { color: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Cost (LKR)</label>
                  <input className={inputCls} inputMode="decimal" value={v.cost} onChange={(e) => setVariant(i, { cost: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Price (LKR)</label>
                  <input className={inputCls} inputMode="decimal" value={v.price} onChange={(e) => setVariant(i, { price: e.target.value })} />
                </div>
                <div>
                  <label className={labelCls}>Low-stock alert</label>
                  <input className={inputCls} inputMode="numeric" value={v.reorder} onChange={(e) => setVariant(i, { reorder: e.target.value })} />
                </div>
                <div className="flex items-end justify-end">
                  <button
                    type="button"
                    onClick={() => removeVariant(i)}
                    className="rounded-lg p-2 text-mauve hover:bg-cream"
                    aria-label="Remove variant"
                  >
                    <Icon name="trash" className="h-5 w-5" />
                  </button>
                </div>
                <div className="col-span-2 md:col-span-3">
                  <label className={labelCls}>SKU</label>
                  <input className={inputCls} value={v.sku} onChange={(e) => setVariant(i, { sku: e.target.value })} placeholder="Auto" />
                </div>
                <div className="col-span-2 md:col-span-3">
                  <label className={labelCls}>Barcode</label>
                  <input className={inputCls} value={v.barcode} onChange={(e) => setVariant(i, { barcode: e.target.value })} placeholder="Auto (EAN-13)" />
                </div>
              </div>
            </div>
          ))}
        </div>

        {lowMargin && (
          <p className="mt-3 text-sm text-wine">Warning: one or more variants sell below their cost price.</p>
        )}
        <p className="mt-3 text-xs text-mauve">
          Leave SKU and barcode empty and they are generated automatically. A scanner can read the generated barcode.
        </p>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <button className={btnPrimary} disabled={save.isPending}>
          {save.isPending ? 'Saving...' : isEdit ? 'Save changes' : 'Create product'}
        </button>
        <Link to="/products" className={btnOutline}>
          Cancel
        </Link>
        {isEdit && (
          <button
            type="button"
            className="ml-auto rounded-lg px-4 py-2.5 text-sm font-medium text-wine hover:bg-cream"
            onClick={() => {
              if (window.confirm('Delete this product and all its variants?')) remove.mutate();
            }}
          >
            Delete product
          </button>
        )}
      </div>
    </form>
  );
}
