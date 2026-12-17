import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { fmtDateTime, today, daysAgo, variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import type { Paginated, ReturnRow, SaleDetail, SaleSummary } from '../lib/types';
import { btnOutline, btnPrimary, inputCls, labelCls } from '../lib/ui';
import { useAuth } from '../store/auth';
import { Icon } from '../components/Icon';
import { Receipt } from '../components/Receipt';
import { Badge, ErrorBox, Modal, PageHeader, Pager, Tabs, td, th } from '../components/ui';

const tone = { completed: 'ok', voided: 'bad', held: 'muted' } as const;

function ReturnForm({ sale, onDone, onBack }: { sale: SaleDetail; onDone: () => void; onBack: () => void }) {
  const qc = useQueryClient();
  const [qty, setQty] = useState<Record<number, number>>({});
  const [restock, setRestock] = useState<Record<number, boolean>>({});
  const [method, setMethod] = useState<'cash' | 'card' | 'bank'>('cash');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const refund = sale.items.reduce((a, i) => a + Math.round(((i.line_total * (qty[i.id] ?? 0)) / i.qty)), 0);

  const save = useMutation({
    mutationFn: () =>
      api.post('/returns', {
        sale_id: sale.id,
        refund_method: method,
        reason: reason || null,
        items: sale.items
          .filter((i) => (qty[i.id] ?? 0) > 0)
          .map((i) => ({ sale_item_id: i.id, qty: qty[i.id], restock: restock[i.id] ?? true })),
      }),
    onSuccess: () => {
      ['sales', 'returns', 'inventory', 'pos-variants', 'shift', 'dashboard'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
      onDone();
    },
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <div>
      <button className="text-sm text-mauve hover:text-wine" onClick={onBack}>&larr; Back to bill</button>
      <h3 className="mt-2 font-serif text-xl font-semibold text-wine">Return items from {sale.invoice_no}</h3>
      <ErrorBox message={error} />

      <div className="mt-3 space-y-2">
        {sale.items.map((i) => {
          const left = i.qty - i.returned_qty;
          return (
            <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-rose/50 bg-white p-3">
              <div className="min-w-0">
                <div className="truncate text-sm font-medium text-wine">{i.product_name}</div>
                <div className="text-xs text-mauve">{variantLabel(i.size, i.color)} · bought {i.qty}, returned {i.returned_qty}</div>
              </div>
              {left > 0 ? (
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1 text-xs text-mauve">
                    <input type="checkbox" className="accent-[#3B1E54]" checked={restock[i.id] ?? true} onChange={(e) => setRestock({ ...restock, [i.id]: e.target.checked })} />
                    Restock
                  </label>
                  <select className="rounded-lg border border-rose bg-white px-2 py-1.5 text-sm" value={qty[i.id] ?? 0} onChange={(e) => setQty({ ...qty, [i.id]: Number(e.target.value) })}>
                    {Array.from({ length: left + 1 }, (_, n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </div>
              ) : (
                <Badge tone="muted">All returned</Badge>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Refund method</label>
          <select className={inputCls} value={method} onChange={(e) => setMethod(e.target.value as 'cash' | 'card' | 'bank')}>
            <option value="cash">Cash</option><option value="card">Card</option><option value="bank">Bank transfer</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Reason</label>
          <input className={inputCls} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Wrong size, defect..." />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="font-serif text-xl font-semibold text-wine">Refund {formatLKR(refund)}</span>
        <button className={btnPrimary} disabled={refund <= 0 || save.isPending} onClick={() => { setError(''); save.mutate(); }}>
          Confirm return
        </button>
      </div>
      <p className="mt-2 text-xs text-mauve">For an exchange, return the old item here, then sell the new item as a normal bill.</p>
    </div>
  );
}

function BillModal({ id, onClose }: { id: number; onClose: () => void }) {
  const qc = useQueryClient();
  const { user } = useAuth();
  const staff = user?.role !== 'cashier';
  const [mode, setMode] = useState<'view' | 'return'>('view');
  const [error, setError] = useState('');

  const bill = useQuery({ queryKey: ['sale', id], queryFn: async () => (await api.get<SaleDetail>(`/sales/${id}`)).data });

  const refresh = () => {
    ['sale', 'sales', 'inventory', 'pos-variants', 'dashboard', 'shift'].forEach((k) => qc.invalidateQueries({ queryKey: [k] }));
  };

  const voidBill = useMutation({
    mutationFn: (reason: string) => api.post(`/sales/${id}/void`, { reason }),
    onSuccess: refresh,
    onError: (e) => setError(errMsg(e)),
  });

  const s = bill.data;

  return (
    <Modal title={s?.invoice_no ?? 'Bill'} onClose={onClose} wide>
      {s && mode === 'return' && (
        <ReturnForm sale={s} onBack={() => setMode('view')} onDone={() => { refresh(); setMode('view'); }} />
      )}
      {s && mode === 'view' && (
        <>
          <ErrorBox message={error} />
          <div className="mb-3 flex items-center gap-2">
            <Badge tone={tone[s.status]}>{s.status}</Badge>
            {s.void_reason && <span className="text-sm text-mauve">Reason: {s.void_reason}</span>}
          </div>

          <Receipt sale={s} />

          {s.returns && s.returns.length > 0 && (
            <div className="mt-4 rounded-lg border border-rose/60 bg-white p-3 text-sm">
              <div className="font-medium text-wine">Returns on this bill</div>
              {s.returns.map((r) => (
                <div key={r.id} className="flex justify-between text-mauve">
                  <span>{r.return_no} · {fmtDateTime(r.created_at)}</span><span>{formatLKR(r.refund_total)}</span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2">
            <button className={btnPrimary} onClick={() => window.print()}><Icon name="printer" className="h-4 w-4" /> Print</button>
            {s.status === 'completed' && (
              <button className={btnOutline} onClick={() => setMode('return')}>Return items</button>
            )}
            {s.status === 'completed' && staff && (
              <button
                className={btnOutline}
                onClick={() => {
                  const reason = window.prompt('Reason for voiding this bill:');
                  if (reason && reason.trim()) {
                    setError('');
                    voidBill.mutate(reason.trim());
                  }
                }}
              >
                Void bill
              </button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}

function BillList() {
  const [search, setSearch] = useState('');
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(today());
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);

  const list = useQuery({
    queryKey: ['sales', search, from, to, status, page],
    queryFn: async () =>
      (await api.get<Paginated<SaleSummary>>('/sales', { params: { search: search || undefined, from, to, status: status || undefined, page } })).data,
  });

  return (
    <div className="mt-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className={inputCls} placeholder="Bill number" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
        <input type="date" className={inputCls} value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
        <input type="date" className={inputCls} value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
        <select className={inputCls} value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}>
          <option value="">All statuses</option><option value="completed">Completed</option><option value="voided">Voided</option>
        </select>
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[560px]">
          <thead className="border-b border-rose/50 bg-cream/50">
            <tr><th className={th}>Bill</th><th className={th}>Date</th><th className={th}>Cashier</th><th className={th}>Customer</th><th className={th}>Total</th><th className={th}>Status</th></tr>
          </thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.data.length === 0 && <tr><td colSpan={6} className={`${td} text-center text-mauve`}>No bills found.</td></tr>}
            {list.data?.data.map((s) => (
              <tr key={s.id} className="cursor-pointer hover:bg-cream/40" onClick={() => setOpenId(s.id)}>
                <td className={`${td} font-medium text-wine`}>{s.invoice_no}</td>
                <td className={td}>{fmtDateTime(s.completed_at)}</td>
                <td className={td}>{s.user?.name}</td>
                <td className={td}>{s.customer?.name ?? '-'}</td>
                <td className={td}>{formatLKR(s.total)}</td>
                <td className={td}><Badge tone={tone[s.status]}>{s.status}</Badge></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} last={list.data?.last_page ?? 1} onPage={setPage} />
      {openId && <BillModal id={openId} onClose={() => setOpenId(null)} />}
    </div>
  );
}

function ReturnList() {
  const [page, setPage] = useState(1);
  const list = useQuery({
    queryKey: ['returns', page],
    queryFn: async () => (await api.get<Paginated<ReturnRow>>('/returns', { params: { page } })).data,
  });

  return (
    <div className="mt-5">
      <div className="overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[560px]">
          <thead className="border-b border-rose/50 bg-cream/50">
            <tr><th className={th}>Return</th><th className={th}>Bill</th><th className={th}>Date</th><th className={th}>By</th><th className={th}>Method</th><th className={th}>Refund</th><th className={th}>Reason</th></tr>
          </thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.data.length === 0 && <tr><td colSpan={7} className={`${td} text-center text-mauve`}>No returns yet.</td></tr>}
            {list.data?.data.map((r) => (
              <tr key={r.id}>
                <td className={`${td} font-medium text-wine`}>{r.return_no}</td>
                <td className={td}>{r.sale?.invoice_no}</td>
                <td className={td}>{fmtDateTime(r.created_at)}</td>
                <td className={td}>{r.user?.name}</td>
                <td className={`${td} capitalize`}>{r.refund_method}</td>
                <td className={td}>{formatLKR(r.refund_total)}</td>
                <td className={td}>{r.reason ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} last={list.data?.last_page ?? 1} onPage={setPage} />
    </div>
  );
}

export default function Bills() {
  const [tab, setTab] = useState<'bills' | 'returns'>('bills');
  return (
    <div>
      <PageHeader title="Bills" subtitle="Find a bill, reprint the receipt, or process a return." />
      <Tabs tabs={[{ id: 'bills', label: 'Bills' }, { id: 'returns', label: 'Returns' }]} value={tab} onChange={setTab} />
      {tab === 'bills' ? <BillList /> : <ReturnList />}
    </div>
  );
}
