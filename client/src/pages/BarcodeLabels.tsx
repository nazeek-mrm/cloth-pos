import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import { btnOutline, btnPrimary, inputCls } from '../lib/ui';
import { Icon } from '../components/Icon';
import { PageHeader, td, th } from '../components/ui';

interface VariantOption {
  id: number;
  product_name: string;
  size: string | null;
  color: string | null;
  sku: string | null;
  barcode: string | null;
  sell_price: number;
  stock: number;
}

interface LabelEntry {
  variant: VariantOption;
  qty: number;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function printA4Labels(items: LabelEntry[]) {
  const expanded: VariantOption[] = [];
  for (const item of items) {
    const count = Math.max(1, Math.min(100, item.qty));
    for (let i = 0; i < count; i++) expanded.push(item.variant);
  }
  if (expanded.length === 0) return;

  const cards = expanded
    .map(
      (v) => `
      <div class="label">
        <div class="shop">KEN'S COLLECTION</div>
        <div class="name">${escapeHtml(v.product_name)}</div>
        <div class="meta">${escapeHtml(variantLabel(v.size, v.color) || v.sku || '')}</div>
        <div class="barcode">${escapeHtml(v.barcode || v.sku || String(v.id))}</div>
        <div class="sku">SKU: ${escapeHtml(v.sku || '-')}</div>
        <div class="price">${escapeHtml(formatLKR(v.sell_price))}</div>
      </div>`
    )
    .join('');

  const win = window.open('', '_blank', 'width=900,height=700');
  if (!win) return;

  win.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Barcode Hang Tags - Ken's Collection</title>
  <style>
    @page { size: A4; margin: 10mm; }
    * { box-sizing: border-box; font-family: Arial, sans-serif; }
    body { margin: 0; padding: 0; color: #1f122b; }
    .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6mm; }
    .label { border: 1px dashed #9b7ebd; border-radius: 6px; padding: 8px 10px; text-align: center; page-break-inside: avoid; }
    .shop { font-size: 9px; font-weight: 700; letter-spacing: 1px; color: #3b1e54; }
    .name { font-size: 12px; font-weight: 700; margin-top: 3px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta { font-size: 10px; color: #555; margin-top: 2px; }
    .barcode { margin: 6px auto 2px; padding: 4px 6px; border: 1px solid #3b1e54; font-family: "Courier New", monospace; font-size: 13px; font-weight: 700; letter-spacing: 2px; }
    .sku { font-size: 9px; color: #666; }
    .price { font-size: 13px; font-weight: 800; color: #3b1e54; margin-top: 4px; }
  </style>
</head>
<body>
  <div class="grid">${cards}</div>
  <script>window.onload = function () { window.print(); };</script>
</body>
</html>`);
  win.document.close();
}

export default function BarcodeLabels() {
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Record<number, LabelEntry>>({});

  const variants = useQuery({
    queryKey: ['label-variants', search],
    queryFn: async () =>
      (await api.get<VariantOption[]>('/pos/variants', { params: { search: search || undefined } })).data,
  });

  const queue = useMemo(() => Object.values(selected), [selected]);
  const totalLabels = useMemo(() => queue.reduce((sum, item) => sum + item.qty, 0), [queue]);

  const addVariant = (variant: VariantOption) => {
    setSelected((prev) => {
      const existing = prev[variant.id];
      return {
        ...prev,
        [variant.id]: { variant, qty: existing ? existing.qty + 1 : 1 },
      };
    });
  };

  const updateQty = (id: number, qty: number) => {
    if (qty <= 0) {
      setSelected((prev) => {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      });
      return;
    }
    setSelected((prev) => ({ ...prev, [id]: { ...prev[id], qty: Math.min(100, qty) } }));
  };

  return (
    <div>
      <PageHeader
        title="Barcode Labels"
        subtitle="Prepare A4 hang-tag and barcode sheets for clothing items"
        action={
          <div className="flex items-center gap-2">
            {queue.length > 0 && (
              <button type="button" className={btnOutline} onClick={() => setSelected({})}>
                Clear sheet
              </button>
            )}
            <button
              type="button"
              className={btnPrimary}
              disabled={totalLabels === 0}
              onClick={() => printA4Labels(queue)}
            >
              <Icon name="printer" className="h-4 w-4" />
              Print A4 Sheet ({totalLabels})
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mb-3 flex items-center gap-2">
            <input
              className={inputCls}
              placeholder="Search by product name, SKU, or barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-rose/50 bg-white shadow-sm">
            <table className="w-full">
              <thead className="border-b border-rose/50 bg-cream/60">
                <tr>
                  <th className={th}>Product</th>
                  <th className={th}>Variant</th>
                  <th className={th}>Barcode / SKU</th>
                  <th className={th}>Price</th>
                  <th className={th}>Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rose/30">
                {(variants.data ?? []).map((v) => (
                  <tr key={v.id} className="hover:bg-paper/40">
                    <td className={`${td} font-medium text-wine`}>{v.product_name}</td>
                    <td className={td}>{variantLabel(v.size, v.color) || 'Standard'}</td>
                    <td className={`${td} font-mono text-xs`}>{v.barcode || v.sku || '—'}</td>
                    <td className={`${td} font-medium`}>{formatLKR(v.sell_price)}</td>
                    <td className={td}>
                      <button
                        type="button"
                        className="rounded-lg bg-wine px-3 py-1.5 text-xs font-medium text-cream hover:bg-wine/90"
                        onClick={() => addVariant(v)}
                      >
                        + Add tag
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-2xl border border-rose/50 bg-white p-4 shadow-sm">
          <h2 className="font-serif text-lg font-bold text-wine">Print Queue ({totalLabels} tags)</h2>
          <p className="mb-3 text-xs text-mauve">Set how many hang-tags to print per variant.</p>

          {queue.length === 0 ? (
            <p className="rounded-xl bg-paper p-6 text-center text-sm text-mauve">
              Select variants from the left to build an A4 label sheet.
            </p>
          ) : (
            <div className="space-y-2.5">
              {queue.map(({ variant, qty }) => (
                <div key={variant.id} className="flex items-center justify-between gap-2 rounded-xl border border-rose/40 p-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-wine">{variant.product_name}</p>
                    <p className="truncate text-xs text-mauve">
                      {variantLabel(variant.size, variant.color)} · {formatLKR(variant.sell_price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      className="rounded-lg border border-rose/60 px-2 py-1 text-xs font-bold text-wine"
                      onClick={() => updateQty(variant.id, qty - 1)}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      className="w-12 rounded-lg border border-rose/60 px-1.5 py-1 text-center text-xs font-medium"
                      value={qty}
                      onChange={(e) => updateQty(variant.id, parseInt(e.target.value, 10) || 1)}
                    />
                    <button
                      type="button"
                      className="rounded-lg border border-rose/60 px-2 py-1 text-xs font-bold text-wine"
                      onClick={() => updateQty(variant.id, qty + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
