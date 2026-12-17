import { useEffect, useState } from 'react';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { daysAgo, fmtDateTime, today } from '../lib/format';
import type { Paginated } from '../lib/types';
import type { Role } from '../store/auth';
import { btnPrimary, inputCls, labelCls } from '../lib/ui';
import { Icon } from '../components/Icon';
import { Badge, ErrorBox, Modal, PageHeader, Pager, Tabs, td, th } from '../components/ui';

interface StaffUser { id: number; name: string; email: string; phone: string | null; is_active: boolean; role: Role }
interface LogRow { id: number; action: string; description: string; created_at: string; ip: string | null; user?: { name: string } | null }

function UserForm({ user, onClose }: { user: StaffUser | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({
    name: user?.name ?? '', email: user?.email ?? '', phone: user?.phone ?? '',
    password: '', role: (user?.role ?? 'cashier') as Role, is_active: user?.is_active ?? true,
  });
  const [error, setError] = useState('');

  const save = useMutation({
    mutationFn: () => {
      const body = { ...f, phone: f.phone || null, password: f.password || undefined };
      return user ? api.put(`/users/${user.id}`, body) : api.post('/users', body);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['users'] });
      onClose();
    },
    onError: (e) => setError(errMsg(e)),
  });

  return (
    <Modal title={user ? 'Edit staff member' : 'New staff member'} onClose={onClose}>
      <ErrorBox message={error} />
      <div className="space-y-3">
        <div><label className={labelCls}>Name</label><input className={inputCls} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></div>
        <div><label className={labelCls}>Email (login)</label><input className={inputCls} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></div>
        <div><label className={labelCls}>Phone</label><input className={inputCls} value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></div>
        <div>
          <label className={labelCls}>{user ? 'New password (leave empty to keep)' : 'Password (min 8 characters)'}</label>
          <input className={inputCls} type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} autoComplete="new-password" />
        </div>
        <div>
          <label className={labelCls}>Role</label>
          <select className={inputCls} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value as Role })}>
            <option value="cashier">Cashier</option><option value="manager">Manager</option><option value="admin">Admin</option>
          </select>
        </div>
        {user && (
          <label className="flex items-center gap-2 text-sm text-wine">
            <input type="checkbox" className="h-4 w-4 accent-[#3B1E54]" checked={f.is_active} onChange={(e) => setF({ ...f, is_active: e.target.checked })} />
            Account is active
          </label>
        )}
      </div>
      <button
        className={`${btnPrimary} mt-4 w-full`}
        disabled={!f.name.trim() || !f.email.trim() || (!user && f.password.length < 8) || save.isPending}
        onClick={() => { setError(''); save.mutate(); }}
      >
        Save
      </button>
    </Modal>
  );
}

function Users() {
  const [form, setForm] = useState<StaffUser | null | 'new'>(null);
  const list = useQuery({ queryKey: ['users'], queryFn: async () => (await api.get<StaffUser[]>('/users')).data });

  return (
    <div className="mt-5">
      <div className="mb-3 flex justify-end">
        <button className={btnPrimary} onClick={() => setForm('new')}><Icon name="plus" className="h-4 w-4" /> Add staff</button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[520px]">
          <thead className="border-b border-rose/50 bg-cream/50"><tr><th className={th}>Name</th><th className={th}>Email</th><th className={th}>Role</th><th className={th}>Status</th><th className={th}></th></tr></thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.map((u) => (
              <tr key={u.id}>
                <td className={`${td} font-medium text-wine`}>{u.name}</td>
                <td className={td}>{u.email}</td>
                <td className={`${td} capitalize`}>{u.role}</td>
                <td className={td}>{u.is_active ? <Badge tone="ok">Active</Badge> : <Badge tone="muted">Disabled</Badge>}</td>
                <td className={`${td} text-right`}><button className="rounded-lg p-2 text-mauve hover:bg-cream" onClick={() => setForm(u)} aria-label="Edit"><Icon name="edit" className="h-4 w-4" /></button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {form && <UserForm user={form === 'new' ? null : form} onClose={() => setForm(null)} />}
    </div>
  );
}

function Audit() {
  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [action, setAction] = useState('');
  const [from, setFrom] = useState(daysAgo(30));
  const [to, setTo] = useState(today());
  const [page, setPage] = useState(1);

  useEffect(() => {
    const id = setTimeout(() => { setQ(search); setPage(1); }, 350);
    return () => clearTimeout(id);
  }, [search]);

  const actions = useQuery({ queryKey: ['audit-actions'], queryFn: async () => (await api.get<string[]>('/audit-logs/actions')).data });
  const list = useQuery({
    queryKey: ['audit', q, action, from, to, page],
    queryFn: async () => (await api.get<Paginated<LogRow>>('/audit-logs', { params: { search: q || undefined, action: action || undefined, from, to, page } })).data,
    placeholderData: keepPreviousData,
  });

  return (
    <div className="mt-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className={inputCls} placeholder="Search description" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select className={inputCls} value={action} onChange={(e) => { setAction(e.target.value); setPage(1); }}>
          <option value="">All actions</option>
          {actions.data?.map((a) => <option key={a} value={a}>{a.replace(/_/g, ' ')}</option>)}
        </select>
        <input type="date" className={inputCls} value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} />
        <input type="date" className={inputCls} value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} />
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[640px]">
          <thead className="border-b border-rose/50 bg-cream/50"><tr><th className={th}>When</th><th className={th}>Who</th><th className={th}>Action</th><th className={th}>Details</th></tr></thead>
          <tbody className="divide-y divide-rose/30">
            {list.data?.data.length === 0 && <tr><td colSpan={4} className={`${td} text-center text-mauve`}>No activity found.</td></tr>}
            {list.data?.data.map((l) => (
              <tr key={l.id}>
                <td className={`${td} whitespace-nowrap`}>{fmtDateTime(l.created_at)}</td>
                <td className={td}>{l.user?.name ?? 'System'}</td>
                <td className={td}><Badge tone="ok">{l.action.replace(/_/g, ' ')}</Badge></td>
                <td className={td}>{l.description}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} last={list.data?.last_page ?? 1} onPage={setPage} />
    </div>
  );
}

export default function Staff() {
  const [tab, setTab] = useState<'users' | 'audit'>('users');
  return (
    <div>
      <PageHeader title="Staff" subtitle="Accounts, roles and the activity trail." />
      <Tabs tabs={[{ id: 'users', label: 'Accounts' }, { id: 'audit', label: 'Audit log' }]} value={tab} onChange={setTab} />
      {tab === 'users' ? <Users /> : <Audit />}
    </div>
  );
}
