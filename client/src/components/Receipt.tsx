import { useQuery } from '@tanstack/react-query';
import { api } from '../lib/api';
import { fmtDateTime, variantLabel } from '../lib/format';
import { formatLKR } from '../lib/money';
import type { SaleDetail, ShopInfo } from '../lib/types';

/** 80 mm thermal receipt. Everything else on the page is hidden when printing. */
export function Receipt({ sale }: { sale: SaleDetail }) {
  const shop = useQuery({
    queryKey: ['shop'],
    queryFn: async () => (await api.get<ShopInfo>('/shop')).data,
    staleTime: Infinity,
  });
  const s = shop.data;

  return (
    <div id="receipt" className="mx-auto w-full max-w-[320px] bg-white p-4 font-mono text-[11px] leading-snug text-black shadow-sm">
      <div className="text-center">
        <div className="text-base font-bold">{s?.name ?? "Ken's Collection"}</div>
        {s?.address && <div>{s.address}</div>}
        {s?.phone && <div>{s.phone}</div>}
      </div>

      <div className="my-2 border-t border-dashed border-black" />
      <div>Bill: {sale.invoice_no}</div>
      <div>Date: {fmtDateTime(sale.completed_at ?? sale.created_at)}</div>
      <div>Cashier: {sale.user?.name}</div>
      {sale.customer && <div>Customer: {sale.customer.name}</div>}
      {sale.status === 'voided' && <div className="font-bold">*** VOIDED ***</div>}
      <div className="my-2 border-t border-dashed border-black" />

      {sale.items.map((i) => (
        <div key={i.id} className="mb-1">
          <div>
            {i.product_name}
            {variantLabel(i.size, i.color) ? ` (${variantLabel(i.size, i.color)})` : ''}
          </div>
          <div className="flex justify-between">
            <span>{i.qty} x {formatLKR(i.unit_price)}</span>
            <span>{formatLKR(i.unit_price * i.qty)}</span>
          </div>
          {i.discount > 0 && (
            <div className="flex justify-between">
              <span>  discount</span>
              <span>-{formatLKR(i.discount)}</span>
            </div>
          )}
        </div>
      ))}

      <div className="my-2 border-t border-dashed border-black" />
      <div className="flex justify-between"><span>Subtotal</span><span>{formatLKR(sale.subtotal)}</span></div>
      {sale.discount > 0 && (
        <div className="flex justify-between"><span>Discount</span><span>-{formatLKR(sale.discount)}</span></div>
      )}
      <div className="flex justify-between text-sm font-bold"><span>TOTAL</span><span>{formatLKR(sale.total)}</span></div>

      <div className="my-2 border-t border-dashed border-black" />
      {sale.payments.map((p) => (
        <div key={p.id} className="flex justify-between">
          <span className="capitalize">{p.method}</span>
          <span>{formatLKR(p.amount)}</span>
        </div>
      ))}
      {sale.change_due > 0 && (
        <div className="flex justify-between"><span>Change</span><span>{formatLKR(sale.change_due)}</span></div>
      )}

      <div className="my-2 border-t border-dashed border-black" />
      <div className="text-center">{s?.receipt_footer}</div>
    </div>
  );
}
