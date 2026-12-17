export const fmtDateTime = (s?: string | null) =>
  s ? new Date(s).toLocaleString('en-LK', { dateStyle: 'medium', timeStyle: 'short' }) : '-';

export const fmtDate = (s?: string | null) =>
  s ? new Date(s).toLocaleDateString('en-LK', { dateStyle: 'medium' }) : '-';

/** yyyy-mm-dd in the browser's own time zone */
export const iso = (d: Date) => d.toLocaleDateString('en-CA');
export const today = () => iso(new Date());
export const daysAgo = (n: number) => iso(new Date(Date.now() - n * 86400000));

export const lkrToCents = (v: string) => Math.round((parseFloat(v) || 0) * 100);
export const centsToLKR = (c: number) => (c / 100).toFixed(2);

export const compactLKR = (cents: number) => {
  const v = cents / 100;
  return v >= 1000 ? `${(v / 1000).toFixed(1)}k` : v.toFixed(0);
};

export const variantLabel = (size?: string | null, color?: string | null) =>
  [size, color].filter(Boolean).join(' / ');

export function downloadCSV(filename: string, rows: (string | number)[][]) {
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const csv = '\uFEFF' + rows.map((r) => r.map(esc).join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
