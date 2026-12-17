import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { centsToLKR, fmtDate, fmtDateTime, lkrToCents, variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import type { Paginated, PosVariant } from '../lib/types';
import { btnOutline, btnPrimary, inputCls, labelCls } from '../lib/ui';
import { Icon } from '../components/Icon';
import { Badge, ErrorBox, Modal, PageHeader, Pager, Tabs, td, th } from '../components/ui';

interface Supplier { id: number; name: string; phone: string | null; email: string | null; address: string | null; purchase_orders_count?: number }
interface PORow { id: number; po_number: string; status: 'ordered' | 'received' | 'cancelled'; total_cost: number; created_at: string; items_count: number; supplier?: { name: string } }
interface POItem { id: number; qty: number; unit_cost: number; variant?: { size: string | null; color: string | null; sku: string; product?: { name: string } } }
interface PODetail extends PORow { notes: string | null; received_at: string | null; user?: { name: string }; items: POItem[] }

const statusTone = { ordered: 'warn', received: 'ok', cancelled: 'muted' } as const;

/* ---------- suppliers ---------- */
function SupplierForm({ supplier, onClose }: { supplier: Supplier | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ name: supplier?.name ?? '', phone: supplier?.phone ?? '', email: supplier?.email ?? '', address: supplier?.address ?? '' });
  const [error, setError] = useState('');
  const save = useMutation({
    mutationFn: () => {
      const body = { name: f.name, phone: f.phone || null, email: f.email || null, address: f.address || null };
      return supplier ? api.put(`/suppliers/${supplier.id}`, body) : api.post('/suppliers', body);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] });
      onClose();
    },
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <Modal title={supplier ? 'Edit supplier' : 'New supplier'} onClose={onClose}>
      <ErrorBox message={error} />
      <div className="space-y-3">
        {(['name', 'phone', 'email', 'address'] as const).map((k) => (
          <div key={k}>
            <label className={labelCls}>{k}</label>
            <input className={inputCls} value={f[k]} onChange={(e) => setF({ ...f, [k]: e.target.value })} />
          </div>
        ))}
      </div>
      <button className={`${btnPrimary} mt-4 w-full`} disabled={!f.name.trim() || save.isPending} onClick={() => { setError(''); save.mutate(); }}>
        Save supplier
      </button>
    </Modal>
  );
}

function Suppliers() {
  const qc = useQueryClient();
  const [edit, setEdit] = useState<Supplier | null | 'new'>(null);
  const [error, setError] = useState('');
  const list = useQuery({ queryKey: ['suppliers'], queryFn: async () => (await api.get<Supplier[]>('/suppliers')).data });
  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/suppliers/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['suppliers'] }),
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <div className="mt-5">
      <div className="mb-3 flex justify-end">
        <button className={btnPrimary} onClick={() => setEdit('new')}><Icon name="plus" className="h-4 w-4" /> Add supplier</button>
      </div>
      <ErrorBox message={error} />
      <div className="grid gap-3 md:grid-cols-2">
        {list.data?.length === 0 && <p className="text-mauve">No suppliers yet.</p>}
        {list.data?.map((s) => (
          <div key={s.id} className="flex items-start justify-between gap-3 rounded-xl border border-rose/60 bg-white p-4 shadow-sm">
            <div className="min-w-0">
              <div className="font-serif text-lg font-semibold text-wine">{s.name}</div>
              <div className="text-sm text-mauve">{[s.phone, s.email].filter(Boolean).join(' · ') || 'No contact details'}</div>
              {s.address && <div className="text-sm text-mauve">{s.address}</div>}
              <div className="mt-1 text-xs text-mauve">{s.purchase_orders_count ?? 0} purchase orders</div>
            </div>
            <div className="flex shrink-0 gap-1">
              <button className="rounded-lg p-2 text-mauve hover:bg-cream" onClick={() => setEdit(s)} aria-label="Edit"><Icon name="edit" className="h-4 w-4" /></button>
              <button className="rounded-lg p-2 text-mauve hover:bg-cream" onClick={() => window.confirm(`Delete ${s.name}?`) && remove.mutate(s.id)} aria-label="Delete"><Icon name="trash" className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
      </div>
      {edit && <SupplierForm supplier={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

/* ---------- purchase orders ---------- */
interface POLine { variantId: number; label: string; qty: string; cost: string }

function NewPO({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [supplierId, setSupplierId] = useState('');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<POLine[]>([]);
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const id = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  const suppliers = useQuery({ queryKey: ['suppliers'], queryFn: async () => (await api.get<Supplier[]>('/suppliers')).data });
  const found = useQuery({
    queryKey: ['po-search', q],
    queryFn: async () => (await api.get<PosVariant[]>('/pos/variants', { params: { search: q } })).data,
    enabled: q.length >= 2,
  });

  const add = (v: PosVariant) => {
    if (lines.some((l) => l.variantId === v.id)) return;
    setLines([...lines, {
      variantId: v.id,
      label: `${v.product_name} ${variantLabel(v.size, v.color)}`.trim(),
      qty: '10',
      cost: v.cost_price != null ? centsToLKR(v.cost_price) : '',
    }]);
    setSearch('');
  };

  const total = lines.reduce((a, l) => a + (parseInt(l.qty) || 0) * lkrToCents(l.cost), 0);

  const save = useMutation({
    mutationFn: () =>
      api.post('/purchase-orders', {
        supplier_id: Number(supplierId),
        notes: notes || null,
        items: lines.map((l) => ({ variant_id: l.variantId, qty: parseInt(l.qty) || 0, unit_cost: lkrToCents(l.cost) })),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['purchase-orders'] });
      onClose();
    },
    onError: (e) => setError(errMsg(e)),
  });

  const patch = (i: number, p: Partial<POLine>) => setLines(lines.map((l, idx) => (idx === i ? { ...l, ...p } : l)));

  return (
    <Modal title="New purchase order" onClose={onClose} wide>
      <ErrorBox message={error} />
      <label className={labelCls}>Supplier</label>
      <select className={inputCls} value={supplierId} onChange={(e) => setSupplierId(e.target.value)}>
        <option value="">Select supplier</option>
        {suppliers.data?.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>

      <label className={`${labelCls} mt-4`}>Add items</label>
      <input className={inputCls} placeholder="Search product name, SKU or barcode" value={search} onChange={(e) => setSearch(e.target.value)} />
      {q.length >= 2 && (
        <ul className="mt-2 max-h-44 divide-y divide-rose/40 overflow-y-auto rounded-lg border border-rose/50 bg-white">
          {found.data?.length === 0 && <li className="p-3 text-sm text-mauve">Nothing found.</li>}
          {found.data?.map((v) => (
            <li key={v.id}>
              <button className="flex w-full justify-between px-3 py-2 text-left text-sm hover:bg-cream" onClick={() => add(v)}>
                <span className="text-wine">{v.product_name} <span className="text-mauve">{variantLabel(v.size, v.color)}</span></span>
                <span className="text-mauve">{v.stock} in stock</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 space-y-2">
        {lines.map((l, i) => (
          <div key={l.variantId} className="grid grid-cols-[1fr_70px_100px_auto] items-center gap-2 rounded-lg border border-rose/50 bg-white p-2">
            <span className="truncate text-sm text-wine">{l.label}</span>
            <input className={inputCls} inputMode="numeric" value={l.qty} onChange={(e) => patch(i, { qty: e.target.value })} aria-label="Quantity" />
            <input className={inputCls} inputMode="decimal" placeholder="Cost" value={l.cost} onChange={(e) => patch(i, { cost: e.target.value })} aria-label="Unit cost" />
            <button className="rounded-lg p-2 text-mauve hover:bg-cream" onClick={() => setLines(lines.filter((_, idx) => idx !== i))} aria-label="Remove"><Icon name="trash" className="h-4 w-4" /></button>
          </div>
        ))}
        {lines.length === 0 && <p className="text-sm text-mauve">Search above and tap an item to add it.</p>}
      </div>

      <label className={`${labelCls} mt-4`}>Notes (optional)</label>
      <input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} />

      <div className="mt-4 flex items-center justify-between">
        <span className="font-serif text-xl font-semibold text-wine">Total {formatLKR(total)}</span>
        <button
          className={btnPrimary}
          disabled={!supplierId || lines.length === 0 || lines.some((l) => !(parseInt(l.qty) > 0) || l.cost === '') || save.isPending}
          onClick={() => { setError(''); save.mutate(); }}
        >
          Create order
        </button>
      </div>
    </Modal>
  );
}

function PODetailModal({ id, onClose }: { id: number; onClose: () => void }) {
  const qc = useQueryClient();
  const [error, setError] = useState('');
  const po = useQuery({ queryKey: ['po', id], queryFn: async () => (await api.get<PODetail>(`/purchase-orders/${id}`)).data });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ['po', id] });
    qc.invalidateQueries({ queryKey: ['purchase-orders'] });
    qc.invalidateQueries({ queryKey: ['inventory'] });
  };
  const receive = useMutation({ mutationFn: () => api.post(`/purchase-orders/${id}/receive`), onSuccess: refresh, onError: (e) => setError(errMsg(e)) });
  const cancel = useMutation({ mutationFn: () => api.post(`/purchase-orders/${id}/cancel`), onSuccess: refresh, onError: (e) => setError(errMsg(e)) });

  const p = po.data;
  return (
    <Modal title={p?.po_number ?? 'Purchase order'} onClose={onClose} wide>
      {p && (
        <>
          <div className="flex flex-wrap items-center gap-3 text-sm text-mauve">
            <Badge tone={statusTone[p.status]}>{p.status}</Badge>
            <span>{p.supplier?.name}</span>
            <span>Created {fmtDateTime(p.created_at)} by {p.user?.name}</span>
            {p.received_at && <span>Received {fmtDateTime(p.received_at)}</span>}
          </div>
          {p.notes && <p className="mt-2 text-sm text-mauve">Notes: {p.notes}</p>}
          <ErrorBox message={error} />
          <div className="mt-4 overflow-x-auto rounded-xl border border-rose/60 bg-white">
            <table className="w-full">
              <thead className="border-b border-rose/50 bg-cream/50"><tr><th className={th}>Item</th><th className={th}>Qty</th><th className={th}>Unit cost</th><th className={th}>Line</th></tr></thead>
              <tbody className="divide-y divide-rose/30">
                {p.items.map((i) => (
                  <tr key={i.id}>
                    <td className={td}>{i.variant?.product?.name} <span className="text-mauve">{variantLabel(i.variant?.size, i.variant?.color)}</span></td>
                    <td className={td}>{i.qty}</td>
                    <td className={td}>{formatLKR(i.unit_cost)}</td>
                    <td className={td}>{formatLKR(i.qty * i.unit_cost)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <span className="font-serif text-xl font-semibold text-wine">Total {formatLKR(p.total_cost)}</span>
            {p.status === 'ordered' && (
              <div className="flex gap-2">
                <button className={btnOutline} disabled={cancel.isPending} onClick={() => window.confirm('Cancel this order?') && cancel.mutate()}>Cancel order</button>
                <button className={btnPrimary} disabled={receive.isPending} onClick={() => window.confirm('Add all items to stock now?') && receive.mutate()}>Receive into stock</button>
              </div>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}

function Orders() {
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [openId, setOpenId] = useState<number | null>(null);
  const list = useQuery({
    queryKey: ['purchase-orders', page],
    queryFn: async () => (await api.get<Paginated<PORow>>('/purchase-orders', { params: { page } })).data,
  });

  return (
    <div className="mt-5">
      <div className="mb-3 flex justify-end">
        <button className={btnPrimary} onClick={() => setCreating(true)}><Icon name="plus" className="h-4 w-4" /> New purchase order</button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[560px]">
          <thead className="border-b border-rose/50 bg-cream/50"><tr><th className={th}>Order</th><th className={th}>Supplier</th><th className={th}>Date</th><th className={th}>Items</th><th className={th}>Total</th><th className={th}>Status</th></tr></thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.data.length === 0 && <tr><td colSpan={6} className={`${td} text-center text-mauve`}>No purchase orders yet.</td></tr>}
            {list.data?.data.map((o) => (
              <tr key={o.id} className="cursor-pointer hover:bg-cream/40" onClick={() => setOpenId(o.id)}>
                <td className={`${td} font-medium text-wine`}>{o.po_number}</td>
                <td className={td}>{o.supplier?.name}</td>
                <td className={td}>{fmtDate(o.created_at)}</td>
                <td className={td}>{o.items_count}</td>
                <td className={td}>{formatLKR(o.total_cost)}</td>
                <td className={td}><Badge tone={statusTone[o.status]}>{o.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} last={list.data?.last_page ?? 1} onPage={setPage} />
      {creating && <NewPO onClose={() => setCreating(false)} />}
      {openId && <PODetailModal id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}

export default function Purchasing() {
  const [tab, setTab] = useState<'orders' | 'suppliers'>('orders');
  return (
    <div>
      <PageHeader title="Purchasing" subtitle="Order stock from suppliers and receive it into inventory." />
      <Tabs tabs={[{ id: 'orders', label: 'Purchase orders' }, { id: 'suppliers', label: 'Suppliers' }]} value={tab} onChange={setTab} />
      {tab === 'orders' ? <Orders /> : <Suppliers />}
    </div>
  );
}
