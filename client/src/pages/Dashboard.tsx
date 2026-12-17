import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { fmtDateTime, variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import { useAuth } from '../store/auth';
import { BarChart, Badge, StatCard } from '../components/ui';

interface DashboardData {
  today: { sales: number; bills: number; items: number; profit?: number };
  week: { date: string; total: number }[];
  recent: { id: number; invoice_no: string; total: number; completed_at: string; user?: { name: string } }[];
  low_stock_count?: number;
  low_stock?: { id: number; name: string; size: string | null; color: string | null; stock: number }[];
}

export default function Dashboard() {
  const { user } = useAuth();
  const staff = user?.role !== 'cashier';
  const d = useQuery({ queryKey: ['dashboard'], queryFn: async () => (await api.get<DashboardData>('/dashboard')).data });
  const data = d.data;

  return (
    <div>
      <div>
        <h1 className="font-serif text-2xl font-semibold text-wine sm:text-3xl">Hello, {user?.name}</h1>
        <p className="mt-1 text-mauve">{staff ? 'Here is how the shop is doing today.' : 'Here are your sales for today.'}</p>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Today's sales" value={formatLKR(data?.today.sales ?? 0)} />
        <StatCard label="Bills today" value={String(data?.today.bills ?? 0)} />
        <StatCard label="Items sold" value={String(data?.today.items ?? 0)} />
        {staff ? (
          <StatCard label="Today's profit" value={formatLKR(data?.today.profit ?? 0)} />
        ) : (
          <StatCard label="Average bill" value={formatLKR(data && data.today.bills ? Math.round(data.today.sales / data.today.bills) : 0)} />
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-rose/60 bg-white p-5 shadow-sm lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-wine">Last 7 days</h2>
          <div className="mt-4">
            <BarChart data={(data?.week ?? []).map((w) => ({ label: new Date(w.date + 'T00:00').toLocaleDateString('en-LK', { weekday: 'short' }), value: w.total }))} />
          </div>
        </section>

        {staff && (
          <section className="rounded-xl border border-rose/60 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-wine">Low stock</h2>
              <Badge tone={data?.low_stock_count ? 'warn' : 'ok'}>{data?.low_stock_count ?? 0}</Badge>
            </div>
            <ul className="mt-3 divide-y divide-rose/40">
              {data?.low_stock?.length === 0 && <li className="py-2 text-sm text-mauve">All items are well stocked.</li>}
              {data?.low_stock?.map((v) => (
                <li key={v.id} className="flex justify-between py-2 text-sm">
                  <span className="min-w-0 truncate text-wine">{v.name} <span className="text-mauve">{variantLabel(v.size, v.color)}</span></span>
                  <span className="text-mauve">{v.stock} left</span>
                </li>
              ))}
            </ul>
            <Link to="/inventory" className="mt-3 inline-block text-sm text-mauve underline">Open inventory</Link>
          </section>
        )}
      </div>

      <section className="mt-6 rounded-xl border border-rose/60 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-wine">Recent bills</h2>
          <Link to="/bills" className="text-sm text-mauve underline">All bills</Link>
        </div>
        <ul className="mt-3 divide-y divide-rose/40">
          {data?.recent.length === 0 && <li className="py-2 text-sm text-mauve">No sales yet.</li>}
          {data?.recent.map((r) => (
            <li key={r.id} className="flex justify-between py-2 text-sm">
              <span className="text-wine">{r.invoice_no} <span className="text-mauve">· {fmtDateTime(r.completed_at)} · {r.user?.name}</span></span>
              <span className="font-medium">{formatLKR(r.total)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
