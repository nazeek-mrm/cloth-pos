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

During the first week of training at NTC Lanka Campus (PVT) LTD, basic workplace practices and web development fundamentals were covered through orientation, self-study, and practical work. Initially, the office environment was introduced, and company rules, attendance procedures, and training diary expectations were explained.

Next, the software development life cycle (SDLC) was studied to understand how software moves through planning, design, coding, testing, and maintenance. Frontend and backend web development concepts were also compared—examining how browser interfaces handle user interaction while the server side manages logic, security, and database requests.

HTML5 semantic tags and CSS3 styling rules (selectors, margins, padding, colours, and flexbox) were then practised through small layout exercises. Afterward, a personal portfolio webpage was built with profile, skills, and contact sections. During browser testing, minor spacing and alignment issues were noticed between sections on narrower screens. These were fixed by adjusting CSS box-model and flex properties, and the page was re-checked until it rendered cleanly.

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

During the second week, the **Ken's Collection POS (`cloth-pos`)** project was scoped with the supervisor. Core retail modules—including counter billing, shift control, garment variants, supplier purchasing, stock ledger tracking, customer loyalty, returns, and reporting—were agreed upon for a clothing shop operating in LKR without tax.

After comparing stack options, a Laravel 11 REST API (`server`) and a React + TypeScript + Tailwind CSS frontend (`client`) were selected with MySQL via XAMPP. Project folders were created, local tools were verified, and Git was initialised. When pushing the first commit, a remote branch mismatch error occurred because an initial README already existed remotely; the local branch was rebased onto the remote history and pushed cleanly.

Database planning was then completed around two rules: storing all prices as integer cents and tracking stock through an append-only `stock_movements` ledger. All migrations were written and run in MySQL, foreign keys were checked, and initial paper wireframes were sketched for the Sell counter, Dashboard, Inventory, and Bills screens.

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

The third week focused on setting up the application foundation, authentication, and role-based access control for **Ken's Collection POS (`cloth-pos`)**. The MySQL database design was finalised across all core modules, and the Laravel 11 backend and React + TypeScript + Vite frontend were connected via a local API proxy.

Laravel Sanctum was configured for token-based authentication, and Spatie Permission was integrated with `admin`, `manager`, and `cashier` roles. An `is_active` flag was added to users so inactive staff could be blocked without losing sales history. Endpoints for `/login`, `/logout`, `/me`, and password reset were built with throttling middleware to prevent repeated failed attempts.

On the frontend, the login screen, Zustand auth store, and main navigation layout were developed with role-filtered menus. During testing, it was noticed that hiding links alone did not stop direct URL or API access by cashiers. Server-side `role` middleware groups and frontend route guards were therefore enforced. All three seeded accounts were verified, and the progress was demonstrated to the supervisor.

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

The fourth week focused on building the clothing product catalogue. Because garments are sold in multiple sizes and colours, a parent `products` table linked to `categories` and `brands` was paired with a `product_variants` table holding SKUs, EAN-13 barcodes, sizes, colours, cost prices, selling prices, and reorder levels. All prices were stored as integer cents in MySQL and formatted as LKR only in the browser.

Category, brand, and product APIs were restricted under `admin|manager` middleware so cashiers could not alter catalogue records. Automatic SKU and EAN-13 barcode generation was added for blank fields, image URL columns were included for products and variants, and variant price changes were recorded in `audit_logs`.

Database seeders were created for realistic clothing items, and the React Catalog, Products, and Product Form pages were built using TanStack Query. During testing, editing a product with multiple variants triggered duplicate SKU validation errors on unchanged rows. Validation rules were updated to ignore each variant's own ID during updates, and the completed catalogue was verified and demonstrated to the supervisor.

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

Supplier purchasing and inventory control were developed during the fifth week. Instead of an editable stock column, an append-only `stock_movements` ledger was implemented so current stock on hand is always derived from the sum of recorded movements (`purchase`, `sale`, `return`, `void`, and `adjust`).

Supplier CRUD and purchase order endpoints (`ordered` → `received` or `cancelled`) were created for managers and admins. Receiving a purchase order was wrapped in a database transaction to record incoming `stock_movements`, update variant cost prices, and log the event atomically. Manual stock adjustments were also added with mandatory reasons, row locking, and validation rejecting any change that would push stock below zero.

In React, the Purchasing and Inventory screens were built with status badges, low-stock filtering, adjustment modals, and per-variant movement history. During testing, cancelling an already received purchase order was still accepted by the API. A status guard was added to allow cancellation only while an order remains in `ordered` status. All purchasing and stock flows were re-tested and presented to the supervisor.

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

The sixth week connected inventory control with counter billing by adding shift management and the initial POS workspace. A `shifts` table and lifecycle endpoints (`/shifts/current`, `/shifts/open`, `/shifts/close`) were built to track each cashier's drawer from opening float to closing cash count. Expected cash (`opening + cash sales - cash refunds`) was compared with counted cash to record variances and log shift closures.

Dedicated POS endpoints (`/pos/variants` and `/pos/categories`) were created to deliver fast, lightweight item data while hiding `cost_price` from cashiers. On the frontend, `Shift.tsx` was completed for cash reconciliation, and the initial `Sell.tsx` screen and Zustand cart store were built with category filters, search, colour/size selection, and barcode `Enter`-key scanning.

During testing, it was noticed that cashiers could add items to the cart without an open shift and only encounter an error at checkout. A shift check was added at the entry of `Sell.tsx` to prompt for opening cash before billing. Shift rules and barcode lookups were verified and demonstrated to the supervisor.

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

Core counter checkout functionality was built during the seventh week. Sales tables (`sales`, `sale_items`, and `payments`) were created with immutable snapshot columns (product name, size, colour, SKU, unit price, and unit cost) so past bills and profit figures remain accurate even if catalogue prices change later.

All pricing, stock validation, discount checks, and totals were calculated on the server inside `SaleService::complete()`. Saving the sale header, line snapshots, payment rows, sequential invoice number, and negative `stock_movements` entries was wrapped in one database transaction using `lockForUpdate()` on variant rows to prevent concurrent overselling. Cashiers were restricted to a maximum 10% discount while managers and admins were allowed higher discounts, and split payments across cash, card, and bank transfer were validated so change is deducted only from cash.

On the frontend, `Sell.tsx` was completed with quantity controls, stock-limit checks, discount inputs, and a checkout modal. While testing discount rules, cashiers exceeding 10% initially saw a generic error; clear role-aware validation messages were added to both the API and checkout modal. Receipt printing and bill holding were scheduled for the following week due to the special holiday.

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

The eighth week covered bill parking, thermal receipt printing, bill history, and item returns. Server-side bill holding (`/sales/hold`, `/sales/held`, and discard) was implemented so cashiers could park unfinished carts and recall them later with fresh stock checks. During routing setup, a 404 model-binding error occurred because `/sales/held` was matched by `/sales/{sale}`. Moving the held-bill routes above `/sales/{sale}` in `routes/api.php` resolved the issue immediately.

For printing, `Receipt.tsx` was built for 80 mm thermal paper with `@media print` rules isolating `#receipt` to display shop details, bill number, itemised lines, discounts, payments, and change. `Bills.tsx` was also developed with search, status and date filters, and role scoping so cashiers view only their own bills while managers and admins view all bills.

Return processing was added via `ReturnController` and `sale_returns` / `sale_return_items` tables. Validation blocked returning more than the remaining sold quantity, allowed selecting the refund method (`cash`, `card`, or `bank`), optionally restored resellable items to `stock_movements`, and logged each return in `audit_logs`. All workflows were tested and demonstrated to the supervisor.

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

The ninth week began with a general campus meeting covering marketing activities, updated campus rules, and a project progress review with the supervisor. Afterward, bill voiding and customer loyalty features were implemented.

Bill voiding (`POST /sales/{sale}/void`) was restricted to `manager` and `admin` roles with a required reason. Inside a locked transaction, voiding restores sold quantities via positive `void` entries in `stock_movements`, reverses loyalty points, marks the bill `voided`, and logs an audit entry. Validation was added to reject voiding any bill that already has recorded returns.

Customer management and loyalty points (1 point earned per LKR 100 spent; 1 point = LKR 1 redeemed) were integrated into `SaleService::complete()`. During testing, an edge case was found where redeeming points reduced the payable total, requiring newly earned points to be calculated afterward. The server calculation was updated to compute earned points on the net paid total while preventing negative balances. `Customers.tsx` and the in-POS customer picker were completed, tested, and demonstrated to the supervisor.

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

The tenth week combined reporting, administration, responsive layout polish, and full verification. `ReportController@dashboard` and `Dashboard.tsx` were created to display daily sales totals, bill counts, items sold, profit (for managers and admins), low-stock alerts, recent bills, and a 7-day trend chart. Dedicated endpoints and `Reports.tsx` were also built for daily sales, best-selling products, and stock valuation with UTF-8 CSV exports.

Admin-only Staff management (`Staff.tsx`) and backend Audit Log endpoints (`AuditLogController`) were completed so owners can add or deactivate staff accounts and track sensitive actions such as price updates, adjustments, voids, returns, and purchase orders.

During phone-width testing, wide admin tables and the POS cart panel overflowed horizontally. Slide-out drawers were added for mobile navigation and the cart, and tables were placed in scrollable containers. Finally, `ARCHITECTURE.md` and `TEST-CHECKLIST.md` were documented, every checklist item was verified after `php artisan migrate:fresh --seed`, the TypeScript and Vite production build succeeded without errors, and the POS milestone was demonstrated to the supervisor.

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

During the eleventh week, two operational interfaces were added to complete the administrative side of Ken's Collection POS. Although the Laravel backend already logged critical events via `/audit-logs` and `/audit-logs/actions`, no frontend viewer existed yet. The admin-only `AuditLogs.tsx` page was therefore built with description search, action-type filtering, date-range filters, pagination, and metadata previews.

In parallel, `BarcodeLabels.tsx` was created for managers and admins using `/pos/variants` so staff could search clothing items, choose custom tag quantities, and print 3-column A4 hang-tag sheets showing the shop name, garment title, size/colour, SKU, barcode, and LKR selling price.

Because `index.css` already defined an 80 mm `@page` rule for `#receipt`, adding global A4 print styles would have broken thermal receipt printing. This conflict was avoided by rendering the A4 hang-tag grid inside a dedicated print window with isolated `@page { size: A4; margin: 10mm; }` CSS. Both `/labels` and `/audit-logs` were registered under role-based navigation, verified across accounts, and demonstrated to the supervisor.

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

The twelfth week focused on automated backend testing to protect core POS business rules against regressions. First, `server/phpunit.xml` was configured to use in-memory SQLite (`:memory:`) so `RefreshDatabase` could run cleanly in isolation without altering the local MySQL database.

A feature test suite was then created in `server/tests/Feature/PosWorkflowTest.php`. Test cases were written for Sanctum login validation, Spatie role restrictions across all three roles, negative-stock adjustment rejection, open-shift checks, the 10% cashier discount limit, split-payment checkout, loyalty point earning, over-return rejection, stock restoration, and blocking bill voids when returns exist.

Two issues were encountered during initial runs. First, a unique constraint failure occurred on `categories.name` because an earlier data migration already seeded sample categories; switching test setup to `firstOrCreate()` with unique SKUs fixed it. Second, the `/api/reports/sales` check returned HTTP 422 because `from` and `to` parameters were required; supplying date parameters resolved it. Afterward, all 6 tests (38 assertions) passed cleanly.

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

In the final week of the three-month training period, full-stack integration, build checks, and viva preparation were completed. When strict TypeScript checking (`tsc --noEmit`) was run on the React client, three errors appeared in the new pages: a missing `tone` prop on `Badge` in `AuditLogs.tsx`, an incorrect `fmtLkr` import instead of `formatLKR`, and a `right` prop passed instead of `action` to `PageHeader` in `BarcodeLabels.tsx`. Each mismatch was fixed, and `npm run build` bundled 174 modules with zero errors.

Final verification was then performed across both layers. All 6 backend tests (38 assertions) passed via `php artisan test`, and `ARCHITECTURE.md` and `TEST-CHECKLIST.md` were reviewed against the live system to confirm every rule was demonstrable. The finished **Ken's Collection POS (`cloth-pos`)** system and training documentation were presented to the supervisor, concluding the three-month industrial training project.

---

### SUGGESTED SCREENSHOT / SKETCH
- Screenshots of the Ken's Collection POS Login screen, Sell counter with 80 mm receipt preview, A4 Barcode Label print sheet, Audit Log viewer, Inventory movement history, Reports CSV export view, and Shift closing summary.

- **Signature of Trainee:** ____________________________________
- **Remarks and Certification by the Engineer / T.O:** ____________________________________
