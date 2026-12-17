import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { btnOutline } from '../lib/ui';
import { compactLKR } from '../lib/format';

export function Modal({
  title, onClose, children, wide = false,
}: { title: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        className={`pop-in max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-cream shadow-[var(--shadow-pop)] sm:rounded-3xl ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="sticky top-0 z-10 border-b border-rose/50 bg-cream/95 px-6 pb-3 pt-4 backdrop-blur">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold capitalize text-wine">{title}</h2>
            <button onClick={onClose} className="rounded-lg p-1.5 text-mauve transition hover:bg-rose/40 hover:text-wine" aria-label="Close">
              <Icon name="close" />
            </button>
          </div>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Tabs<T extends string>({
  tabs, value, onChange,
}: { tabs: { id: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1 overflow-x-auto border-b border-rose/60">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold transition ${
            value === t.id ? 'border-gold text-wine' : 'border-transparent text-mauve hover:text-wine'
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
      <span className="text-sm text-mauve">Page <b className="num text-wine">{page}</b> of <span className="num">{last}</span></span>
      <button className={btnOutline} disabled={page >= last} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}

export function ErrorBox({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div role="alert" className="mb-3 rounded-xl border border-gold/40 bg-gold/10 px-3.5 py-2.5 text-sm text-wine">
      {message}
    </div>
  );
}

export function PageHeader({
  title, subtitle, action, eyebrow,
}: { title: string; subtitle?: string; action?: ReactNode; eyebrow?: string }) {
  return (
    <div className="page-enter mb-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          {eyebrow && <div className="eyebrow mb-1">{eyebrow}</div>}
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-wine sm:text-[2rem]">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-mauve">{subtitle}</p>}
        </div>
        {action}
      </div>
      <div className="rule mt-4"><span /></div>
    </div>
  );
}

export function StatCard({
  label, value, icon, hint,
}: { label: string; value: string; icon?: IconName; hint?: string }) {
  return (
    <div className="card page-enter relative overflow-hidden p-5">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-wine via-mauve to-gold" />
      <div className="flex items-start justify-between">
        <div className="eyebrow !text-mauve">{label}</div>
        {icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-rose/40 text-wine">
            <Icon name={icon} className="h-4 w-4" />
          </span>
        )}
      </div>
      <div className="num mt-3 font-serif text-[1.7rem] font-semibold leading-none text-wine">{value}</div>
      {hint && <div className="mt-2 text-xs text-mauve">{hint}</div>}
    </div>
  );
}

export function Badge({ tone = 'muted', children }: { tone?: 'ok' | 'warn' | 'muted' | 'bad'; children: ReactNode }) {
  const cls = {
    ok: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
    warn: 'bg-gold/15 text-[#7a5a2b] ring-gold/40',
    bad: 'bg-wine text-cream ring-wine',
    muted: 'bg-paper text-mauve ring-rose/70',
  }[tone];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ring-inset ${cls}`}>
      {children}
    </span>
  );
}

export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function EmptyState({ title, text, icon = 'box' }: { title: string; text?: string; icon?: IconName }) {
  return (
    <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-rose/40 text-wine">
        <Icon name={icon} className="h-6 w-6" />
      </span>
      <div className="mt-3 font-serif text-lg font-semibold text-wine">{title}</div>
      {text && <p className="mt-1 max-w-xs text-sm text-mauve">{text}</p>}
    </div>
  );
}

export function BarChart({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="flex h-48 items-end gap-3">
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center gap-1.5">
          <div className="num text-[10px] font-medium text-mauve">{d.value ? compactLKR(d.value) : ''}</div>
          <div className="flex w-full flex-1 items-end">
            <div
              className="w-full rounded-t-lg bg-gradient-to-t from-wine to-mauve transition-all duration-500"
              style={{ height: `${(d.value / max) * 100}%`, minHeight: d.value ? 6 : 2, opacity: d.value ? 1 : 0.25 }}
            />
          </div>
          <div className="text-[11px] font-medium text-wine/80">{d.label}</div>
        </div>
      ))}
    </div>
  );
}

export const th = 'px-4 py-3 text-left text-[11px] font-semibold uppercase tracking-[0.12em] text-mauve';
export const td = 'px-4 py-3 text-sm';
