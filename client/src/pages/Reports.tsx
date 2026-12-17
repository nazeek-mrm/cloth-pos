import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { centsToLKR, daysAgo, downloadCSV, fmtDate, today, variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import { btnOutline, inputCls } from '../lib/ui';
import { BarChart, PageHeader, StatCard, Tabs, td, th } from '../components/ui';

interface SalesReport {
  rows: { date: string; bills: number; discount: number; total: number; returns: number; cost: number; profit: number }[];
  methods: { method: string; total: number }[];
  cashiers: { name: string; bills: number; total: number }[];
  totals: { bills: number; discount: number; total: number; returns: number; profit: number };
}
interface ProductRow { name: string; size: string | null; color: string | null; sku: string; qty: number; revenue: number; profit: number }
interface StockReport {
  rows: { name: string; size: string | null; color: string | null; sku: string; stock: number; reorder: number; cost_value: number; retail_value: number }[];
  totals: { units: number; cost_value: number; retail_value: number };
}

function DateRange({ from, to, setFrom, setTo }: { from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input type="date" className={`${inputCls} w-auto`} value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
      <span className="text-mauve">to</span>
      <input type="date" className={`${inputCls} w-auto`} value={to} min={from} onChange={(e) => setTo(e.target.value)} />
    </div>
  );
}

function SalesTab({ from, to }: { from: string; to: string }) {
  const r = useQuery({
    queryKey: ['report-sales', from, to],
    queryFn: async () => (await api.get<SalesReport>('/reports/sales', { params: { from, to } })).data,
    enabled: from <= to,
  });
  const d = r.data;

  const exportCsv = () => {
    if (!d) return;
    downloadCSV(`sales-${from}-to-${to}.csv`, [
      ['Date', 'Bills', 'Discounts', 'Sales', 'Returns', 'Cost', 'Profit'],
      ...d.rows.map((x) => [x.date, x.bills, centsToLKR(x.discount), centsToLKR(x.total), centsToLKR(x.returns), centsToLKR(x.cost), centsToLKR(x.profit)]),
    ]);
  };

  return (
    <div className="mt-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Sales" value={formatLKR(d?.totals.total ?? 0)} />
        <StatCard label="Bills" value={String(d?.totals.bills ?? 0)} />
        <StatCard label="Returns refunded" value={formatLKR(d?.totals.returns ?? 0)} />
        <StatCard label="Profit (sales - cost)" value={formatLKR(d?.totals.profit ?? 0)} />
      </div>

      <section className="mt-5 rounded-xl border border-rose/60 bg-white p-5 shadow-sm">
        <h2 className="font-serif text-xl font-semibold text-wine">Daily sales</h2>
        <div className="mt-4 overflow-x-auto">
          <div className="min-w-[320px]" style={{ width: Math.max(320, (d?.rows.length ?? 0) * 44) }}>
            <BarChart data={(d?.rows ?? []).map((x) => ({ label: x.date.slice(5), value: x.total }))} />
          </div>
        </div>
      </section>

      <div className="mt-5 flex justify-end"><button className={btnOutline} onClick={exportCsv} disabled={!d?.rows.length}>Download CSV</button></div>
      <div className="mt-2 overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[620px]">
          <thead className="border-b border-rose/50 bg-cream/50">
            <tr><th className={th}>Date</th><th className={th}>Bills</th><th className={th}>Discounts</th><th className={th}>Sales</th><th className={th}>Returns</th><th className={th}>Profit</th></tr>
          </thead>
          <tbody className="divide-y divide-rose/30">
            {d?.rows.length === 0 && <tr><td colSpan={6} className={`${td} text-center text-mauve`}>No sales in this period.</td></tr>}
            {d?.rows.map((x) => (
              <tr key={x.date}>
                <td className={td}>{fmtDate(x.date + 'T00:00')}</td><td className={td}>{x.bills}</td>
                <td className={td}>{formatLKR(x.discount)}</td><td className={`${td} font-medium text-wine`}>{formatLKR(x.total)}</td>
                <td className={td}>{formatLKR(x.returns)}</td><td className={td}>{formatLKR(x.profit)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <section className="rounded-xl border border-rose/60 bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-wine">By payment method</h2>
          <ul className="mt-3 divide-y divide-rose/40">
            {d?.methods.map((m) => <li key={m.method} className="flex justify-between py-2 text-sm"><span className="capitalize">{m.method}</span><span className="font-medium">{formatLKR(Number(m.total))}</span></li>)}
          </ul>
        </section>
        <section className="rounded-xl border border-rose/60 bg-white p-5 shadow-sm">
          <h2 className="font-serif text-xl font-semibold text-wine">Cashier performance</h2>
          <ul className="mt-3 divide-y divide-rose/40">
            {d?.cashiers.map((c) => <li key={c.name} className="flex justify-between py-2 text-sm"><span>{c.name} <span className="text-mauve">· {c.bills} bills</span></span><span className="font-medium">{formatLKR(Number(c.total))}</span></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}

function ProductsTab({ from, to }: { from: string; to: string }) {
  const r = useQuery({
    queryKey: ['report-products', from, to],
    queryFn: async () => (await api.get<ProductRow[]>('/reports/products', { params: { from, to } })).data,
    enabled: from <= to,
  });
  const rows = r.data ?? [];

  return (
    <div className="mt-5">
      <div className="flex justify-end">
        <button className={btnOutline} disabled={!rows.length} onClick={() => downloadCSV(`best-sellers-${from}-to-${to}.csv`, [
          ['Product', 'Variant', 'SKU', 'Qty sold', 'Revenue', 'Profit'],
          ...rows.map((x) => [x.name, variantLabel(x.size, x.color), x.sku, x.qty, centsToLKR(Number(x.revenue)), centsToLKR(Number(x.profit))]),
        ])}>Download CSV</button>
      </div>
      <div className="mt-2 overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[560px]">
          <thead className="border-b border-rose/50 bg-cream/50"><tr><th className={th}>#</th><th className={th}>Product</th><th className={th}>Variant</th><th className={th}>Sold</th><th className={th}>Revenue</th><th className={th}>Profit</th></tr></thead>
          <tbody className="divide-y divide-rose/30">
            {rows.length === 0 && <tr><td colSpan={6} className={`${td} text-center text-mauve`}>No sales in this period.</td></tr>}
            {rows.map((x, i) => (
              <tr key={`${x.sku}-${i}`}>
                <td className={td}>{i + 1}</td><td className={`${td} font-medium text-wine`}>{x.name}</td><td className={td}>{variantLabel(x.size, x.color) || '-'}</td>
                <td className={td}>{x.qty}</td><td className={td}>{formatLKR(Number(x.revenue))}</td><td className={td}>{formatLKR(Number(x.profit))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StockTab() {
  const r = useQuery({ queryKey: ['report-stock'], queryFn: async () => (await api.get<StockReport>('/reports/stock')).data });
  const d = r.data;

  return (
    <div className="mt-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Units in stock" value={String(d?.totals.units ?? 0)} />
        <StatCard label="Stock value (cost)" value={formatLKR(d?.totals.cost_value ?? 0)} />
        <StatCard label="Stock value (retail)" value={formatLKR(d?.totals.retail_value ?? 0)} />
      </div>
      <div className="mt-5 flex justify-end">
        <button className={btnOutline} disabled={!d?.rows.length} onClick={() => d && downloadCSV(`stock-${today()}.csv`, [
          ['Product', 'Variant', 'SKU', 'Stock', 'Low-stock level', 'Cost value', 'Retail value'],
          ...d.rows.map((x) => [x.name, variantLabel(x.size, x.color), x.sku, x.stock, x.reorder, centsToLKR(x.cost_value), centsToLKR(x.retail_value)]),
        ])}>Download CSV</button>
      </div>
      <div className="mt-2 overflow-x-auto rounded-xl border border-rose/60 bg-white">
        <table className="w-full min-w-[620px]">
          <thead className="border-b border-rose/50 bg-cream/50"><tr><th className={th}>Product</th><th className={th}>Variant</th><th className={th}>SKU</th><th className={th}>Stock</th><th className={th}>Cost value</th><th className={th}>Retail value</th></tr></thead>
          <tbody className="divide-y divide-rose/30">
            {d?.rows.map((x) => (
              <tr key={x.sku}>
                <td className={`${td} font-medium text-wine`}>{x.name}</td><td className={td}>{variantLabel(x.size, x.color) || '-'}</td><td className={`${td} text-mauve`}>{x.sku}</td>
                <td className={`${td} ${x.stock <= x.reorder ? 'font-medium text-wine' : ''}`}>{x.stock}</td>
                <td className={td}>{formatLKR(x.cost_value)}</td><td className={td}>{formatLKR(x.retail_value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Reports() {
  const [tab, setTab] = useState<'sales' | 'products' | 'stock'>('sales');
  const [from, setFrom] = useState(daysAgo(29));
  const [to, setTo] = useState(today());

  return (
    <div>
      <PageHeader title="Reports" subtitle="Profit = sales minus cost of the items sold. Returns are shown separately." action={tab !== 'stock' ? <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} /> : undefined} />
      <Tabs tabs={[{ id: 'sales', label: 'Sales' }, { id: 'products', label: 'Best sellers' }, { id: 'stock', label: 'Stock value' }]} value={tab} onChange={setTab} />
      {tab === 'sales' && <SalesTab from={from} to={to} />}
      {tab === 'products' && <ProductsTab from={from} to={to} />}
      {tab === 'stock' && <StockTab />}
    </div>
  );
}
