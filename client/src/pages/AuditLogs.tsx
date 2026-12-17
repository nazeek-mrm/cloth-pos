import { useEffect, useState } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { fmtDateTime } from '../lib/format';
import type { Paginated } from '../lib/types';
import { btnOutline, inputCls } from '../lib/ui';
import { Badge, PageHeader, Pager, td, th } from '../components/ui';

interface AuditRow {
  id: number;
  action: string;
  description: string;
  meta: Record<string, unknown> | null;
  ip_address: string | null;
  created_at: string;
  user?: { id: number; name: string } | null;
}

export default function AuditLogs() {
  const [search, setSearch] = useState('');
  const [action, setAction] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [search, action, from, to]);

  const actions = useQuery({
    queryKey: ['audit-actions'],
    queryFn: async () => (await api.get<string[]>('/audit-logs/actions')).data,
  });

  const logs = useQuery({
    queryKey: ['audit-logs', search, action, from, to, page],
    queryFn: async () =>
      (
        await api.get<Paginated<AuditRow>>('/audit-logs', {
          params: {
            search: search || undefined,
            action: action || undefined,
            from: from || undefined,
            to: to || undefined,
            page,
          },
        })
      ).data,
    placeholderData: keepPreviousData,
  });

  const reset = () => {
    setSearch('');
    setAction('');
    setFrom('');
    setTo('');
    setPage(1);
  };

  return (
    <div>
      <PageHeader title="Audit Log" subtitle="Traceable history of sensitive actions across the shop" />

      <div className="mb-4 grid grid-cols-1 gap-3 rounded-2xl border border-rose/50 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        <input
          className={inputCls}
          placeholder="Search description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select className={inputCls} value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">All actions</option>
          {(actions.data ?? []).map((a) => (
            <option key={a} value={a}>
              {a.replace(/_/g, ' ')}
            </option>
          ))}
        </select>
        <input type="date" className={inputCls} value={from} onChange={(e) => setFrom(e.target.value)} aria-label="From date" />
        <input type="date" className={inputCls} value={to} onChange={(e) => setTo(e.target.value)} aria-label="To date" />
        <button type="button" className={btnOutline} onClick={reset}>
          Clear filters
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-rose/50 bg-white shadow-sm">
        <table className="w-full">
          <thead className="border-b border-rose/50 bg-cream/60">
            <tr>
              <th className={th}>Time</th>
              <th className={th}>User</th>
              <th className={th}>Action</th>
              <th className={th}>Description</th>
              <th className={th}>Details</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rose/30">
            {logs.data?.data.map((row) => (
              <tr key={row.id} className="hover:bg-paper/40">
                <td className={`${td} whitespace-nowrap text-xs text-mauve`}>{fmtDateTime(row.created_at)}</td>
                <td className={`${td} whitespace-nowrap font-medium text-wine`}>{row.user?.name ?? 'System'}</td>
                <td className={`${td} whitespace-nowrap`}>
                  <Badge tone="muted">{row.action.replace(/_/g, ' ')}</Badge>
                </td>
                <td className={td}>{row.description}</td>
                <td className={`${td} max-w-xs text-xs text-mauve`}>
                  {row.meta ? (
                    <code className="block truncate rounded bg-paper px-2 py-1 text-[11px] text-wine" title={JSON.stringify(row.meta)}>
                      {JSON.stringify(row.meta)}
                    </code>
                  ) : (
                    '—'
                  )}
                </td>
              </tr>
            ))}
            {logs.data && logs.data.data.length === 0 && (
              <tr>
                <td colSpan={5} className="py-10 text-center text-sm text-mauve">
                  No audit entries match the current filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Pager page={page} last={logs.data?.last_page ?? 1} onPage={setPage} />
    </div>
  );
}
