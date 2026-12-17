import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { api, errMsg } from '../lib/api';
import { fmtDateTime, lkrToCents } from '../lib/format';
import { formatLKR } from '../lib/money';
import type { Paginated, Shift, ShiftCurrent } from '../lib/types';
import { btnPrimary, inputCls, labelCls } from '../lib/ui';
import { useAuth } from '../store/auth';
import { Badge, ErrorBox, PageHeader, Pager, StatCard, td, th } from '../components/ui';

export default function ShiftPage() {
  const qc = useQueryClient();
  const { user } = useAuth();
  const staff = user?.role !== 'cashier';
  const [counted, setCounted] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const [result, setResult] = useState<Shift | null>(null);

  const current = useQuery({
    queryKey: ['shift'],
    queryFn: async () => (await api.get<ShiftCurrent>('/shifts/current')).data,
  });

  const history = useQuery({
    queryKey: ['shifts', page],
    queryFn: async () => (await api.get<Paginated<Shift>>('/shifts', { params: { page } })).data,
    enabled: staff,
  });

  const close = useMutation({
    mutationFn: async () =>
      (await api.post<{ shift: Shift }>('/shifts/close', { closing_cash: lkrToCents(counted), notes: notes || null })).data,
    onSuccess: (d) => {
      setResult(d.shift);
      setCounted('');
      setNotes('');
      qc.invalidateQueries({ queryKey: ['shift'] });
      qc.invalidateQueries({ queryKey: ['shifts'] });
    },
    onError: (e) => setError(errMsg(e)),
  });

  const s = current.data?.summary;
  const shift = current.data?.shift;

  return (
    <div>
      <PageHeader title="Shift" subtitle="Cash drawer for your working session" />

      {result && (
        <div className="mb-5 rounded-xl border border-rose/60 bg-white p-5">
          <h2 className="font-serif text-xl font-semibold text-wine">Shift closed</h2>
          <p className="mt-1 text-sm text-mauve">
            Expected {formatLKR(result.expected_cash ?? 0)} · Counted {formatLKR(result.closing_cash ?? 0)} ·{' '}
            <b className="text-wine">
              {(result.difference ?? 0) === 0 ? 'Balanced' : `Difference ${formatLKR(result.difference ?? 0)}`}
            </b>
          </p>
        </div>
      )}

      {!shift && <p className="rounded-xl border border-dashed border-rose bg-white p-6 text-center text-mauve">You have no open shift. Open one from the Sell screen.</p>}

      {shift && s && (
        <>
          <p className="mb-4 text-sm text-mauve">Opened {fmtDateTime(shift.opened_at)} with {formatLKR(shift.opening_cash)}</p>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Bills" value={String(s.bills)} />
            <StatCard label="Sales" value={formatLKR(s.sales_total)} />
            <StatCard label="Cash sales" value={formatLKR(s.cash)} />
            <StatCard label="Card + bank" value={formatLKR(s.card + s.bank)} />
          </div>

          <div className="mt-5 max-w-lg rounded-xl border border-rose/60 bg-white p-5 shadow-sm">
            <h2 className="font-serif text-xl font-semibold text-wine">Close shift</h2>
            <div className="mt-3 space-y-1 text-sm text-mauve">
              <div className="flex justify-between"><span>Opening cash</span><span>{formatLKR(shift.opening_cash)}</span></div>
              <div className="flex justify-between"><span>+ Cash sales</span><span>{formatLKR(s.cash)}</span></div>
              <div className="flex justify-between"><span>- Cash refunds</span><span>{formatLKR(s.cash_refunds)}</span></div>
              <div className="flex justify-between border-t border-rose/50 pt-1 font-medium text-wine">
                <span>Expected in drawer</span><span>{formatLKR(s.expected_cash)}</span>
              </div>
            </div>

            <ErrorBox message={error} />
            <label className={`${labelCls} mt-4`}>Counted cash (LKR)</label>
            <input className={inputCls} inputMode="decimal" value={counted} onChange={(e) => setCounted(e.target.value)} />
            <label className={`${labelCls} mt-3`}>Notes (optional)</label>
            <input className={inputCls} value={notes} onChange={(e) => setNotes(e.target.value)} />
            <button
              className={`${btnPrimary} mt-4 w-full`}
              disabled={counted === '' || close.isPending}
              onClick={() => {
                if (window.confirm('Close your shift? You will need to open a new one to sell again.')) {
                  setError('');
                  close.mutate();
                }
              }}
            >
              Close shift
            </button>
          </div>
        </>
      )}

      {staff && (
        <section className="mt-8">
          <h2 className="font-serif text-xl font-semibold text-wine">Shift history</h2>
          <div className="mt-3 overflow-x-auto rounded-xl border border-rose/60 bg-white">
            <table className="w-full">
              <thead className="border-b border-rose/50 bg-cream/50">
                <tr><th className={th}>Cashier</th><th className={th}>Opened</th><th className={th}>Closed</th><th className={th}>Expected</th><th className={th}>Counted</th><th className={th}>Difference</th></tr>
              </thead>
              <tbody className="divide-y divide-rose/30">
                {history.data?.data.map((h) => (
                  <tr key={h.id}>
                    <td className={td}>{h.user?.name}</td>
                    <td className={td}>{fmtDateTime(h.opened_at)}</td>
                    <td className={td}>{h.status === 'open' ? <Badge tone="ok">Open</Badge> : fmtDateTime(h.closed_at)}</td>
                    <td className={td}>{h.expected_cash == null ? '-' : formatLKR(h.expected_cash)}</td>
                    <td className={td}>{h.closing_cash == null ? '-' : formatLKR(h.closing_cash)}</td>
                    <td className={td}>
                      {h.difference == null ? '-' : h.difference === 0 ? <Badge tone="ok">Balanced</Badge> : <Badge tone="warn">{formatLKR(h.difference)}</Badge>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pager page={page} last={history.data?.last_page ?? 1} onPage={setPage} />
        </section>
      )}
    </div>
  );
}
