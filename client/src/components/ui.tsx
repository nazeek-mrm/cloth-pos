import type { ReactNode } from 'react';
import { Icon } from './Icon';
import { btnOutline } from '../lib/ui';
import { compactLKR } from '../lib/format';

export function Modal({
  title, onClose, children, wide = false,
}: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-paper shadow-xl sm:rounded-2xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-rose/50 bg-paper px-5 py-3">
          <h2 className="font-serif text-xl font-semibold text-wine">{title}</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-mauve hover:bg-cream" aria-label="Close">
            <Icon name="close" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function Tabs<T extends string>({
  tabs, value, onChange,
}: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-rose/50">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            value === t.id ? 'border-wine text-wine' : 'border-transparent text-mauve hover:text-wine'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

export function Pager({ page, last, onPage }: { page: number; last: number; onPage: (p: number) => void }) {
  if (last <= 1) return null;
  return (
    <div className="mt-5 flex items-center justify-center gap-3">
      <button className={btnOutline} disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span className="text-sm text-mauve">Page {page} of {last}</span>
      <button className={btnOutline} disabled={page >= last} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return <div className="mb-3 rounded-lg border border-rose bg-cream px-3 py-2 text-sm text-wine">{message}</div>;
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-serif text-2xl font-semibold text-wine sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-mauve">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-rose/60 bg-white p-5 shadow-sm">
      <div className="text-sm text-mauve">{label}</div>
      <div className="mt-2 font-serif text-2xl font-semibold text-wine">{value}</div>
    </div>
  );
}

export function Badge({ tone, children }: { tone: 'ok' | 'warn' | 'muted' | 'bad'; children: ReactNode }) {
  const cls = {
    ok: 'bg-cream text-wine',
    warn: 'bg-rose/60 text-wine',
    bad: 'bg-wine text-cream',
    muted: 'bg-neutral-200 text-neutral-600',
  }[tone];
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${cls}`}>{children}</span>;
}

export function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex h-44 items-end gap-2">
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center gap-1">
          <div className="text-[10px] text-mauve">{d.value ? compactLKR(d.value) : ''}</div>
          <div className="flex w-full flex-1 items-end">
            <div className="w-full rounded-t bg-wine" style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 4 : 1 }} />
          </div>
          <div className="text-[10px] text-mauve">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export const th = 'px-3 py-2 text-left text-xs font-medium uppercase tracking-wide text-mauve';
export const td = 'px-3 py-2.5 text-sm';
