# Ken's Collection POS

Point of Sale & Online Storefront system for a clothing shop. React + Vite + TypeScript + Tailwind (`client` & `website`), Laravel 11 + Sanctum + Spatie Permission + MySQL (`server`). Currency LKR, no tax. Palette: `#0E3326` (Deep Forest Green), `#EFEFEA` (Warm Off-White), `#C8984C` (Metallic Gold).

## Requirements

PHP 8.2+, Composer, Node 18+, XAMPP (MySQL running).

## First-Time Setup

1. Create an empty MySQL database named `cloth_pos` and configure `server/.env`.
2. Install dependencies, migrate, and seed:
   ```powershell
   cd server
   composer install
   php artisan key:generate
   php artisan migrate
   php artisan db:seed
   ```
3. Install frontend dependencies (POS & Online Storefront):
   ```powershell
   cd client && npm install
   cd ..\website && npm install
   ```

## Run (three terminals — shared MySQL database & stock)

```powershell
cd server && php artisan serve   # Laravel API:       http://127.0.0.1:8000
cd client && npm run dev         # POS Counter/Admin: http://localhost:5173
cd website && npm run dev        # Online Storefront: http://localhost:3000
```

## Folders

- `client/` — POS Counter & Administration (React + TypeScript + Tailwind)
- `website/` — Public Online Storefront (React + TypeScript + Tailwind, same API & stock)
- `server/` — Laravel 11 REST API backend (`/api/*` for POS, `/api/shop/*` for Website)
- `docs/` — Architecture notes, manual test checklist, and training diary
