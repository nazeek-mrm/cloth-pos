# NATIONAL APPRENTICE AND INDUSTRIAL TRAINING AUTHORITY (NAITA)
## DAILY DIARY – UNDERGRADUATE / DIPLOMA INDUSTRIAL TRAINING

---

## WEEK NO: 01

- **For the Week Ending:** 18/10/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 12/10/2026 | Company orientation at NTC Lanka Campus (PVT) LTD was attended, and workplace rules and training guidelines were reviewed. |
| **Tuesday** | 13/10/2026 | The software development life cycle (SDLC) was studied, covering planning, design, coding, testing, and maintenance. |
| **Wednesday** | 14/10/2026 | Frontend and backend web development concepts, roles, and client-server communication were researched. |
| **Thursday** | 15/10/2026 | Basic HTML5 tags and CSS3 styling rules were practised through simple page layout exercises. |
| **Friday** | 16/10/2026 | **Office Holiday** |
| **Saturday** | 17/10/2026 | A personal portfolio webpage was created with HTML and CSS, including profile, skills, and contact sections. |
| **Sunday** | 18/10/2026 | The portfolio webpage was tested in the browser, layout and styling errors were fixed, and presentation was improved. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

During the first week of industrial training at NTC Lanka Campus (PVT) LTD, foundational workplace practices and core web development concepts were covered through orientation, guided self-study, and hands-on coding exercises. On Monday, the company environment was introduced, and workplace discipline, daily attendance procedures, communication channels, and overall NAITA training diary expectations were reviewed in detail so that daily work could be documented systematically from the beginning.

On Tuesday, the software development life cycle (SDLC) was studied independently to understand how professional software systems are planned, analysed, designed, implemented, tested, deployed, and maintained. Different development approaches were compared, and the importance of gathering clear requirements before writing code was examined. On Wednesday, frontend and backend web development concepts were researched. The frontend was reviewed as the browser-facing layer responsible for layout, styling, and user interaction, whereas the backend was examined as the server-side layer responsible for business rules, authentication, API responses, and database operations. The request-response cycle between a web client and server was also traced to see how both layers work together in a complete web application.

On Thursday, HTML5 and CSS3 fundamentals were practised through structured coding exercises. Semantic elements such as headers, navigation bars, sections, lists, and footers were used to organise webpage content cleanly. CSS selectors, box-model properties (margins, padding, borders), fonts, colour palettes, and flexbox alignment were practised to control spacing and visual hierarchy without relying on inline styling.

Over the weekend, a personal portfolio webpage was developed from scratch using HTML and CSS as a practical assignment. Dedicated sections were arranged for a personal introduction, technical skills, education summary, and contact details, and a consistent visual theme was applied across the page. When the completed webpage was previewed in the browser on Sunday, a few spacing and alignment issues were noticed between the header navigation items and the skills cards, and minor overflow appeared on narrower window sizes. These layout problems were resolved by adjusting CSS box-sizing, flex wrapping, and container max-width rules, after which the webpage was re-tested until all sections rendered neatly. Through these activities, practical confidence in structured HTML/CSS development, browser inspection, and independent problem-solving was strengthened.

---

## WEEK NO: 02

- **For the Week Ending:** 06/12/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 30/11/2026 | Project requirements for **Ken's Collection POS (`cloth-pos`)** were reviewed with the supervisor, and the core shop modules were agreed upon. |
| **Tuesday** | 01/12/2026 | Technology choices were evaluated, and Laravel 11 and React + TypeScript (Vite) were selected; project folders were created and initialised in Git. |
| **Wednesday** | 02/12/2026 | Core database tables for categories, brands, products, variants, and stock movements were planned, and initial Laravel migrations were drafted. |
| **Thursday** | 03/12/2026 | Remaining tables for suppliers, purchase orders, customers, shifts, sales, returns, and audit logs were designed and executed in MySQL. |
| **Friday** | 04/12/2026 | **Office Holiday** |
| **Saturday** | 05/12/2026 | Initial paper wireframes were sketched for the POS Sell counter, Dashboard, Inventory, and Bills screens to guide frontend layout work. |
| **Sunday** | 06/12/2026 | **Company Leave** |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

During the second week of industrial training, the individual project **Ken's Collection POS (`cloth-pos`)** was formally scoped and planned with the supervisor. The business requirements of a single-branch retail clothing shop operating in Sri Lankan Rupees (LKR) without tax were discussed in detail. Core modules—including user roles, garment categories and brands, size-and-colour product variants, supplier purchasing, append-only stock ledger tracking, counter billing, cashier shifts, customer loyalty points, returns, bill voiding, audit logging, and reporting—were agreed upon for the main release.

On Tuesday, backend and frontend technology stacks were compared for maintainability, speed, and industry relevance. A Laravel 11 REST API (`server`) paired with a React + TypeScript + Vite + Tailwind CSS frontend (`client`) was selected, backed by a MySQL database running through XAMPP. Local PHP 8.2, Composer, and Node.js installations were verified, the workspace folders were created, and Git version control was initialised. During the first attempt to synchronise the repository with the remote host, a branch mismatch error occurred because an initial README commit already existed remotely. The issue was resolved by rebasing the local branch onto the remote history and pushing the initial project structure cleanly.

Mid-week, relational database design was carried out around two core reliability principles: storing all monetary values as integer cents (LKR × 100) to eliminate floating-point rounding errors, and maintaining stock exclusively through an append-only `stock_movements` ledger so every quantity change remains auditable. Laravel migrations were drafted for categories, brands, products, product variants, stock movements, suppliers, purchase orders, customers, shifts, sales, sale items, payments, returns, and audit logs. All migrations were executed in MySQL, and foreign-key constraints and indexes were inspected to verify referential integrity.

On Saturday, initial paper wireframes were sketched for the main counter billing screen, dashboard overview, inventory list, and bills history views before Sunday's company leave. Planning the navigation structure and checkout layout on paper allowed visual adjustments to be made quickly before writing React components. Overall, practical experience in requirement analysis, technology selection, relational database modelling, and Git troubleshooting was gained.

---

## WEEK NO: 03

- **For the Week Ending:** 13/12/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 07/12/2026 | Requirements for the Ken's Collection POS (`cloth-pos`) system were finalised, and the MySQL database design was mapped out across core modules. |
| **Tuesday** | 08/12/2026 | The Laravel 11 backend and React + TypeScript + Vite frontend projects were initialised, and MySQL database connectivity was configured. |
| **Wednesday** | 09/12/2026 | Laravel Sanctum and Spatie Permission were installed and configured with `admin`, `manager`, and `cashier` roles along with user migrations. |
| **Thursday** | 10/12/2026 | Authentication APIs (`/login`, `/logout`, `/me`, and password reset routes) were built with rate limiting and role-based route middleware. |
| **Friday** | 11/12/2026 | **Office Holiday** |
| **Saturday** | 12/12/2026 | The React login screen, Zustand auth store, and main navigation layout were created, hiding restricted menu items by user role. |
| **Sunday** | 13/12/2026 | Role-based access, login validation, and token handling were tested across all three roles, and progress was demonstrated to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The third week focused on establishing the application foundation, user authentication, and role-based access control for **Ken's Collection POS (`cloth-pos`)**. At the beginning of the week, the finalised module requirements and MySQL schema were reviewed across all tables, and the Laravel 11 backend (`server`) and React + TypeScript + Vite frontend (`client`) environments were configured to communicate over JSON REST endpoints using a Vite API proxy during development.

Authentication and authorisation were then implemented on the server. Laravel Sanctum was installed to issue bearer tokens for authenticated API requests, and the Spatie Permission package was integrated to manage three clearly separated staff roles: `admin`, `manager`, and `cashier`. User table migrations were extended with an `is_active` flag so deactivated staff members could be blocked from signing in without deleting their historical sales records. Endpoints for `/login`, `/logout`, `/me`, `/forgot-password`, and `/reset-password` were developed, and Laravel rate-limiting middleware (`throttle`) was applied to login and password-reset endpoints to protect against brute-force attempts.

On Saturday, the React login page, Axios HTTP client with bearer-token interceptors, Zustand authentication store, and shared application layout were built. Navigation links were grouped cleanly and filtered according to the signed-in user's role so cashiers saw only counter-related pages while managers and admins received catalogue, inventory, purchasing, reporting, and staff controls.

During end-to-end testing on Sunday, it was observed that hiding restricted links in the navigation menu alone would not prevent a cashier from typing a restricted URL directly or sending direct API requests. To close this gap, server-side `role:admin|manager` and `role:admin` route middleware groups were strictly enforced in `routes/api.php`, and a frontend `Guard` component was added to redirect unauthorised routes back to the dashboard. All three seeded demo accounts (`admin@kens.lk`, `manager@kens.lk`, and `cashier@kens.lk`) were verified for login, token persistence, logout, and 403/redirect enforcement, and the completed authentication milestone was demonstrated to the supervisor.

---

## WEEK NO: 04

- **For the Week Ending:** 20/12/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 14/12/2026 | Database migrations and REST APIs for clothing categories and brands were developed and restricted to `admin` and `manager` roles. |
| **Tuesday** | 15/12/2026 | Product and product-variant tables were created to support sizes, colours, SKUs, barcodes, and integer-cent cost and selling prices. |
| **Wednesday** | 16/12/2026 | Product CRUD endpoints and variant management logic were implemented, along with image URL support for products and variants. |
| **Thursday** | 17/12/2026 | Seeders were written for sample categories, brands, products, and variants, and API responses were verified for accuracy. |
| **Friday** | 18/12/2026 | **Office Holiday** |
| **Saturday** | 19/12/2026 | The React Catalog, Products, and Product Form pages were built with search, filtering, and multi-variant creation support. |
| **Sunday** | 20/12/2026 | Product creation, editing, and role restrictions were tested end-to-end, and the catalogue module was reviewed with the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The fourth week was dedicated to building the garment catalogue module of Ken's Collection POS. Because clothing items are stocked and sold across multiple combinations of sizes and colours, the catalogue was designed with a parent `products` table linked to `categories` and `brands`, paired with a child `product_variants` table storing individual SKUs, EAN-13 barcodes, sizes, colours, cost prices, selling prices, and reorder levels. All monetary fields were stored strictly as integer cents in MySQL and converted to LKR currency strings only in the React interface.

Category, brand, and product REST controllers were built under the `admin|manager` middleware group so cashiers could never create, modify, or delete catalogue entries. In `ProductVariant`, model lifecycle hooks were added to auto-generate unique SKUs and valid 13-digit EAN-13 barcodes whenever those fields were left blank during product creation. Image URL columns were also added to both products and individual variants so colour-specific product photographs could be displayed at the billing counter. Price changes on existing variants were automatically recorded in `audit_logs` with old and new values.

Database seeders (`CatalogSeeder` and `DemoSeeder`) were written to populate realistic clothing categories, brands, garments, and colour/size variants for testing. On Saturday, the React `Catalog.tsx`, `Products.tsx`, and `ProductForm.tsx` pages were developed using TanStack Query for caching and debounced search filtering by product name, SKU, or barcode.

During testing of `ProductForm.tsx`, a validation issue was encountered whenever an existing product with multiple variants was edited: Laravel rejected the save with a duplicate SKU/barcode error on unchanged variant rows. The validation rules in `ProductController` were updated to ignore each variant's own database ID (`Rule::unique(...)->ignore($id)`), and updating, adding, and soft-deleting variants were re-tested cleanly. Role restrictions were verified across all accounts, and the completed catalogue module was demonstrated to the supervisor.

---

## WEEK NO: 05

- **For the Week Ending:** 27/12/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 21/12/2026 | Supplier management migrations and CRUD APIs were built for maintaining vendor contact and supply records. |
| **Tuesday** | 22/12/2026 | Purchase order and purchase-order-item tables and APIs were developed to record ordered stock from suppliers. |
| **Wednesday** | 23/12/2026 | Purchase order receiving and cancellation endpoints were implemented, updating variant cost prices and stock movements atomically. |
| **Thursday** | 24/12/2026 | An append-only `stock_movements` ledger and manual stock adjustment API were created, blocking adjustments that would result in negative stock. |
| **Friday** | 25/12/2026 | **Office Holiday** |
| **Saturday** | 26/12/2026 | The React Purchasing and Inventory pages were developed to create/receive purchase orders, view stock on hand, and inspect movement history. |
| **Sunday** | 27/12/2026 | Stock-in, movement ledger totals, and negative-stock guards were tested thoroughly, and the module was demonstrated to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

Supplier purchasing and inventory traceability were implemented during the fifth week. Rather than keeping a single editable stock column that could be overwritten without explanation, stock control was built around an append-only `stock_movements` ledger where current stock on hand for any variant is calculated as the sum of its recorded movement quantities (`purchase`, `sale`, `return`, `void`, and `adjust`). Every movement line records the variant, quantity delta, reference entity, optional note, and the staff user responsible.

Supplier CRUD endpoints and purchase order tables (`purchase_orders` and `purchase_order_items`) were developed so managers and admins could record incoming garment orders from vendors. Purchase orders were structured around a clear lifecycle (`ordered` → `received` or `cancelled`). When a purchase order was marked as received, all database updates—changing the order status, inserting positive `purchase` rows into `stock_movements`, updating each variant's latest cost price, and writing an audit log entry—were wrapped in a single `DB::transaction` so partial stock updates could never occur.

For stock-count corrections and damaged goods, a manual stock adjustment endpoint (`POST /inventory/adjust`) was created with a mandatory reason field. Inside a transaction using `lockForUpdate()`, current stock is checked before applying the delta, and any reduction that would push stock below zero is rejected with a clear validation message.

On Saturday, the React `Purchasing.tsx` and `Inventory.tsx` pages were built with low-stock filtering, status badges, adjustment modals, and a paginated per-variant movement history modal. During testing, a logic flaw was discovered where cancelling an already received purchase order was still accepted by the API, which could misrepresent received inventory. A status guard was added in `PurchaseOrderController` to permit cancellation only while an order remains in `ordered` status. All purchasing, receiving, cancellation, and negative-stock checks were re-tested and presented to the supervisor.

---

## WEEK NO: 06

- **For the Week Ending:** 03/01/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 28/12/2026 | The `shifts` table and shift lifecycle APIs (`/shifts/current`, `/shifts/open`, `/shifts/close`) were developed for cashier register tracking. |
| **Tuesday** | 29/12/2026 | Shift closing calculations were implemented to compare counted cash against expected cash (`opening + cash sales - cash refunds`). |
| **Wednesday** | 30/12/2026 | POS-specific endpoints (`/pos/variants` and `/pos/categories`) were created to return fast, lightweight item data for the billing counter. |
| **Thursday** | 31/12/2026 | The React Shift page was built to handle opening cash entry, live shift payment totals, and end-of-shift cash reconciliation. |
| **Friday** | 01/01/2027 | **Office Holiday** |
| **Saturday** | 02/01/2027 | The initial React Sell screen and Zustand cart store were developed with category filters, product search, and barcode Enter-key scanning. |
| **Sunday** | 03/01/2027 | Shift opening/closing rules and POS item lookup were tested with cashier and manager accounts, and the work was reviewed by the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The sixth week connected backend inventory management to live retail counter operations by introducing cashier shift control and the initial POS selling interface. A `shifts` table and `ShiftController` / `ShiftService` layer were created so each cashier's working session could be tracked from opening cash float to closing cash count. Endpoints were built to fetch the active shift (`/shifts/current`), open a new shift (`/shifts/open`), and close an active shift (`/shifts/close`) while blocking a user from opening two concurrent shifts.

At shift close, `ShiftService` aggregates cash sales, card sales, bank transfers, and cash refunds recorded during that shift to compute the expected drawer cash (`opening_cash + cash_sales - cash_refunds`). The counted cash entered by the cashier is compared against the expected figure to record any overage or shortage difference, and the closing summary is logged in `audit_logs`.

To keep counter billing fast even with many clothing variants, dedicated lightweight endpoints (`/pos/variants` and `/pos/categories`) were developed. These endpoints return active sellable variants with live stock sums while hiding `cost_price` whenever the authenticated user has the `cashier` role. On the frontend, `Shift.tsx` was completed for cash drawer reconciliation, and the initial `Sell.tsx` workspace and Zustand `store/cart.ts` store were created with category filter pills, search input, colour swatches, size chips, and barcode `Enter`-key quick add.

During testing on Sunday, an usability problem was identified: a cashier could open the Sell screen and build a full cart without an open shift, only to be blocked with an error at checkout. A shift status check was added directly at the entry of `Sell.tsx` so cashiers are prompted to enter opening cash and start a shift before scanning items. Barcode scanning via keyboard `Enter` and stock-limit cart checks were verified with cashier and manager accounts, and the week's progress was demonstrated to the supervisor.

---

## WEEK NO: 07

- **For the Week Ending:** 10/01/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 04/01/2027 | Sales, sale-item, and payment migrations were created with snapshot columns for product name, size, color, price, and cost. |
| **Tuesday** | 05/01/2027 | The checkout API (`POST /sales`) was developed inside a single database transaction using row-level locks on product variants. |
| **Wednesday** | 06/01/2027 | Server-side discount limits were enforced, restricting cashiers to a maximum 10% bill discount while permitting higher discounts for managers and admins. |
| **Thursday** | 07/01/2027 | Split-payment support (cash, card, and bank transfer) and change calculation were implemented and validated on the server. |
| **Friday** | 08/01/2027 | **Office Holiday** |
| **Saturday** | 09/01/2027 | The React Sell screen was completed with quantity controls, stock-limit checks, discount input, and a split-payment checkout modal. |
| **Sunday** | 10/01/2027 | **Special Holiday** |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

Core counter checkout processing was engineered during the seventh week. Sales tables (`sales`, `sale_items`, and `payments`) were created so that every billed line stores an immutable snapshot of the garment's name, size, colour, SKU, unit selling price, and unit cost price. This guarantees that historical bills and profit reports remain accurate even if catalogue prices or product names are changed later.

To eliminate client-side tampering and race conditions, all pricing, stock checks, discount validation, and totals were calculated exclusively on the server inside `SaleService::complete()`. The entire checkout flow—validating stock, generating sequential daily invoice numbers (`KC-YYYYMMDD-NNNN`), saving the sale header, line items, and payments, and writing negative `sale` rows into `stock_movements`—was executed inside a single database transaction. Row-level locking (`lockForUpdate()`) was applied to the selected `product_variants` rows so two cashiers billing simultaneously cannot sell the last remaining piece of a size.

Role-aware discount rules were enforced on the backend: cashiers are restricted to a maximum combined discount of 10% of the gross bill total, whereas managers and admins are permitted higher discounts. Split-payment logic was also implemented across cash, card, and bank transfer, validating that total tendered funds cover the bill total and that any returned change is deducted strictly from the cash portion so drawer cash totals remain accurate.

On Saturday, the React `Sell.tsx` cart panel and payment modal were completed with quantity increment/decrement buttons, line and bill discount inputs, stock-limit feedback, and live change/balance calculation. While testing discount validation, it was noticed that cashiers entering a discount over 10% received an unclear generic failure message. Specific validation error messages were returned from `SaleService` and displayed cleanly inside the checkout modal via `ErrorBox`. Because Sunday was a special holiday, receipt printing and bill holding were scheduled for Week 08.

---

## WEEK NO: 08

- **For the Week Ending:** 17/01/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 11/01/2027 | Server-side bill holding and recalling APIs (`/sales/hold`, `/sales/held`, and discard endpoints) were developed to park unfinished carts. |
| **Tuesday** | 12/01/2027 | An 80 mm thermal receipt layout (`Receipt.tsx`) was created in React for printing completed bills and duplicate copies. |
| **Wednesday** | 13/01/2027 | The Bills history page (`Bills.tsx`) and sale listing/detail APIs were built with search, filters, and role-scoped visibility for cashiers. |
| **Thursday** | 14/01/2027 | Return migrations (`sale_returns`, `sale_return_items`) and return processing APIs were implemented with sold-quantity validation. |
| **Friday** | 15/01/2027 | **Office Holiday** |
| **Saturday** | 16/01/2027 | Return workflows were integrated into the Bills page, allowing refund method selection and optional stock restoration per returned item. |
| **Sunday** | 17/01/2027 | Hold/recall, 80 mm receipt printing, and partial/full item returns were tested, and the completed features were shown to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The eighth week covered everyday retail counter workflows that follow checkout: holding unfinished bills, thermal receipt printing, bill history lookup, and customer item returns. Server-side bill holding (`/sales/hold`, `/sales/held`, `/sales/held/{sale}`, and discard) was built so a cashier can park a customer's cart when they step away to check another size, serve the next shopper, and recall the held cart with live stock validation.

During API routing setup, a 404 model-binding conflict occurred whenever `GET /api/sales/held` was requested because Laravel matched the word `held` against the dynamic `/sales/{sale}` route parameter. The held-bill routes were moved above `/sales/{sale}` in `server/routes/api.php`, which resolved the routing conflict immediately.

For printing, a dedicated `Receipt.tsx` component styled for 80 mm thermal paper was created, paired with `@media print` CSS rules that hide the surrounding application UI and print only the `#receipt` block. The receipt displays shop header information, bill number, timestamp, cashier name, itemised garments, discounts, payment breakdown, and change returned. The `Bills.tsx` page was also built with invoice search, status filters, date-range filters, and role scoping so cashiers view only their own bills while managers and admins inspect all shop bills.

Return processing was then implemented through `ReturnController` and the `sale_returns` / `sale_return_items` tables. When items are returned against a completed bill within the allowed return window, the server locks the sale and line items, verifies that returned quantities never exceed `sold_qty - already_returned_qty`, records the chosen refund method (`cash`, `card`, or `bank`), optionally writes positive `return` rows back into `stock_movements` for resellable items, and logs the return in `audit_logs`. All hold/recall, print preview, and partial/full return flows were tested and demonstrated to the supervisor.

---

## WEEK NO: 09

- **For the Week Ending:** 24/01/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 18/01/2027 | A campus meeting was attended to discuss marketing activities, updated campus rules, and project progress with the supervisor. |
| **Tuesday** | 19/01/2027 | Manager/admin-only bill voiding (`POST /sales/{sale}/void`) was implemented to reverse stock and block voiding on bills with existing returns. |
| **Wednesday** | 20/01/2027 | Customer management APIs and loyalty point logic (1 point earned per LKR 100 spent; 1 point = LKR 1 redeemed) were developed. |
| **Thursday** | 21/01/2027 | Customer point earning and redemption were integrated into the checkout transaction so balances update atomically with each sale. |
| **Friday** | 22/01/2027 | **Office Holiday** |
| **Saturday** | 23/01/2027 | The React Customers page (`Customers.tsx`) and in-POS customer lookup/quick-add modal were built and connected to the API. |
| **Sunday** | 24/01/2027 | Bill voiding rules, loyalty point calculations, and customer screens were tested, and progress was demonstrated to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The ninth week opened on Monday with a general campus meeting covering marketing activities, updated campus rules, and an individual milestone review with the supervisor. Following the review, work resumed on two important retail controls: bill voiding and customer loyalty management.

On Tuesday, bill voiding (`POST /sales/{sale}/void`) was implemented strictly under `admin|manager` role middleware with a mandatory reason note. Inside `SaleService::void()`, the sale row is locked, status is verified as `completed`, and voiding is blocked if any return records already exist against that bill so inventory and refund totals cannot be double-reversed. For eligible bills, positive `void` entries are written to `stock_movements` to restore all sold quantities, earned/used customer loyalty points are reversed, the bill is marked `voided`, and an audit log record is created.

Customer management APIs and loyalty rules were then developed. Customers are tracked by unique phone number so returning shoppers can be found quickly at the counter. Loyalty rules were configured at 1 point earned for every LKR 100 spent (`10,000` cents) and 1 point redeemable as LKR 1 (`100` cents) toward future bills. Point earning and redemption were integrated inside the same database transaction as `SaleService::complete()` using `Customer::lockForUpdate()`.

During testing on Thursday, a calculation edge case was identified where redeeming points reduced the net payable bill total, which needed to be reflected before calculating newly earned points on the same transaction. The checkout calculation was adjusted so earned points are computed strictly on the final net total after discounts and redeemed points, and balances are prevented from going negative on voids or returns. On Saturday, `Customers.tsx` and the in-POS customer picker/quick-add modal were completed, and all voiding and loyalty flows were tested and demonstrated to the supervisor on Sunday.

---

## WEEK NO: 10

- **For the Week Ending:** 31/01/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 25/01/2027 | Dashboard APIs and `Dashboard.tsx` were built to display today's sales summary and a 7-day sales trend chart. |
| **Tuesday** | 26/01/2027 | Sales, product performance, and stock valuation reports were developed with CSV export support in `Reports.tsx`. |
| **Wednesday** | 27/01/2027 | Admin-only Staff management (`Staff.tsx`) and Audit Log (`AuditLogController`) features were implemented to track critical actions and manage accounts. |
| **Thursday** | 28/01/2027 | Responsive mobile layouts—including slide-out navigation and cart drawers—were refined across all React pages using the shop's purple palette. |
| **Friday** | 29/01/2027 | **Office Holiday** |
| **Saturday** | 30/01/2027 | Documentation (`ARCHITECTURE.md` and `TEST-CHECKLIST.md`) was completed, and full manual testing was carried out on a fresh seeded database. |
| **Sunday** | 31/01/2027 | The production TypeScript and Vite build (`tsc --noEmit && vite build`) was verified without errors, and the completed POS system was presented to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The tenth week brought together management reporting, administration screens, responsive polish, and full system verification. On Monday, `ReportController@dashboard` and `Dashboard.tsx` were developed to display today's sales total, bill count, items sold, profit (visible only to managers and admins), low-stock alerts, recent bills, and a 7-day bar chart. Cashiers were scoped to view only their own daily performance.

On Tuesday, three dedicated reporting endpoints (`/reports/sales`, `/reports/products`, and `/reports/stock`) and `Reports.tsx` were built with date-range pickers, payment method breakdowns, cashier totals, best-selling garments, and stock valuation at both cost and retail prices. A client-side CSV export utility (`downloadCSV`) with UTF-8 BOM support was added so reports open cleanly in Microsoft Excel without character issues.

On Wednesday, admin-only Staff management (`UserController` and `Staff.tsx`) and backend Audit Log endpoints (`AuditLogController`) were completed. Admins can create new staff accounts, assign roles, reset details, and deactivate former employees so their login is immediately blocked while preserving historical sales attribution. Critical actions—including price changes, stock adjustments, bill voids, returns, purchase orders, shift closings, and staff changes—were logged through a central `Audit::log()` helper.

On Thursday, responsive testing at phone and tablet widths revealed horizontal overflow on wide admin tables and the POS cart panel. Slide-out drawers were implemented for mobile navigation and the POS cart, and data tables were wrapped in scrollable containers. Over the weekend, `ARCHITECTURE.md` and `TEST-CHECKLIST.md` were written, `php artisan migrate:fresh --seed` was executed to verify every manual test case on a clean database, `tsc --noEmit && vite build` passed with zero errors, and the completed POS milestone was demonstrated to the supervisor.

---

## WEEK NO: 11

- **For the Week Ending:** 07/02/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 01/02/2027 | Existing backend audit-log APIs (`/audit-logs` and `/audit-logs/actions`) were reviewed, and requirements for an admin Audit Log screen were outlined. |
| **Tuesday** | 02/02/2027 | The React `AuditLogs.tsx` page was built with search, action-type filtering, date-range filters, pagination, and metadata display. |
| **Wednesday** | 03/02/2027 | An A4 clothing hang-tag and barcode label printing design was planned to complement the existing 80 mm thermal receipt print layout. |
| **Thursday** | 04/02/2027 | The `BarcodeLabels.tsx` page was developed using `/pos/variants`, allowing staff to search items and build a custom-quantity print queue. |
| **Friday** | 05/02/2027 | **Office Holiday** |
| **Saturday** | 06/02/2027 | Both `/labels` and `/audit-logs` routes were registered in `App.tsx` and `Layout.tsx` under role-based navigation groups. |
| **Sunday** | 07/02/2027 | Audit filtering, A4 label sheet generation, and role visibility were tested and demonstrated to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

During the eleventh week, two high-value operational screens were built to complete the administrative side of Ken's Collection POS. Although the Laravel backend already persisted sensitive shop events in `audit_logs` and exposed `/audit-logs` and `/audit-logs/actions`, a dedicated frontend viewer had not yet been created. On Monday and Tuesday, `AuditLogs.tsx` was developed for the `admin` role, providing description search, an action-type dropdown populated dynamically from the backend, `from` and `to` date filters, pagination, and formatted metadata previews so the owner can inspect before-and-after values for price updates or stock adjustments.

Mid-week, an A4 clothing hang-tag and barcode label printing workflow was designed to help staff tag newly received garments for quick barcode scanning at checkout. On Thursday, `BarcodeLabels.tsx` was built using the existing `/pos/variants` endpoint, enabling managers and admins to search products by name, SKU, or barcode, add variants to a print queue, adjust tag quantities per item, and generate a clean 3-column A4 printable sheet displaying the shop header, product name, size/colour, barcode, SKU, and LKR selling price.

A notable technical conflict was identified during print implementation: `client/src/index.css` already defined a global `@media print` block with `@page { size: 80mm auto; margin: 0; }` dedicated to `#receipt` thermal printing. Adding A4 `@page` rules directly to the same stylesheet would have broken 80 mm receipt printing. This problem was solved by rendering the A4 hang-tag grid inside a dedicated popup print window with isolated `@page { size: A4; margin: 10mm; }` CSS and HTML-escaped text fields.

On Saturday, `/labels` (under the Store menu for `admin|manager`) and `/audit-logs` (under the Manage menu for `admin` only) were wired into `Layout.tsx` and `App.tsx`. On Sunday, role guards, audit filtering, and A4 label print previews were verified across all user roles and demonstrated to the supervisor.

---

## WEEK NO: 12

- **For the Week Ending:** 14/02/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 08/02/2027 | `phpunit.xml` was configured to use in-memory SQLite (`:memory:`) so automated tests could run without affecting the local MySQL database. |
| **Tuesday** | 09/02/2027 | Feature tests were written in `PosWorkflowTest.php` to verify login validation and `admin`, `manager`, and `cashier` route permissions. |
| **Wednesday** | 10/02/2027 | Automated tests were added for inventory adjustments, confirming that reductions below zero stock are rejected. |
| **Thursday** | 11/02/2027 | Checkout tests were implemented covering open-shift enforcement, the 10% cashier discount limit, split payments, and loyalty point accrual. |
| **Friday** | 12/02/2027 | **Office Holiday** |
| **Saturday** | 13/02/2027 | Return and bill-voiding tests were written to verify over-return rejection, stock restoration, and blocking voids on returned bills. |
| **Sunday** | 14/02/2027 | Test failures caused by seeded migration data and report date filters were resolved, and all 6 tests passed (`php artisan test`). |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The twelfth week focused on automated backend regression testing to verify that critical POS business rules remain protected as the system grows. On Monday, the PHP environment was checked to confirm `pdo_sqlite` availability, and `server/phpunit.xml` was updated to run the PHPUnit suite against an isolated in-memory SQLite database (`:memory:`). This ensured that Laravel's `RefreshDatabase` trait could migrate and test on a clean database every run without ever touching or erasing the local MySQL development database.

From Tuesday to Saturday, a comprehensive feature test suite was authored in `server/tests/Feature/PosWorkflowTest.php`. Automated test cases were written to verify login failure on incorrect passwords, successful Sanctum login responses, strict Spatie role enforcement across `admin`, `manager`, and `cashier` accounts, rejection of negative-stock inventory adjustments, mandatory open-shift checks prior to selling, the 10% cashier discount limit versus manager override, oversell rejection above available stock, split-payment checkout (`cash + card`), customer loyalty point earning, over-return rejection, stock restoration on restocked returns, and blocking bill voids when returns already exist.

Two real failures surfaced when `php artisan test` was first executed. First, a `UniqueConstraintViolationException` occurred on `categories.name` because an earlier data migration already seeded default clothing categories before the test's `setUp()` method ran; this was fixed by switching test fixtures to `firstOrCreate()` with unique test SKUs and barcodes. Second, the manager's `/api/reports/sales` access test returned HTTP 422 instead of 200 because `from` and `to` date query parameters were required by the report validator; passing explicit date parameters resolved the failure. By Sunday, all 6 tests (38 assertions) executed cleanly in under three seconds, strengthening confidence in the backend API.

---

## WEEK NO: 13

- **For the Week Ending:** 21/02/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 15/02/2027 | TypeScript strict type-checking (`tsc --noEmit`) was run across the updated React client to inspect component prop and helper usage. |
| **Tuesday** | 16/02/2027 | Type mismatches in `AuditLogs.tsx` and `BarcodeLabels.tsx` were corrected, and the Vite production bundle was built cleanly. |
| **Wednesday** | 17/02/2027 | End-to-end verification was carried out across the new label printing, audit log filtering, and existing POS checkout flows. |
| **Thursday** | 18/02/2027 | Architecture notes and manual test checklists were reviewed to ensure full alignment with all implemented features for viva evaluation. |
| **Friday** | 19/02/2027 | **Office Holiday** |
| **Saturday** | 20/02/2027 | Final backend tests (`php artisan test`) and frontend production build (`npm run build`) were re-executed after all edits. |
| **Sunday** | 21/02/2027 | The complete 3-month Ken's Collection POS (`cloth-pos`) system and training documentation were presented to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

In the final week of the three-month industrial training period, full-stack integration checks, production build verification, and viva preparation were carried out. On Monday, strict TypeScript compilation (`tsc --noEmit`) was run across the entire React client to verify type safety after adding the new administrative pages.

Three TypeScript compilation errors were reported and resolved on Tuesday: a missing required `tone` prop on the shared `Badge` component inside `AuditLogs.tsx`, an incorrect currency formatting helper import (`fmtLkr` instead of `formatLKR`) in `BarcodeLabels.tsx`, and a `right` prop passed to `PageHeader` where the component expected `action`. Once each mismatch was aligned with the shared component definitions, `npm run build` (`tsc --noEmit && vite build`) completed cleanly with 174 transformed modules and zero errors.

On Wednesday and Thursday, full end-to-end verification was performed across both layers alongside `ARCHITECTURE.md` and `TEST-CHECKLIST.md`. Key architectural guarantees—integer-cent LKR money storage, append-only `stock_movements` ledger, row-locked single-transaction checkout, immutable bill snapshots, role-based server middleware, audit trails, thermal receipt printing, and A4 hang-tag printing—were cross-checked against the running application so every detail could be explained clearly during viva evaluation.

On Saturday, final regression runs were executed on both `php artisan test` (6 tests, 38 assertions passing) and `npm run build` (zero errors). On Sunday, the complete three-month **Ken's Collection POS (`cloth-pos`)** system and all accompanying documentation were presented to the supervisor, concluding the industrial training project successfully.

---

### SUGGESTED SCREENSHOT / SKETCH
- Screenshots of the Ken's Collection POS Login screen, Sell counter with 80 mm receipt preview, A4 Barcode Label print sheet, Audit Log viewer, Inventory movement history, Reports CSV export view, and Shift closing summary.

- **Signature of Trainee:** ____________________________________
- **Remarks and Certification by the Engineer / T.O:** ____________________________________
