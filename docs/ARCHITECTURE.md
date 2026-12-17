# Ken's Collection POS - Architecture (viva notes)

## Stack
React + Vite + TypeScript + Tailwind (client) talking JSON to a Laravel 11 REST API (server).
Auth: Laravel Sanctum tokens. Roles: Spatie Permission (admin, manager, cashier). Database: MySQL.

## Design rules that make it reliable
1. **Money is integer cents.** No floating point. Shown as LKR only in the browser.
2. **Stock is a ledger.** `stock_movements` is append-only. Stock on hand = SUM(qty). Sales, returns, voids,
   purchases and adjustments all write a line, so every number can be explained and audited.
3. **The server decides prices.** The browser sends variant ids and quantities. Prices, stock checks,
   discount limits, points and totals are all calculated again on the server.
4. **One transaction per bill.** A sale is saved completely (items, payments, stock, points) or not at all.
   Variant rows are locked so two cashiers cannot sell the last item twice.
5. **Bills keep a snapshot** of product name, size, color, price and cost, so old bills never change.
6. **Roles are checked on the server** (route middleware), not only hidden in the menu.
7. **Audit log** records price changes, stock adjustments, voids, returns, purchase orders, shift closing
   and user changes.

## Tables
users, roles | categories, brands, products, product_variants |
suppliers, purchase_orders, purchase_order_items | stock_movements |
customers | shifts | sales, sale_items, payments | sale_returns, sale_return_items | audit_logs

## Who can do what
| Area | Cashier | Manager | Admin |
|---|---|---|---|
| Sell, hold/recall, print receipt, customers, own bills, returns | yes | yes | yes |
| Open / close own shift | yes | yes | yes |
| Discount above 10 percent of the bill | no | yes | yes |
| Products, catalog, inventory, purchasing, reports, void bills | no | yes | yes |
| Staff accounts, audit log | no | no | yes |

## Main business flows
- **Stock in:** Purchase order (ordered) -> Receive -> stock ledger +qty, cost price updated.
- **Sale:** open shift -> scan/search -> cart -> pay (cash/card/bank, split allowed) -> receipt.
- **Return:** open the bill -> choose items and quantities -> refund method -> stock added back (optional).
- **Shift close:** counted cash compared with expected cash (opening + cash sales - cash refunds).
- **Loyalty:** 1 point per LKR 100 spent; 1 point = LKR 1 when used.

## Known limits (good to mention honestly)
- Exchange = return the old item, then sell the new one as a normal bill.
- Profit in reports = sales - cost of goods sold. Returns are shown as a separate column.
- Single shop, single currency, no tax (as agreed).
