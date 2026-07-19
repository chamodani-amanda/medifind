# MediFind

Human-centred medicine availability and pharmacy locator web app.

## Users

**Primary:** general customers, elderly users, caregivers, regular medicine purchasers, users with low technical skill, users with accessibility needs.

**Secondary:** pharmacists and pharmacy staff (update medicine availability).

**Admin:** manages the platform.

## Core Features

- Search medicine by brand or generic name, with spelling-tolerant suggestions (typo-tolerant search)
- View nearby pharmacies on a map with distance, opening hours, and contact number
- Check medicine availability at a pharmacy
- Reserve medicine
- Pharmacist dashboard to update stock and pharmacy details

## Design Requirements

The UI must follow Nielsen's 10 usability heuristics and accessibility best practices:

- Large text option
- Large touch targets
- Simple, uncluttered navigation
- Multi-language support: Sinhala, Tamil, English
- Clear, plain-language error messages

Given the primary user base (elderly, low technical skill, accessibility needs), default to the simplest and most forgiving UI pattern whenever there's a design choice to make — favor clarity and forgiveness over density or cleverness.

Nielsen-heuristic-to-code mapping, WCAG AA contrast audit, and empty-states audit live in `HCI_TRACEABILITY.md`, `WCAG_CONTRAST_AUDIT.md`, and `EMPTY_STATES_AUDIT.md` (repo root) — update these when adding new screens/colors rather than re-auditing from scratch.

## Tech Stack & Structure

- `/client` — React + Vite, Tailwind CSS v4 (via `@tailwindcss/vite` plugin, imported with `@import "tailwindcss";` in `src/index.css` — no `tailwind.config.js`/PostCSS in v4). `api.js`'s `BASE` reads `VITE_API_URL` (falls back to `http://localhost:4000`) and appends `/api`; see `.env.example`. There's no dev-server proxy for `/api` anymore — the client calls the API's absolute origin directly, so the server's CORS config (below) is what makes local dev work cross-origin.
- `/server` — Node.js (ESM, `"type": "module"`) + Express + **Postgres via the `pg` library** (async `Pool`, no ORM). Config is read from env vars loaded via `dotenv/config` (see `.env.example`; a real `.env` exists locally and is gitignored).
  - `DATABASE_URL` — Postgres connection string (required; throws on startup if missing). `DATABASE_SSL=true` (or a `sslmode=require` already in the URL) turns on `ssl: { rejectUnauthorized: false }` for managed hosts (Render/Railway/Neon/Supabase, etc.) whose certs Node doesn't trust by default.
  - `CLIENT_ORIGIN` — the deployed frontend's origin, added to the CORS allow-list in `index.js` alongside the always-allowed `http://localhost:5173`.
  - `JWT_SECRET`, `PORT` — same role as before, now sourced from `.env` instead of hardcoded/shell-only.
  - Route handlers are async (`db.query(sql, [params])` returning `{ rows, rowCount }`) wrapped in `utils/asyncHandler.js` so rejected promises reach Express's error middleware instead of hanging the request. Placeholders are Postgres-style (`$1, $2, ...`); writes mostly use `RETURNING *` instead of a separate re-fetch.
  - `db/schema.sql` — Postgres DDL (`SERIAL PRIMARY KEY`, tables ordered so `pharmacies`/`medicines` exist before the tables with FKs to them — Postgres validates `REFERENCES` targets at `CREATE TABLE` time, unlike SQLite), applied on every boot via `db/index.js` (`CREATE TABLE/INDEX IF NOT EXISTS` throughout, so re-running is a no-op). `created_at`/`last_updated` stay `TEXT` with a `to_char(now() AT TIME ZONE 'utc', 'YYYY-MM-DD HH24:MI:SS')` default — deliberately matching SQLite's old `datetime('now')` string shape so the client's existing relative-time parsing (`utils/relativeTime.js`) didn't need to change.
  - `db/seed.js` — idempotent seed (10 pharmacies across Jaffna/Colombo, 20 medicines, 4 sample users) wrapped in a single `BEGIN`/`COMMIT` transaction via a checked-out client; skips entirely if `medicines` already has rows, so it's safe to run on every server boot or repeatedly via `npm run seed` against a fresh database.
  - `routes/` — `auth.js` (register/login, JWT, plus `POST /register-pharmacy` — see below), `users.js` (admin-only), `pharmacies.js` (public read, distance sort via `?lat=&lng=`; `/:id/stock` returns ALL medicines LEFT JOINed with this pharmacy's stock, status coalesced to `out_of_stock` when no row exists — used by the pharmacist dashboard), `medicines.js` (public read, typo-tolerant search via `?q=` using Levenshtein in `utils/fuzzy.js`; `/:id/pharmacies` also accepts `?lat=&lng=` for distance-sorted results; `POST /` now allows `pharmacist` as well as `admin` — rejects a case-insensitive brand+generic duplicate with `DUPLICATE_ENTRY`), `stock.js` (pharmacist/admin write only; `PUT /upsert` does an `INSERT ... ON CONFLICT(pharmacy_id, medicine_id) DO UPDATE` — the single call the dashboard's instant toggle uses regardless of whether a stock row already exists; unique-violation on the plain `POST /` is caught via Postgres error code `23505`, not a SQLite message string), `reservations.js` (customer-facing `POST /` — no login, identified by `customer_name`/`customer_phone`; `GET /:id?phone=` and `PUT /:id/cancel` use the phone as a lightweight ownership check since there's no customer auth; pharmacist-facing `GET /` scoped to their own `pharmacy_id` server-side from the JWT — not a trustable query param — and `PUT /:id/status` to accept/reject a pending reservation).
  - `POST /auth/register-pharmacy` — creates a `pharmacies` row and its owning `pharmacist` user in one `BEGIN`/`COMMIT` transaction (a checked-out client, same pattern as `db/seed.js`), then returns `{token, user}` like `/login` does. Validates required fields, password length (`VALIDATION_WEAK_PASSWORD`), and lat/lng range (`VALIDATION_INVALID_LOCATION`) before opening the transaction.
  - `middleware/auth.js` — `authenticate` (JWT) and `requireRole(...roles)`.
  - `utils/geo.js` — shared `haversineDistanceKm`, used by both `pharmacies.js` and `medicines.js`.
  - `pharmacies.opening_hours` is stored as a JSON string keyed by weekday (`{"mon":{"open":"08:00","close":"21:00"},...}`, day omitted/null = closed), not free text — needed so the client can compute real open/closed status. See `monToSat`/`allWeek` helpers in `db/seed.js`.
- Root `package.json` — `npm run dev` runs both servers concurrently (via `concurrently`); `npm run seed` reseeds the DB. First-time/local setup: create a local Postgres database (e.g. `createdb medifind`), copy `server/.env.example` to `server/.env` and adjust `DATABASE_URL` if needed, then `npm run install:all && npm run dev` (schema + seed both run automatically on server boot).

### Visual design system (`client/src/index.css`, `components/Logo.jsx`, `components/Navbar.jsx`, `components/Footer.jsx`, `components/Skeleton.jsx`, `layouts/`)
- Color is a single `brand-*` Tailwind v4 `@theme` token scale in `index.css` (Tailwind's own teal palette hex values, exposed under a semantic name) — every former `blue-*` utility class app-wide was mechanically swapped to `brand-*` at the same weight. Semantic status colors (stock/reservation badges, open/closed, errors — green/red/yellow) were deliberately left alone; see `HCI_TRACEABILITY.md`'s redesign section for the full reasoning and `WCAG_CONTRAST_AUDIT.md` for the re-verified contrast numbers.
- `layouts/PublicLayout.jsx` (`Navbar` + `<Outlet/>` + `Footer`, wraps `/` and `/reservations`) and `layouts/AuthLayout.jsx` (minimal top bar + centered card `<Outlet/>` + `Footer`, wraps `/pharmacist/login` and `/pharmacist/register`) are new layout-route wrappers in `App.jsx`, following the same pattern `PharmacistLayout.jsx` already used for the dashboard routes. `PharmacistLayout.jsx` itself was restyled in place (icon top-tabs, not a sidebar) rather than replaced.
- `Navbar.jsx` collapses to a hamburger-triggered panel below `md:`; `Footer.jsx` reuses `LanguageSwitcher` as its "language links" rather than inventing a second switcher. `Logo.jsx` (hand-drawn SVG pin+cross mark, no icon library) is shared by all three.
- `Skeleton.jsx` is the one loading-placeholder primitive; every list-shaped loading state (pharmacy results, stock rows, reservation lists) renders 2–3 shaped `Skeleton` blocks instead of a plain-text line, but keeps the same `role="status"`/`aria-live` region with an `sr-only` copy of the original loading text — screen readers hear exactly what they heard before.
- Cards app-wide (pharmacy results, stock rows, reservations, both customer and pharmacist side) share one visual language: `rounded-2xl border border-gray-200 shadow-sm hover:shadow-md dark:border-gray-700`. `Dialog.jsx` (the shared modal shell) has a CSS-only fade/scale-in (`.dialog-panel-animate` in `index.css`, disabled under `prefers-reduced-motion: reduce`).
- Not verified in an actual browser (no browser automation tool available this session) — checked via `npm run build`, `oxlint`, a `min-h-11` touch-target spot-check, and the i18n parity script instead.

### Customer medicine search page (`client/src/components/MedicineSearchPage.jsx`)
- `SearchBar.jsx` — ARIA combobox with debounced (250ms) fuzzy autocomplete against `/api/medicines?q=`. Fuzzy threshold tuned to `2.3` in `medicines.js` (2.6 was too loose — matched unrelated medicines on garbled input).
- `useGeolocation.js` hook — auto-requests device location on mount; always-visible "Choose a city instead" control (`LocationControl.jsx` + `data/locationPresets.js`) lets the user override at any time, not just on denial.
- `utils/openingHours.js` — parses the structured `opening_hours` JSON and computes "Open now / Closed now" using `Asia/Colombo` timezone via `Intl.DateTimeFormat`, regardless of the browser's local timezone.
- `utils/relativeTime.js` — formats `pharmacy_stock.last_updated` (SQLite UTC string) as "Updated N minutes/hours/days ago".
- `ViewToggle.jsx` / `MapView.jsx` — list ↔ map toggle (defaults to list, per user research on low-technical-skill users); map uses `leaflet` + `react-leaflet` (v5, React 19-compatible) with OpenStreetMap tiles. `utils/leafletIcons.js` re-points Leaflet's default marker image URLs at Vite-bundled assets (required fix — Leaflet's default `_getIconUrl` breaks under bundlers); those PNGs end up base64-inlined in the build, not emitted as separate files, which is expected. Map popups reuse `getOpenStatus`/`getStockStatus` for consistency with the list view and add a "Get Directions" link to Google Maps (`https://www.google.com/maps/dir/?api=1&destination=...`, includes `origin=` when user coords are known) plus the same Reserve button as the list view.
- **Reservations (no customer login exists)** — `PharmacyResultCard.jsx` and `MapView.jsx` both render a "Reserve" button (hidden when `out_of_stock`) that opens `ReservationDialog.jsx`: a two-step modal (name+phone form → confirmation summary, per the error-prevention ask) that `POST /api/reservations`. Since there's no customer auth, `utils/myReservations.js` tracks `{id, phone}` pairs in `localStorage` (`medifind_reservations`) — that phone doubles as the ownership proof the API checks on lookup/cancel. `/reservations` (`MyReservationsPage.jsx`) reads that tracked list, fetches each reservation's live status, and lets the customer cancel a still-`pending` one via `ConfirmDialog.jsx` (shared modal shell in `Dialog.jsx`, z-[9999] so it sits above Leaflet's own panes when triggered from a map popup).
- Not verified in an actual browser (no browser automation tool available this session) — checked via `npm run build`, dev server logs, and direct API calls through the Vite proxy instead. Geolocation permission-prompt behavior, visual layout, and actual map/marker rendering are unverified; worth a manual pass before shipping.

### Pharmacist dashboard (`client/src/pages/pharmacist/`)
- Client-side routing added via `react-router-dom` v7 (`BrowserRouter` in `main.jsx`); `App.jsx` defines `/`, `/reservations` (customer-facing), `/pharmacist/login`, `/pharmacist/register`, and a `/pharmacist` layout route nesting `stock` / `details` / `reservations`. `RequirePharmacist.jsx` guards the layout route (redirects to login if not authenticated as `pharmacist`/`admin`).
- `context/AuthContext.jsx` — JWT stored in `localStorage` (`medifind_token`), rehydrated on load via `GET /users/me`; both `login()` and `registerPharmacy()` funnel through a shared `applySession()` that stores the token and sets `user`. `context/ToastContext.jsx` — global toast queue (auto-dismiss 3s) used for the "saved instantly" confirmation (Nielsen visibility-of-system-status). `api.js` now has a module-level `setAuthToken()` so `apiFetch` attaches the bearer token automatically.
- `PharmacistRegisterPage.jsx` — linked from `PharmacistLoginPage.jsx`; posts to `POST /auth/register-pharmacy` and auto-logs in on success (same convention as the plain customer `/auth/register`). Per-field validation (name, email format, password length/match, pharmacy name, address, location) computed on submit, each error tied to its input via `aria-invalid`/`aria-describedby` rather than one summary banner. Location is set via `components/LocationPicker.jsx` (click-or-drag Leaflet marker) *and* plain lat/lng number inputs kept in sync both ways — the map alone isn't keyboard-operable, so the number inputs are a first-class path, not a fallback. Opening hours reuse `components/OpeningHoursEditor.jsx` (extracted from `PharmacyDetailsPage.jsx` — both now share it instead of duplicating the day-editor UI).
- `StockManagerPage.jsx` / `StockRow.jsx` — the fast (<10s) update flow: client-side search filter (no need for a network round trip), a binary In Stock/Out of Stock toggle that saves via `PUT /stock/upsert` immediately on click (optimistic UI, reverts on error), and a debounced (600ms) price field. Intentionally binary — collapses the schema's `low_stock` tier into "In Stock" on read, never writes it — per the explicit ask for a simple two-state toggle; `low_stock` is still reachable via the admin-facing `PUT /stock/:id`. A "Remove" button (only shown once a real `pharmacy_stock` row exists, i.e. `stock_id != null`) opens a `ConfirmDialog` and calls `DELETE /api/stock/:id` — distinct from toggling to out-of-stock, which keeps the row/price and stays confirmation-free for speed. When the search box finds nothing, a "Can't find it? Add a new medicine" button opens `AddMedicineDialog.jsx` (brand name pre-filled from the search query), which `POST /api/medicines` and locally inserts the result into the page's list (same shape the `/pharmacies/:id/stock` endpoint returns) so it's immediately toggleable without a refetch.
- `PharmacyDetailsPage.jsx` — edits only phone/services/opening_hours (scoped intentionally; name/address are not editable here).
- `ReservationsPage.jsx` (pharmacist-facing, distinct from the customer-facing one under `/reservations`) — lists reservations for their own pharmacy with Accept/Reject buttons on `pending` ones (`PUT /api/reservations/:id/status`); accepting/rejecting has no side effect on `pharmacy_stock` — it's purely a status change, deliberately not coupled to stock levels.
- Registration, medicine-add/remove, and the LocationPicker map were verified via `npm run build` and live API calls against a real Postgres instance (register → login → add medicine → stock it → remove it, plus validation-error and duplicate-entry paths), not in an actual browser — same caveat as the rest of this section.

### Seeded accounts (dev only, see `server/db/seed.js`)
- Admin: `admin@medifind.lk` / `Admin@123`
- Pharmacist (Colombo General Pharmacy, id 1): `pharmacist.colombo@medifind.lk` / `Pharmacist@123` — the account to use for dashboard walkthroughs/demos
- Pharmacist (Jaffna Town Pharmacy, id 7): `pharmacist.jaffna@medifind.lk` / `Pharmacist@123`
- Customer: `customer@medifind.lk` / `Customer@123`
