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

- **For the Week Ending:** 25/10/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 19/10/2026 | Project requirements for the clothing shop POS system were reviewed with the supervisor, and the core shop modules were agreed upon. |
| **Tuesday** | 20/10/2026 | Technology choices were evaluated, and Laravel 11 and React with TypeScript were selected; project directories were created and initialised in Git. |
| **Wednesday** | 21/10/2026 | Core database tables for categories, brands, products, variants, and stock movements were planned, and initial Laravel migrations were drafted. |
| **Thursday** | 22/10/2026 | Remaining tables for suppliers, purchase orders, customers, sales, returns, and audit logs were designed and executed in MySQL. |
| **Friday** | 23/10/2026 | **Office Holiday** |
| **Saturday** | 24/10/2026 | Initial paper wireframes were sketched for the POS billing counter, dashboard, inventory, and bills screens to guide frontend layout work. |
| **Sunday** | 25/10/2026 | **Company Leave** |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

During the second week, the clothing retail point-of-sale and inventory system was scoped with the supervisor. Core retail modules—including counter billing, garment variants, supplier purchasing, stock ledger tracking, customer loyalty, returns, and reporting—were agreed upon for a single-branch clothing shop operating in LKR without tax.

After comparing technology stacks, a Laravel 11 REST API backend and a React with TypeScript and Tailwind CSS frontend were selected with MySQL via XAMPP. Project directories were created, local development tools were verified, and Git version control was initialised. When pushing the first commit, a remote branch mismatch error occurred because an initial commit already existed remotely; the local branch was rebased onto the remote history and pushed cleanly.

Database planning was then completed around two reliability rules: storing all prices as integer cents and tracking stock through an append-only stock movement ledger. All database migrations were written and executed in MySQL, foreign-key relationships were verified, and initial paper wireframes were sketched for the billing counter, dashboard, inventory, and bills screens.

---

## WEEK NO: 03

- **For the Week Ending:** 01/11/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 26/10/2026 | Requirements for the clothing shop POS system were finalised, and the MySQL database design was mapped out across core modules. |
| **Tuesday** | 27/10/2026 | The Laravel 11 backend and React with TypeScript frontend applications were initialised, and MySQL database connectivity was configured. |
| **Wednesday** | 28/10/2026 | Laravel Sanctum and Spatie Permission were installed and configured with admin, manager, and cashier roles along with user migrations. |
| **Thursday** | 29/10/2026 | Authentication APIs for login, logout, current user, and password reset were built with rate limiting and role-based route middleware. |
| **Friday** | 30/10/2026 | **Office Holiday** |
| **Saturday** | 31/10/2026 | The React login screen, authentication state store, and main navigation layout were created, hiding restricted menu items by user role. |
| **Sunday** | 01/11/2026 | Role-based access, login validation, and token handling were tested across all three roles, and progress was demonstrated to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The third week focused on setting up the application foundation, user authentication, and role-based access control for the retail POS system. The MySQL database design was finalised across all core modules, and the Laravel 11 backend and React frontend were connected through a local API proxy.

Laravel Sanctum was configured for token-based authentication, and Spatie Permission was integrated with admin, manager, and cashier roles. An active-status flag was added to the users table so inactive staff could be blocked without deleting sales history. Login, logout, current-user, and password-reset endpoints were built with request throttling to prevent repeated failed attempts.

On the frontend, the login screen, authentication store, and shared navigation layout were developed with role-filtered menus. During testing, it was noticed that hiding menu links alone did not stop direct URL or API access by cashiers. Server-side role middleware groups and frontend route guards were therefore enforced. All three demo role accounts were verified, and progress was demonstrated to the supervisor.

---

## WEEK NO: 04

- **For the Week Ending:** 08/11/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 02/11/2026 | Database migrations and REST APIs for clothing categories and brands were developed and restricted to admin and manager roles. |
| **Tuesday** | 03/11/2026 | Product and product-variant tables were created to support sizes, colours, SKUs, barcodes, and integer-cent cost and selling prices. |
| **Wednesday** | 04/11/2026 | Product CRUD endpoints and variant management logic were implemented, along with image URL support for products and variants. |
| **Thursday** | 05/11/2026 | Database seeders were written for sample categories, brands, products, and variants, and API responses were verified for accuracy. |
| **Friday** | 06/11/2026 | **Office Holiday** |
| **Saturday** | 07/11/2026 | The React catalogue, products list, and product form pages were built with search, filtering, and multi-variant support, and tested across user roles. |
| **Sunday** | 08/11/2026 | **Deepavali Festival Holiday** |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The fourth week focused on building the clothing product catalogue. Because garments are sold in multiple sizes and colours, a parent products table linked to categories and brands was paired with a product variants table holding SKUs, EAN-13 barcodes, sizes, colours, cost prices, selling prices, and reorder levels. All prices were stored as integer cents in MySQL and formatted as LKR only in the browser.

Category, brand, and product APIs were restricted to admin and manager roles so cashiers could not alter catalogue records. Automatic SKU and EAN-13 barcode generation was added for blank fields, image URL columns were included for products and variants, and variant price changes were recorded in the audit log.

Database seeders were created for realistic clothing items, and the React catalogue, product listing, and product form pages were built using TanStack Query. During testing, editing a product with multiple variants triggered duplicate SKU validation errors on unchanged rows. Validation rules were updated to ignore each variant's own ID during updates, and the completed catalogue was verified and demonstrated to the supervisor.

---

## WEEK NO: 05

- **For the Week Ending:** 15/11/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 09/11/2026 | Supplier management migrations and CRUD APIs were built for maintaining vendor contact and supply records. |
| **Tuesday** | 10/11/2026 | Purchase order and purchase-order-item tables and APIs were developed to record ordered stock from suppliers. |
| **Wednesday** | 11/11/2026 | Purchase order receiving and cancellation endpoints were implemented, updating variant cost prices and stock movements atomically. |
| **Thursday** | 12/11/2026 | An append-only stock movement ledger and manual stock adjustment API were created, blocking adjustments that would result in negative stock. |
| **Friday** | 13/11/2026 | **Office Holiday** |
| **Saturday** | 14/11/2026 | The React purchasing and inventory pages were developed to create and receive purchase orders, view stock on hand, and inspect movement history. |
| **Sunday** | 15/11/2026 | Stock-in, movement ledger totals, and negative-stock guards were tested thoroughly, and the module was demonstrated to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

Supplier purchasing and inventory control were developed during the fifth week. Instead of an editable stock column, an append-only stock movement ledger was implemented so current stock on hand is always derived from the sum of recorded movements across purchases, sales, returns, voids, and adjustments.

Supplier CRUD and purchase order endpoints (ordered, received, and cancelled states) were created for managers and admins. Receiving a purchase order was wrapped in a database transaction to record incoming stock movements, update variant cost prices, and log the event atomically. Manual stock adjustments were also added with mandatory reasons, row locking, and validation rejecting any change that would push stock below zero.

In React, the purchasing and inventory screens were built with status badges, low-stock filtering, adjustment modals, and per-variant movement history. During testing, cancelling an already received purchase order was still accepted by the API. A status guard was added to allow cancellation only while an order remains in ordered status. All purchasing and stock flows were re-tested and presented to the supervisor.

---

## WEEK NO: 06

- **For the Week Ending:** 22/11/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 16/11/2026 | Simple product and category list APIs were created for the counter screen so items could load quickly. |
| **Tuesday** | 17/11/2026 | Available stock counts were added to the counter item list, and cost prices were hidden from cashier accounts. |
| **Wednesday** | 18/11/2026 | Item search by product name, SKU, and barcode was added so cashiers could find clothes quickly. |
| **Thursday** | 19/11/2026 | A shopping cart was created in React to add items, change quantities, remove items, and calculate bill totals. |
| **Friday** | 20/11/2026 | **Office Holiday** |
| **Saturday** | 21/11/2026 | The first billing screen was designed with product cards, category buttons, colour and size options, and a barcode search box. |
| **Sunday** | 22/11/2026 | Product search, barcode scanning, and cart totals were tested with cashier and manager accounts, and minor issues were fixed. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The sixth week focused on preparing the billing counter screen and shopping cart for daily sales. Simple backend APIs were created to send active clothing items, categories, selling prices, and available stock counts to the counter screen. Cost prices were hidden from cashier accounts so only selling prices were visible during billing.

Search by product name, SKU, and barcode was added so cashiers could find garments quickly or scan a barcode and press Enter to add an item. A shopping cart was then built in React to hold selected items, increase or decrease quantities, remove items, and update the subtotal and total automatically. Stock checks were also included so cashiers could not add more units than what was available in stock.

Next, the initial billing screen layout was created with product cards, category filter buttons, and colour and size buttons for each garment. During testing, it was noticed that scanning an out-of-stock item did not show a clear warning. A simple alert message was added on screen, and product search, barcode scanning, and cart calculations were verified using both cashier and manager accounts.

---

## WEEK NO: 07

- **For the Week Ending:** 29/11/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 23/11/2026 | Sales, sale-item, and payment migrations were created with snapshot columns for product name, size, colour, price, and cost. |
| **Tuesday** | 24/11/2026 | **Il Full Moon Poya Day** |
| **Wednesday** | 25/11/2026 | The counter checkout API was developed inside a single database transaction using row-level locks on product variants. |
| **Thursday** | 26/11/2026 | Server-side discount limits (10% cashier cap) and payment validation with cash balance calculation were implemented. |
| **Friday** | 27/11/2026 | **Office Holiday** |
| **Saturday** | 28/11/2026 | The React billing screen was completed with quantity controls, stock-limit checks, discount input, and a payment checkout modal. |
| **Sunday** | 29/11/2026 | Checkout transactions, discount limits, stock deductions, and payment calculations were tested end-to-end, and minor issues were resolved. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

Core counter checkout functionality was built during the seventh week. Sales, sale-item, and payment tables were created with immutable snapshot columns (product name, size, colour, SKU, unit price, and unit cost) so past bills and profit figures remain accurate even if catalogue prices change later.

All pricing, stock validation, discount checks, and totals were calculated on the server inside the checkout service. Saving the sale header, line snapshots, payment rows, sequential invoice number, and negative stock movement entries was wrapped in one database transaction using row-level locking on variant records to prevent concurrent overselling. Cashiers were restricted to a maximum 10% discount while managers and admins were allowed higher discounts, and payment totals and cash balance calculations were validated on the server.

On the frontend, the billing screen was completed with quantity controls, stock-limit checks, discount inputs, and a clean payment modal showing received cash, product cash, and balance. While testing discount rules, cashiers exceeding 10% initially saw a generic error; clear role-aware validation messages were added to both the API and checkout modal. End-to-end checkout, stock deduction, and balance calculations were verified across user roles.

---

## WEEK NO: 08

- **For the Week Ending:** 06/12/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 30/11/2026 | Server-side bill holding, recalling, and discarding APIs were developed to park unfinished carts. |
| **Tuesday** | 01/12/2026 | An 80 mm thermal receipt layout was created in React for printing completed bills and duplicate copies. |
| **Wednesday** | 02/12/2026 | The bills history page and sale listing and detail APIs were built with search, filters, and role-scoped visibility for cashiers. |
| **Thursday** | 03/12/2026 | Return tables and return processing APIs were implemented with sold-quantity validation. |
| **Friday** | 04/12/2026 | **Office Holiday** |
| **Saturday** | 05/12/2026 | Return workflows were integrated into the bills page, allowing refund method selection and optional stock restoration per returned item. |
| **Sunday** | 06/12/2026 | Hold and recall, 80 mm receipt printing, and partial and full item returns were tested, and the completed features were shown to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The eighth week covered bill parking, thermal receipt printing, bill history, and item returns. Server-side bill holding and recalling APIs were implemented so cashiers could park unfinished carts and resume them later with fresh stock checks. During routing setup, a 404 model-binding error occurred because the held-bills path was matched by the dynamic sale-detail route. Moving the held-bill routes above the dynamic sale route in the API routing configuration resolved the issue immediately.

For printing, a dedicated receipt component was built for 80 mm thermal paper using print stylesheets to display only the receipt with shop details, bill number, itemised lines, discounts, payments, and change. The bills history page was also developed with search, status and date filters, and role scoping so cashiers view only their own bills while managers and admins view all bills.

Return processing was added through dedicated return endpoints and database tables. Validation blocked returning more than the remaining sold quantity, allowed selecting the refund method (cash, card, or bank transfer), optionally restored resellable items to the stock ledger, and logged each return in the audit log. All workflows were tested and demonstrated to the supervisor.

---

## WEEK NO: 09

- **For the Week Ending:** 13/12/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 07/12/2026 | Previous completed modules and interface layouts were reviewed, and usability improvements were made including holding the bank transfer option while keeping it easy to re-add alongside cash on delivery. |
| **Tuesday** | 08/12/2026 | Manager and admin-only bill voiding was implemented to reverse stock and block voiding on bills with existing returns. |
| **Wednesday** | 09/12/2026 | Customer management APIs and loyalty point logic (1 point earned per LKR 100 spent; 1 point = LKR 1 redeemed) were developed. |
| **Thursday** | 10/12/2026 | Customer point earning and redemption were integrated into the checkout transaction so balances update atomically with each sale. |
| **Friday** | 11/12/2026 | **Office Holiday** |
| **Saturday** | 12/12/2026 | The React customers page and in-POS customer lookup and quick-add modal were built and connected to the API. |
| **Sunday** | 13/12/2026 | Bill voiding rules, loyalty point calculations, and customer screens were tested, and minor usability issues were resolved. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The ninth week began with a thorough checkup of previously completed modules and interface layouts, focusing on modifying the previous interface for better usability. To keep counter billing fast and clear, the bank transfer option was held back from the active counter payment view, while the underlying payment structure was kept flexible so bank transfer could be easily enabled again alongside cash on delivery whenever needed by customers.

Manager and admin-only bill voiding was then implemented with a required reason. Inside a locked database transaction, voiding restores sold quantities via positive void entries in the stock movement ledger, reverses loyalty points, marks the bill as voided, and logs an audit entry. Validation was added to reject voiding any bill that already has recorded returns.

Customer management and loyalty points (1 point earned per LKR 100 spent; 1 point = LKR 1 redeemed) were integrated into the checkout service. During testing, an edge case was found where redeeming points reduced the payable total, requiring newly earned points to be calculated afterward. The server calculation was updated to compute earned points on the net paid total while preventing negative balances. The customers page and in-POS customer picker were completed, tested, and verified.

---

## WEEK NO: 10

- **For the Week Ending:** 20/12/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 14/12/2026 | Dashboard APIs and the React dashboard screen were built to display today's sales summary and a 7-day sales trend chart. |
| **Tuesday** | 15/12/2026 | Sales, product performance, and stock valuation reports were developed with CSV export support. |
| **Wednesday** | 16/12/2026 | Admin-only staff management and audit log endpoints were implemented to track critical actions and manage accounts. |
| **Thursday** | 17/12/2026 | Responsive mobile layouts—including slide-out navigation and cart drawers—were refined across all React pages. |
| **Friday** | 18/12/2026 | **Office Holiday** |
| **Saturday** | 19/12/2026 | System architecture notes and manual test checklists were completed, and full manual testing was carried out on a fresh seeded database. |
| **Sunday** | 20/12/2026 | The production TypeScript and Vite build was verified without errors, and the completed POS system was presented to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The tenth week combined reporting, administration, responsive layout polish, and full verification. The dashboard API and interface were created to display daily sales totals, bill counts, items sold, profit (for managers and admins), low-stock alerts, recent bills, and a 7-day trend chart. Dedicated reporting endpoints and screens were also built for daily sales, best-selling products, and stock valuation with UTF-8 CSV exports.

Admin-only staff management and backend audit log endpoints were completed so owners can add or deactivate staff accounts and track sensitive actions such as price updates, stock adjustments, voids, returns, and purchase orders.

During phone-width testing, wide admin tables and the POS cart panel overflowed horizontally. Slide-out drawers were added for mobile navigation and the cart, and tables were placed in scrollable containers. Finally, architecture notes and manual test checklists were documented, every checklist item was verified on a freshly seeded database, the TypeScript and Vite production build succeeded without errors, and the POS milestone was demonstrated to the supervisor.

---

## WEEK NO: 11

- **For the Week Ending:** 27/12/2026
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 21/12/2026 | Existing backend audit-log APIs were reviewed, and requirements for an admin audit log screen were outlined. |
| **Tuesday** | 22/12/2026 | The React audit log page was built with search, action-type filtering, date-range filters, pagination, and metadata display. |
| **Wednesday** | 23/12/2026 | An A4 clothing hang-tag and barcode label printing design was planned to complement the existing 80 mm thermal receipt print layout. |
| **Thursday** | 24/12/2026 | The barcode labels page was developed using the variant search API, allowing staff to search items and build a custom-quantity print queue. |
| **Friday** | 25/12/2026 | **Office Holiday** |
| **Saturday** | 26/12/2026 | Both barcode label and audit log routes were registered in the React application under role-based navigation groups. |
| **Sunday** | 27/12/2026 | Audit filtering, A4 label sheet generation, and role visibility were tested and demonstrated to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

During the eleventh week, two operational interfaces were added to complete the administrative side of the POS application. Although the Laravel backend already logged critical events via audit log endpoints, no frontend viewer existed yet. The admin-only audit log page was therefore built with description search, action-type filtering, date-range filters, pagination, and metadata previews.

In parallel, a barcode label printing page was created for managers and admins using the variant search API so staff could search clothing items, choose custom tag quantities, and print 3-column A4 hang-tag sheets showing the shop name, garment title, size and colour, SKU, barcode, and LKR selling price.

Because the global stylesheet already defined an 80 mm print page rule for thermal receipts, adding global A4 print styles would have broken receipt printing. This conflict was avoided by rendering the A4 hang-tag grid inside a dedicated print window with isolated A4 page margins. Both new pages were registered under role-based navigation, verified across accounts, and demonstrated to the supervisor.

---

## WEEK NO: 12

- **For the Week Ending:** 03/01/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 28/12/2026 | The PHPUnit test configuration was updated to use in-memory SQLite so automated tests could run without affecting the local MySQL database. |
| **Tuesday** | 29/12/2026 | Automated feature tests were written to verify login validation and admin, manager, and cashier route permissions. |
| **Wednesday** | 30/12/2026 | Automated tests were added for inventory adjustments, confirming that reductions below zero stock are rejected. |
| **Thursday** | 31/12/2026 | Checkout tests were implemented covering stock-limit enforcement, the 10% cashier discount limit, split payments, and loyalty point accrual. |
| **Friday** | 01/01/2027 | **Office Holiday** |
| **Saturday** | 02/01/2027 | Return and bill-voiding tests were written to verify over-return rejection, stock restoration, and blocking voids on returned bills. |
| **Sunday** | 03/01/2027 | Test failures caused by seeded migration data and report date filters were resolved, and all automated tests passed. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

The twelfth week focused on automated backend testing to protect core POS business rules against regressions. First, the PHPUnit test configuration was updated to use an in-memory SQLite database so test database refreshes could run cleanly in isolation without altering the local MySQL database.

A feature test suite was then created covering Sanctum login validation, Spatie role restrictions across all three roles, negative-stock adjustment rejection, stock-limit checks, the 10% cashier discount limit, split-payment checkout, loyalty point earning, over-return rejection, stock restoration, and blocking bill voids when returns exist.

Two issues were encountered during initial test runs. First, a unique constraint failure occurred on category names because an earlier data migration already seeded sample categories; switching test setup to look up or create categories with unique SKUs fixed it. Second, the sales report permission check returned HTTP 422 because start and end date parameters were required; supplying date parameters resolved it. Afterward, all automated tests passed cleanly.

---

## WEEK NO: 13

- **For the Week Ending:** 10/01/2027
- **Training Establishment:** NTC Lanka Campus (PVT) LTD
- **Training Location:** ____________________________

### DAILY WORK LOG

| Day | Date | Brief Description of the Work Carried Out |
| :--- | :--- | :--- |
| **Monday** | 04/01/2027 | TypeScript strict type-checking was run across the updated React client to inspect component properties and helper usage. |
| **Tuesday** | 05/01/2027 | Type mismatches in the audit log and barcode label pages were corrected, and the Vite production bundle was built cleanly. |
| **Wednesday** | 06/01/2027 | End-to-end verification was carried out across the new label printing, audit log filtering, and existing POS checkout flows. |
| **Thursday** | 07/01/2027 | Architecture notes and manual test checklists were reviewed to ensure full alignment with all implemented features for viva evaluation. |
| **Friday** | 08/01/2027 | **Office Holiday** |
| **Saturday** | 09/01/2027 | Final backend automated tests and frontend production build were re-executed after all edits. |
| **Sunday** | 10/01/2027 | The complete three-month clothing shop POS system and training documentation were presented to the supervisor. |

### DETAILS AND NOTES OF WORK CARRIED OUT, PROBLEMS ENCOUNTERED AND HOW SOLVED ETC.,

In the final week of the three-month training period, full-stack integration, build checks, and viva preparation were completed. When strict TypeScript checking was run on the React frontend, three compile errors appeared in the new pages: a missing badge tone property in the audit log table, an incorrect currency helper import name, and a mismatched header action property in the barcode labels page. Each mismatch was corrected to match the shared UI components, and the production build bundled cleanly with zero errors.

Final verification was then performed across both layers. All backend automated tests passed without failure, and the architecture notes and manual test checklist were reviewed against the live system to confirm every business rule was complete and demonstrable. The finished clothing shop POS system and training documentation were presented to the supervisor, concluding the three-month industrial training project.

---

### SUGGESTED SCREENSHOT / SKETCH
- Screenshots of the POS login screen, billing counter with 80 mm receipt preview, A4 barcode label print sheet, audit log viewer, inventory movement history, and reports CSV export view.

- **Signature of Trainee:** ____________________________________
- **Remarks and Certification by the Engineer / T.O:** ____________________________________
