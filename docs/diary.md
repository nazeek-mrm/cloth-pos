# NATIONAL APPRENTICE AND INDUSTRIAL TRAINING AUTHORITY (NAITA)
## DAILY DIARY – UNDERGRADUATE / DIPLOMA INDUSTRIAL TRAINING

---

## WEEK NO: 01

- **For the Week Ending:** ____________________________
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | __________ | An introduction to NTC Lanka Campus (PVT) LTD was attended, and workplace rules, daily routines, and industrial training expectations were reviewed. |
| **Tuesday** | __________ | The software development life cycle (SDLC) was studied independently, covering requirement gathering, system design, coding, testing, and maintenance. |
| **Wednesday** | __________ | Core concepts of frontend and backend web development were researched, focusing on how client interfaces communicate with server-side logic and databases. |
| **Thursday** | __________ | Fundamental HTML5 elements and CSS3 styling rules were practised through small layout exercises to understand page structure and visual formatting. |
| **Friday** | __________ | **Office Holiday** |
| **Saturday** | __________ | A basic personal portfolio webpage was built using HTML and CSS as a hands-on exercise, organising sections for an introduction, skills, and contact details. |
| **Sunday** | __________ | The completed portfolio page was checked in the browser, alignment and styling issues were corrected, and the layout was refined for cleaner presentation. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

During the opening week of industrial training at NTC Lanka Campus (PVT) LTD, foundational workplace and web development concepts were covered through orientation, self-study, and practical exercises. On the first day, the office environment was introduced, and company guidelines, attendance expectations, and general training procedures were explained.

Next, the software development life cycle was reviewed to understand how real-world applications move from initial planning and design to implementation, testing, and ongoing support. Attention was also given to how frontend and backend layers are separated in modern web systems—where the frontend handles user interaction in the browser and the backend manages business rules, security, and database operations.

Later in the week, HTML and CSS fundamentals were practised by creating structured pages with semantic tags, spacing, typography, and colour rules. As a practical assignment, a personal portfolio website was designed and coded from scratch. When the page was previewed in the browser, minor spacing and alignment inconsistencies were noticed between sections. These layout problems were fixed by adjusting CSS box-model properties and flex alignment, and the page was re-tested until it rendered cleanly. Overall, a solid foundation in structured web design and self-directed troubleshooting was established.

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

During the second week of industrial training, the **Ken's Collection POS (`cloth-pos`)** project was formally scoped with the supervisor. Core retail modules—covering counter billing, shift control, product variants, supplier purchasing, stock ledger tracking, customer loyalty, returns, and reporting—were finalised for a single-shop clothing store operating in LKR without tax.

After comparing stack options, a Laravel 11 REST API (`server`) and a React + TypeScript + Tailwind CSS frontend (`client`) were selected. The workspace folders were created, local XAMPP MySQL and PHP 8.2/Node environments were verified, and the project was initialised under Git version control. While syncing the initial commit with the remote repository, a branch mismatch error occurred because an initial README commit already existed remotely; the local branch was rebased onto the remote history and pushed cleanly.

Database planning was then carried out around two reliability rules: storing all prices in integer cents and tracking inventory through an append-only `stock_movements` ledger. Migrations covering users, roles, catalog items, purchasing, shifts, sales, returns, and audit logs were written and run in MySQL, and foreign-key relationships were verified. On Saturday, rough wireframes were drawn for the POS Sell screen and admin views before Sunday's company leave.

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

Individual project work was started on **Ken's Collection POS (`cloth-pos`)**, a point-of-sale and inventory system tailored for a clothing retail shop operating in LKR without tax. During the planning phase, key operational rules were defined—such as storing all monetary values as integer cents to avoid floating-point rounding errors and maintaining stock as an append-only ledger. A clean workspace structure was set up with a Laravel 11 REST API (`server`) and a React + TypeScript + Tailwind CSS v4 frontend (`client`).

Authentication and access control were implemented first. Laravel Sanctum was configured for token-based API authentication, and the Spatie Permission package was integrated to manage three distinct roles: `admin`, `manager`, and `cashier`. Login, logout, current-user, and password reset endpoints were created, and throttling middleware was applied to login and reset routes to protect against repeated failed attempts.

On the frontend, the login page and shared application shell were built using React Router and Zustand for auth state persistence. While testing route protection, it was noticed that hiding links in the sidebar alone would not stop direct URL or API access by a cashier. Server-side `role` middleware was therefore enforced on protected API route groups, and frontend route guards were added to redirect unauthorised users back to the dashboard. All authentication flows and role restrictions were verified with seeded demo accounts, and the initial setup was presented to the supervisor.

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

This week was focused on building the clothing product catalogue. Because garments are sold in multiple sizes and colours, the database was structured with a parent `products` table linked to `categories` and `brands`, and a child `product_variants` table holding individual SKUs, barcodes, sizes, colours, cost prices, and selling prices. Every price field was stored as integer cents in MySQL and formatted as LKR only in the browser.

API controllers for categories, brands, and products were implemented under `admin|manager` middleware so cashiers could not alter catalogue records or view sensitive management pages. Image URL columns were also added to both products and variants so items could be visually identified on the POS screen.

On the frontend, the Catalog, Products, and Product Form interfaces were developed using TanStack Query for data fetching and caching. During testing of the product form, an issue was encountered where updating a product with multiple variants caused duplicate SKU validation errors on unchanged existing variants. The backend validation rules were updated to ignore the current variant ID during updates, and the form submission was re-tested successfully. Seeders were also run to populate realistic clothing items, and the completed catalogue workflow was demonstrated to the supervisor.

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

Inventory control and supplier purchasing were implemented during the fifth week. Rather than storing a mutable stock count that could be overwritten without a trace, an append-only `stock_movements` ledger was designed so that current stock on hand is always derived from the sum of recorded movements (`purchase`, `sale`, `return`, `void`, and `adjustment`).

Supplier and purchase order endpoints were built so managers or admins could create purchase orders in an `ordered` state and later mark them as `received` or `cancelled`. When a purchase order was received, database transactions were used to record incoming stock lines in `stock_movements` and update the latest cost price on each variant together. An inventory adjustment endpoint was also added with mandatory reason notes and validation to reject any reduction that would push stock below zero.

In the React client, the Purchasing and Inventory screens were built with clear status badges and a per-variant movement history drawer. During testing, a mismatch was spotted where cancelling an already received purchase order was still permitted by the API. A status guard was added in the controller to allow cancellation only while an order remains in `ordered` status. After re-testing purchase receipts, adjustments, and movement logs, the progress was shown to the supervisor.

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

This week bridged inventory management and live counter billing by introducing shift control and the POS workspace. A `shifts` table was created so every sale and cash refund is tied to an active cashier shift. Endpoints were developed to open a shift with an opening cash float, fetch the currently active shift, and close the shift by recording the counted cash drawer amount alongside any variance.

To keep the billing screen responsive, dedicated POS endpoints were added to serve active variants and categories without unnecessary administrative fields. On the frontend, the Shift management page was implemented, and the Sell page was started using a Zustand cart store to manage line items, quantities, and quick-add interactions.

During testing, it was observed that a cashier could navigate to the Sell screen and add items even when no shift was open, which would fail only at checkout. A shift check was added directly on the Sell page so cashiers are prompted to open a shift before billing begins. Barcode input handling was also tested so pressing `Enter` after scanning or typing a barcode immediately adds the matching variant to the cart. The updated shift and POS lookup flows were verified and demonstrated to the supervisor.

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

Core counter checkout functionality was built during the seventh week. To guarantee data integrity, all pricing, stock validation, discount checks, and totals were recalculated on the server rather than trusting values submitted by the browser. Inside `SaleController`, the entire sale—creating the `sales` header, `sale_items` snapshots, `payments` rows, and negative `stock_movements` entries—was wrapped in a single database transaction.

Row-level locking (`lockForUpdate()`) was applied to the selected `product_variants` rows during checkout so two cashiers billing at the same time could not sell the last remaining unit of an item. Snapshot fields (product name, size, colour, unit price, and unit cost) were copied into `sale_items` so historical bills remain accurate even if catalogue prices are updated later.

On the frontend, the Sell page was upgraded with quantity increment/decrement buttons, stock-limit feedback, and a checkout modal supporting split payments across cash, card, and bank transfer. While testing discount rules, a bug was found where a cashier could type a discount above 10% in the UI and only see a generic error after submitting. Role-aware validation messages were added in both the API response and the checkout form so the 10% cashier limit was clearly communicated. Due to the Sunday holiday, final end-to-end receipt and hold-bill features were scheduled for the following week.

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

This week covered bill parking, thermal receipt printing, and customer returns. Server-side bill holding was implemented so a cashier could pause an active cart, serve another customer, and recall the held bill later. During API routing setup, a 404/model-binding issue occurred because `/sales/held` was initially matched by the dynamic `/sales/{sale}` route. The held-bill routes were moved above `/sales/{sale}` in `routes/api.php`, which resolved the conflict immediately.

For printing, a dedicated `Receipt.tsx` component formatted for 80 mm thermal paper was built, displaying shop details, bill number, itemised quantities, discounts, split payments, and change. The Bills history page was also developed so managers and admins could inspect all bills while cashiers viewed their own bills.

Return processing was added through `ReturnController`, allowing items from an existing sale to be returned with a chosen refund method (`cash`, `card`, or `bank`) and an option to add returned goods back into `stock_movements`. Validation was enforced to block returning more than the originally sold quantity minus any previously returned units. All return calculations, stock restorations, and receipt prints were tested and demonstrated to the supervisor.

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

The ninth week began with a general campus meeting covering marketing initiatives, updated campus guidelines, and a milestone review with the supervisor. Following the meeting, invoice voiding and customer loyalty features were developed.

Bill voiding was restricted to `manager` and `admin` roles. When a bill is voided, positive `stock_movements` entries are written to restore the sold quantities, and the sale status is updated to prevent duplicate reversals. To avoid accounting inconsistencies, validation was added to reject voiding any bill that already has recorded returns.

Customer management and loyalty points were then implemented. Customers earn 1 loyalty point for every LKR 100 spent on a completed bill and can redeem points at checkout at a rate of 1 point equal to LKR 1. During testing, a calculation edge case was noticed where redeeming points reduced the payable total, which needed to be reflected before awarding new points on the same bill. The server-side checkout calculation was adjusted so points earned are computed on the net paid amount, and negative point balances are blocked. The React Customers page and POS customer selector were completed, tested, and demonstrated to the supervisor.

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

The final week brought together reporting, administration, responsive polish, and full system verification. The Dashboard was built to give staff an immediate view of daily sales totals and a 7-day performance chart. Dedicated reporting endpoints and the `Reports.tsx` screen were implemented for daily sales summaries, best-selling products, and current stock valuation, with one-click CSV downloads for offline review.

For system governance, the admin-only Staff page was completed to create staff accounts and deactivate inactive users so they can no longer log in. An Audit Log viewer was also added to track sensitive events including price changes, stock adjustments, bill voids, returns, purchase orders, shift closings, and staff updates.

Finally, responsive behaviour was tested at phone-width screen sizes. It was found that the POS cart panel and admin tables overflowed horizontally on smaller viewports. Slide-out drawers were added for the navigation menu and POS cart, and tables were wrapped in scrollable containers. After running `php artisan migrate:fresh --seed`, every item in `TEST-CHECKLIST.md` was verified, the TypeScript type-check and Vite production build succeeded cleanly, and the finished Ken's Collection POS system was demonstrated to the supervisor.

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

During the eleventh week, two administrative and operational features were added to complete the frontend experience of Ken's Collection POS. Although the Laravel backend already recorded sensitive shop events in `audit_logs`, an admin interface was not yet available. The `AuditLogs.tsx` page was therefore created and linked under the admin-only menu, enabling the owner to filter records by action type, description text, and date range while inspecting before-and-after metadata.

In parallel, a `BarcodeLabels.tsx` page was developed for managers and admins to print A4 clothing hang-tags containing the shop name, item title, size and colour, SKU, barcode, and LKR selling price. During implementation, a CSS print conflict was anticipated because the global stylesheet already defined an 80 mm `@page` rule for `#receipt`. To keep thermal receipt printing intact, the A4 hang-tag grid was rendered in a dedicated print window with its own `@page { size: A4; margin: 10mm; }` styling. Both features were tested across admin and manager accounts and presented to the supervisor.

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

The twelfth week focused on automated backend testing to protect core POS business rules against regressions. First, `server/phpunit.xml` was updated to enable SQLite in-memory testing so `RefreshDatabase` could run cleanly in isolation without altering the development MySQL database.

A comprehensive feature test suite was then created in `server/tests/Feature/PosWorkflowTest.php`. Test cases were written for Sanctum authentication, Spatie role restrictions, negative-stock adjustment guards, mandatory open-shift checks, the 10% cashier discount cap, split-payment checkout, loyalty point earning, over-return prevention, and bill voiding restrictions.

Two issues were encountered during the first test runs. First, a unique constraint failure occurred on `categories.name` because an earlier data migration already seeded sample categories; this was resolved by switching test setup to `firstOrCreate` and unique test SKUs. Second, the `/api/reports/sales` permission check returned a 422 response because `from` and `to` query parameters were required; the date parameters were supplied in the test request. Afterward, all 6 tests (38 assertions) passed cleanly.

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

In the final week of the three-month training period, full-stack integration, build verification, and viva preparation were completed. When the TypeScript compiler check (`tsc --noEmit`) was run on the React client, three compile errors were reported in the new pages: a missing `tone` prop on the `Badge` component in `AuditLogs.tsx`, an incorrect currency helper import name (`fmtLkr` instead of `formatLKR`), and a `right` prop passed to `PageHeader` instead of `action` in `BarcodeLabels.tsx`. Each mismatch was corrected to match the shared UI components, and `npm run build` succeeded with 174 modules bundled and zero errors.

Final verification was then performed across both layers. On the backend, `php artisan test` was executed and all 6 test cases (38 assertions) passed. Documentation in `ARCHITECTURE.md` and `TEST-CHECKLIST.md` was reviewed alongside the running application to confirm that every documented rule—integer-cent LKR storage, append-only stock movements, role-based access, shift reconciliation, returns, voids, audit logs, and label printing—was complete and demonstrable. The finished system was presented to the supervisor, concluding the three-month industrial training project.

---

### SUGGESTED SCREENSHOT / SKETCH
- Screenshots of the Ken's Collection POS Login screen, Sell counter with 80 mm receipt preview, A4 Barcode Label print sheet, Audit Log viewer, Inventory movement history, Reports CSV export view, and Shift closing summary.

- **Signature of Trainee:** ____________________________________
- **Remarks and Certification by the Engineer / T.O:** ____________________________________
