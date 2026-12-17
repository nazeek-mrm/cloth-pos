import { Link, useNavigate } from 'react-router-dom';
import { formatLKR } from '../lib/money';
import type { ShopInfo } from '../lib/types';
import { useBag } from '../store/cart';

export function BagDrawer({ shop }: { shop?: ShopInfo }) {
  const { items, drawerOpen, closeDrawer, setQty, removeItem } = useBag();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
  const freeOver = shop?.free_shipping_over ?? 1500000;
  const fee = shop?.shipping_fee ?? 35000;
  const shipping = items.length === 0 ? 0 : subtotal >= freeOver ? 0 : fee;
  const remainingForFree = Math.max(0, freeOver - subtotal);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-ink/50 backdrop-blur-xs" onClick={closeDrawer} />

      <aside className="relative flex h-full w-full max-w-md flex-col bg-cream shadow-2xl">
        <div className="flex items-center justify-between border-b border-rose/60 px-6 py-4">
          <div>
            <div className="eyebrow">Your Selection</div>
            <h2 className="font-serif text-xl font-semibold text-wine">Shopping Bag</h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="rounded-lg p-1.5 text-mauve transition hover:bg-rose/40 hover:text-wine"
            aria-label="Close bag"
          >
            ✕
          </button>
        </div>

        {items.length > 0 && (
          <div className="border-b border-rose/40 bg-paper/80 px-6 py-2.5 text-xs text-wine">
            {remainingForFree > 0 ? (
              <>
                Add <b className="num font-semibold">{formatLKR(remainingForFree)}</b> more for{' '}
                <b className="text-gold">complimentary islandwide delivery</b>.
              </>
            ) : (
              <span className="font-semibold text-emerald-800">
                ✓ Your bag qualifies for complimentary islandwide delivery.
              </span>
            )}
          </div>
        )}

        <div className="flex-1 space-y-3 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-lg font-semibold text-wine">Your bag is empty</p>
              <p className="mt-1 text-sm text-mauve">Explore our tailored shirts, chinos, and essentials.</p>
              <Link
                to="/shop"
                onClick={closeDrawer}
                className="mt-5 inline-flex rounded-xl bg-wine px-5 py-2.5 text-sm font-semibold text-cream shadow-md"
              >
                Browse Collection
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.variantId} className="flex gap-3.5 rounded-2xl border border-rose/60 bg-white p-3">
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.name} className="h-20 w-16 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-20 w-16 items-center justify-center rounded-xl bg-paper text-xs text-mauve">
                    KC
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to={`/products/${item.slug}`}
                      onClick={closeDrawer}
                      className="truncate font-serif text-sm font-semibold text-wine hover:underline"
                    >
                      {item.name}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeItem(item.variantId)}
                      className="text-xs text-mauve hover:text-wine"
                      aria-label="Remove item"
                    >
                      Remove
                    </button>
                  </div>

                  <div className="text-xs text-mauve">
                    {[item.size, item.color].filter(Boolean).join(' / ') || 'Standard'}
                  </div>

                  <div className="mt-2 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-lg border border-rose/70">
                      <button
                        type="button"
                        onClick={() => setQty(item.variantId, item.qty - 1)}
                        className="px-2.5 py-0.5 text-xs font-bold text-wine hover:bg-paper"
                      >
                        −
                      </button>
                      <span className="num px-2.5 text-xs font-semibold text-wine">{item.qty}</span>
                      <button
                        type="button"
                        disabled={item.qty >= item.maxAvailable}
                        onClick={() => setQty(item.variantId, item.qty + 1)}
                        className="px-2.5 py-0.5 text-xs font-bold text-wine hover:bg-paper disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                    <span className="num font-serif text-sm font-semibold text-wine">
                      {formatLKR(item.price * item.qty)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-rose/60 bg-white p-6">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-mauve">
                <span>Subtotal</span>
                <span className="num">{formatLKR(subtotal)}</span>
              </div>
              <div className="flex justify-between text-mauve">
                <span>Delivery</span>
                <span className="num">{shipping === 0 ? 'Complimentary' : formatLKR(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-rose/50 pt-2 font-serif text-lg font-semibold text-wine">
                <span>Estimated Total</span>
                <span className="num">{formatLKR(subtotal + shipping)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                closeDrawer();
                navigate('/checkout');
              }}
              className="mt-4 w-full rounded-xl bg-wine py-3 text-sm font-semibold text-cream shadow-md shadow-wine/25 transition hover:bg-[#144735]"
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
