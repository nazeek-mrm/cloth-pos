# Manual test checklist

Run `php artisan migrate:fresh --seed` first (this erases the database and loads demo data).

## Login and roles
- [ ] Wrong password shows an error
- [ ] cashier@kens.lk cannot see Products, Catalog, Inventory, Purchasing, Reports, Staff
- [ ] manager@kens.lk cannot see Staff
- [ ] Opening /staff as cashier goes back to the dashboard

## Stock in
- [ ] Purchasing -> New purchase order (add 2 items) -> Receive -> Inventory shows higher stock
- [ ] Inventory -> History shows a "purchase" line
- [ ] Adjust stock to a negative result is refused

## Selling (as cashier)
- [ ] Selling before opening a shift asks for opening cash
- [ ] Search by name, click a variant, quantity buttons work
- [ ] Typing a barcode and pressing Enter adds the item
- [ ] Quantity above stock is refused
- [ ] Discount above 10 percent is refused for cashier, accepted for manager
- [ ] Split payment (cash + card), change is correct
- [ ] Receipt prints (80 mm layout) and stock goes down
- [ ] Hold a bill, start another, recall the first one
- [ ] Customer with points: points are earned, then used as a discount

## Returns and void
- [ ] Bills -> open a bill -> Return 1 item -> stock goes back up
- [ ] Returning more than the sold quantity is refused
- [ ] Manager can void a bill; stock is restored; a bill with returns cannot be voided

## Shift
- [ ] Shift page shows cash, card, bank totals and expected cash
- [ ] Closing with a different count shows the difference
- [ ] Cannot sell after closing until a new shift is opened

## Reports and audit
- [ ] Dashboard shows today and 7-day chart
- [ ] Reports: sales by day, best sellers, stock value; CSV downloads
- [ ] Audit log shows price changes, adjustments, voids and returns
- [ ] Staff: create a cashier, deactivate it, it can no longer log in
- [ ] Phone-width window: menu drawer, cart drawer and tables all usable
