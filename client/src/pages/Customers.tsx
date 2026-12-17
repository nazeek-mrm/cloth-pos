import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { fmtDateTime } from '../lib/format';
import { formatLKR } from '../lib/money';
import type { CustomerLite, Paginated } from '../lib/types';
import { btnOutline, btnPrimary, inputCls, labelCls } from '../lib/ui';
import { useAuth } from '../store/auth';
import { Icon } from '../components/Icon';
import { ErrorBox, Modal, PageHeader, Pager, td, th } from '../components/ui';

interface CustomerFull extends CustomerLite { email: string | null }
interface Detail {
  customer: CustomerFull;
  total_spent: number;
  bills_count: number;
  history: { id: number; invoice_no: string; total: number; completed_at: string }[];
}

function Form({ customer, onClose }: { customer: CustomerFull | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ name: customer?.name ?? '', phone: customer?.phone ?? '', email: customer?.email ?? '' });
  const [error, setError] = useState('');
  const save = useMutation({
    mutationFn: () => {
      const body = { name: f.name, phone: f.phone || null, email: f.email || null };
      return customer ? api.put(`/customers/${customer.id}`, body) : api.post('/customers', body);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      onClose();
    },
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <Modal title={customer ? 'Edit customer' : 'New customer'} onClose={onClose}>
      <ErrorBox message={error} />
      <div className="space-y-3">
        <div><label className={labelCls}>Name</label><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className={labelCls}>Phone</label><input className={inputCls} inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
        <div><label className={labelCls}>Email</label><input className={inputCls} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
      </div>
      <button className={`${btnPrimary} mt-4 w-full`} disabled={!f.name.trim() || save.isPending} onClick={() => { setError(''); save.mutate(); }}>Save customer</button>
    </Modal>
  );
}

function DetailModal({ id, staff, onClose, onEdit }: { id: number; staff: boolean; onClose: () => void; onEdit: (c: CustomerFull) => void }) {
  const qc = useQueryClient();
  const [error, setError] = useState('');
  const d = useQuery({ queryKey: ['customer', id], queryFn: async () => (await api.get<Detail>(`/customers/${id}`)).data });
  const remove = useMutation({
    mutationFn: () => api.delete(`/customers/${id}`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      onClose();
    },
    onError: (e) => setError(errMsg(e)),
  });

  const c = d.data?.customer;
  return (
    <Modal title={c?.name ?? 'Customer'} onClose={onClose}>
      {c && d.data && (
        <>
          <ErrorBox message={error} />
          <div className="text-sm text-mauve">{[c.phone, c.email].filter(Boolean).join(' · ') || 'No contact details'}</div>
          <div className="mt-4 grid grid-cols-2 gap-3 text-center">
            <div className="rounded-lg border border-rose/60 bg-white p-3"><div className="text-xs text-mauve">Bills</div><div className="font-serif text-xl font-semibold text-wine">{d.data.bills_count}</div></div>
            <div className="rounded-lg border border-rose/60 bg-white p-3"><div className="text-xs text-mauve">Spent</div><div className="font-serif text-base font-semibold text-wine">{formatLKR(d.data.total_spent)}</div></div>
          </div>

          <h3 className="mt-5 font-serif text-lg font-semibold text-wine">Recent bills</h3>
          <ul className="mt-2 divide-y divide-rose/40 rounded-lg border border-rose/50 bg-white">
            {d.data.history.length === 0 && <li className="p-3 text-sm text-mauve">No purchases yet.</li>}
            {d.data.history.map((h) => (
              <li key={h.id} className="flex justify-between px-3 py-2 text-sm">
                <span className="text-wine">{h.invoice_no} <span className="text-mauve">· {fmtDateTime(h.completed_at)}</span></span>
                <span>{formatLKR(h.total)}</span>
              </li>
            ))}
          </ul>

          {staff && (
            <div className="mt-4 flex gap-2">
              <button className={btnOutline} onClick={() => onEdit(c)}>Edit</button>
              <button className={btnOutline} onClick={() => window.confirm('Delete this customer?') && remove.mutate()}>Delete</button>
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

export default function Customers() {
  const { user } = useAuth();
  const staff = user?.role !== 'cashier';
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<CustomerFull | null | 'new'>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    const id = setTimeout(() => { setQ(search); setPage(1); }, 350);
    return () => clearTimeout(id);
  }, [search]);

  const list = useQuery({
    queryKey: ['customers', q, page],
    queryFn: async () => (await api.get<Paginated<CustomerFull>>('/customers', { params: { search: q || undefined, page } })).data,
    placeholderData: keepPreviousData,
  });

  return (
    <div>
      <PageHeader title="Customers" subtitle="Manage customer profiles and purchase history." action={
        <button className={btnPrimary} onClick={() => setForm('new')}><Icon name="plus" className="h-4 w-4" /> Add customer</button>
      } />

      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mauve"><Icon name="search" className="h-4 w-4" /></span>
        <input className={`${inputCls} pl-9`} placeholder="Search name or phone" value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      <div className="mt-4 overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[480px]">
          <thead className="border-b border-rose/50 bg-cream/50"><tr><th className={th}>Name</th><th className={th}>Phone</th><th className={th}>Email</th></tr></thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.data.length === 0 && <tr><td colSpan={3} className={`${td} text-center text-mauve`}>No customers found.</td></tr>}
            {list.data?.data.map((c) => (
              <tr key={c.id} className="cursor-pointer hover:bg-cream/40" onClick={() => setOpenId(c.id)}>
                <td className={`${td} font-medium text-wine`}>{c.name}</td>
                <td className={td}>{c.phone ?? '-'}</td>
                <td className={td}>{c.email ?? '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} last={list.data?.last_page ?? 1} onPage={setPage} />

      {form && <Form customer={form === 'new' ? null : form} onClose={() => setForm(null)} />}
      {openId && !form && (
        <DetailModal id={openId} staff={staff} onClose={() => setOpenId(null)} onEdit={(c) => { setForm(c); setOpenId(null); }} />
      )}
    </div>
  );
}
