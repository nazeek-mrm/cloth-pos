import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { fmtDateTime, variantLabel } from '../lib/format';
import type { Paginated } from '../lib/types';
import { btnOutline, btnPrimary, inputCls, labelCls } from '../lib/ui';
import { Icon } from '../components/Icon';
import { Badge, ErrorBox, Modal, PageHeader, Pager, td, th } from '../components/ui';

interface StockRow {
  id: number;
  sku: string;
  barcode: string;
  size: string | null;
  color: string | null;
  reorder_level: number;
  stock: number;
  reserved?: number;
  product?: { name: string };
}

interface Movement {
  id: number;
  type: string;
  qty: number;
  note: string | null;
  created_at: string;
  user?: { name: string } | null;
}

function Adjust({ row, onClose }: { row: StockRow; onClose: () => void }) {
  const qc = useQueryClient();
  const [qty, setQty] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const save = useMutation({
    mutationFn: () => api.post('/inventory/adjust', { variant_id: row.id, qty: parseInt(qty), reason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['inventory'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      onClose();
    },
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <Modal title="Adjust stock" onClose={onClose}>
      <p className="text-sm text-mauve">
        {row.product?.name} · {variantLabel(row.size, row.color)} · now <b className="text-wine">{row.stock}</b>
      </p>
      <ErrorBox message={error} />
      <label className={`${labelCls} mt-3`}>Change (use minus to remove, e.g. -2)</label>
      <input className={inputCls} inputMode="numeric" value={qty} onChange={(e) => setQty(e.target.value)} autoFocus />
      <label className={`${labelCls} mt-3`}>Reason (required)</label>
      <input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Stock count, damaged, gift..." />
      <button
        className={`${btnPrimary} mt-4 w-full`}
        disabled={!parseInt(qty) || !reason.trim() || save.isPending}
        onClick={() => {
          setError('');
          save.mutate();
        }}
      >
        Save adjustment
      </button>
    </Modal>
  );
}

function History({ row, onClose }: { row: StockRow; onClose: () => void }) {
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ['movements', row.id, page],
    queryFn: async () => (await api.get<Paginated<Movement>>(`/inventory/${row.id}/movements`, { params: { page } })).data,
  });

  return (
    <Modal title="Stock history" onClose={onClose} wide>
      <p className="mb-3 text-sm text-mauve">{row.product?.name} · {variantLabel(row.size, row.color)}</p>
      <div className="overflow-x-auto card">
        <table className="w-full">
          <thead className="border-b border-rose/50 bg-cream/50">
            <tr><th className={th}>Date</th><th className={th}>Type</th><th className={th}>Qty</th><th className={th}>Note</th><th className={th}>By</th></tr>
          </thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.data.map((m) => (
              <tr key={m.id}>
                <td className={td}>{fmtDateTime(m.created_at)}</td>
                <td className={`${td} capitalize`}>{m.type}</td>
                <td className={`${td} font-medium ${m.qty < 0 ? 'text-wine' : ''}`}>{m.qty > 0 ? `+${m.qty}` : m.qty}</td>
                <td className={td}>{m.note}</td>
                <td className={td}>{m.user?.name}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} last={list.data?.last_page ?? 1} onPage={setPage} />
    </Modal>
  );
}

export default function Inventory() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [low, setLow] = useState(false);
  const [page, setPage] = useState(1);
  const [adjust, setAdjust] = useState<StockRow | null>(null);
  const [history, setHistory] = useState<StockRow | null>(null);

  useEffect(() => {
    const id = setTimeout(() => {
      setQ(search);
      setPage(1);
    }, 350);
    return () => clearTimeout(id);
  }, [search]);

  const list = useQuery({
    queryKey: ['inventory', q, low, page],
    queryFn: async () =>
      (await api.get<Paginated<StockRow>>('/inventory', { params: { search: q || undefined, low: low ? 1 : undefined, page } })).data,
    placeholderData: keepPreviousData,
  });

  return (
    <div>
      <PageHeader title="Inventory" subtitle="Stock on hand for every size and color. New stock comes in through Purchasing." />

      <div className="grid gap-3 sm:grid-cols-[1fr_auto]">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mauve"><Icon name="search" className="h-4 w-4" /></span>
          <input className={`${inputCls} pl-9`} placeholder="Search name, SKU or barcode" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <label className="flex items-center gap-2 text-sm text-wine">
          <input type="checkbox" className="h-4 w-4 accent-[#0E3326]" checked={low} onChange={(e) => { setLow(e.target.checked); setPage(1); }} />
          Low stock only
        </label>
      </div>

      <div className="mt-4 overflow-x-auto card">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-rose/50 bg-cream/50">
            <tr><th className={th}>Product</th><th className={th}>Variant</th><th className={th}>SKU</th><th className={th}>Stock</th><th className={th}>Online reserved</th><th className={th}></th></tr>
          </thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.data.length === 0 && <tr><td className={`${td} text-center text-mauve`} colSpan={6}>Nothing found.</td></tr>}
            {list.data?.data.map((r) => (
              <tr key={r.id}>
                <td className={`${td} font-medium text-wine`}>{r.product?.name}</td>
                <td className={td}>{variantLabel(r.size, r.color) || 'Standard'}</td>
                <td className={`${td} text-mauve`}>{r.sku}</td>
                <td className={td}>
                  {r.stock <= 0 ? <Badge tone="bad">Out</Badge> : r.stock <= r.reorder_level ? <Badge tone="warn">{r.stock} low</Badge> : <Badge tone="ok">{r.stock}</Badge>}
                </td>
                <td className={`${td} num text-mauve`}>
                  {r.reserved ? <Badge tone="warn">{r.reserved} on website orders</Badge> : '\u2014'}
                </td>
                <td className={`${td} text-right`}>
                  <div className="flex justify-end gap-2">
                    <button className={btnOutline} onClick={() => setAdjust(r)}>Adjust</button>
                    <button className={btnOutline} onClick={() => setHistory(r)}>History</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} last={list.data?.last_page ?? 1} onPage={setPage} />

      {adjust && <Adjust row={adjust} onClose={() => setAdjust(null)} />}
      {history && <History row={history} onClose={() => setHistory(null)} />}
    </div>
  );
}
