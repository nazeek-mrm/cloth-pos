import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { fmtDateTime, variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import { useAuth } from '../store/auth';
import { BarChart, Badge, EmptyState, PageHeader, Skeleton, StatCard } from '../components/ui';

interface DashboardData {
  today: { sales: number; bills: number; items: number; profit?: number };
  week: { date: string; total: number }[];
  recent: { id: number; invoice_no: string; total: number; completed_at: string; user?: { name: string } }[];
  low_stock_count?: number;
  pending_orders?: number;
  low_stock?: { id: number; name: string; size: string | null; color: string | null; stock: number }[];
}

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Dashboard() {
  const { user } = useAuth();
  const staff = user?.role !== 'cashier';
  const d = useQuery({ queryKey: ['dashboard'], queryFn: async () => (await api.get<DashboardData>('/dashboard')).data });
  const data = d.data;

  return (
    <div>
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-LK', { weekday: 'long', day: 'numeric', month: 'long' })}
        title={`${greeting()}, ${user?.name?.split(' ')[0] ?? ''}`}
        subtitle={staff ? 'Here is how the shop is doing today.' : 'Here are your sales for today.'}
      />

      {staff && (data?.pending_orders ?? 0) > 0 && (
        <div className="card mb-5 flex flex-wrap items-center justify-between gap-3 border-gold/50 bg-cream p-4">
          <div className="text-sm text-wine">
            <Badge tone="warn">Website</Badge>{' '}
            <b className="ml-1.5 font-semibold">{data?.pending_orders} new online order{data?.pending_orders === 1 ? '' : 's'}</b>{' '}
            waiting for confirmation (stock is already reserved).
          </div>
          <Link to="/orders" className="text-sm font-semibold text-wine underline decoration-gold decoration-2 underline-offset-4">
            Open online orders
          </Link>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon="chart" label="Today's sales" value={formatLKR(data?.today.sales ?? 0)} />
        <StatCard icon="receipt" label="Bills today" value={String(data?.today.bills ?? 0)} />
        <StatCard icon="box" label="Items sold" value={String(data?.today.items ?? 0)} />
        {staff ? (
          <StatCard icon="layers" label="Today's profit" value={formatLKR(data?.today.profit ?? 0)} />
        ) : (
          <StatCard
            icon="layers"
            label="Average bill"
            value={formatLKR(data && data.today.bills ? Math.round(data.today.sales / data.today.bills) : 0)}
          />
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="card p-6 lg:col-span-2">
          <h2 className="font-serif text-xl font-semibold text-wine">Last 7 days</h2>
          <p className="text-xs text-mauve">Completed sales per day</p>
          <div className="mt-5">
            {d.isLoading ? (
              <Skeleton className="h-48 w-full" />
            ) : (
              <BarChart
                data={(data?.week ?? []).map((w) => ({
                  label: new Date(w.date + 'T00:00').toLocaleDateString('en-LK', { weekday: 'short' }),
                  value: w.total,
                }))}
              />
            )}
          </div>
        </section>

        {staff && (
          <section className="card p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-wine">Low stock</h2>
              <Badge tone={data?.low_stock_count ? 'warn' : 'ok'}>{data?.low_stock_count ?? 0}</Badge>
            </div>
            <ul className="mt-3 divide-y divide-rose/40">
              {data?.low_stock?.length === 0 && (
                <li><EmptyState icon="check" title="All stocked up" text="No item is below its reorder level." /></li>
              )}
              {data?.low_stock?.map((v) => (
                <li key={v.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <span className="min-w-0 truncate text-wine">
                    {v.name} <span className="text-mauve">{variantLabel(v.size, v.color)}</span>
                  </span>
                  <Badge tone={v.stock <= 0 ? 'bad' : 'warn'}>{v.stock} left</Badge>
                </li>
              ))}
            </ul>
            <Link to="/inventory" className="mt-3 inline-block text-sm font-semibold text-wine underline decoration-gold decoration-2 underline-offset-4">
              Open inventory
            </Link>
          </section>
        )}
      </div>

      <section className="card mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-semibold text-wine">Recent bills</h2>
          <Link to="/bills" className="text-sm font-semibold text-wine underline decoration-gold decoration-2 underline-offset-4">
            All bills
          </Link>
        </div>
        <ul className="mt-3 divide-y divide-rose/40">
          {data?.recent.length === 0 && (
            <li><EmptyState icon="receipt" title="No sales yet" text="Bills will appear here as soon as you make a sale." /></li>
          )}
          {data?.recent.map((r) => (
            <li key={r.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="text-wine">
                <b className="font-semibold">{r.invoice_no}</b>
                <span className="text-mauve"> · {fmtDateTime(r.completed_at)} · {r.user?.name}</span>
              </span>
              <span className="num font-serif text-base font-semibold text-wine">{formatLKR(r.total)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
