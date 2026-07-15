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

## Tech Stack & Structure

- `/client` — React + Vite, Tailwind CSS v4 (via `@tailwindcss/vite` plugin, imported with `@import "tailwindcss";` in `src/index.css` — no `tailwind.config.js`/PostCSS in v4). Dev server proxies `/api` to `http://localhost:4000` (see `vite.config.js`).
- `/server` — Node.js (ESM, `"type": "module"`) + Express + `better-sqlite3` (synchronous, file DB at `server/db/medifind.sqlite`, gitignored).
  - `db/schema.sql` — table definitions, applied on startup via `db/index.js`.
  - `db/seed.js` — idempotent seed (10 pharmacies across Jaffna/Colombo, 20 medicines, 4 sample users); auto-runs on server startup if `medicines` table is empty, or run directly with `npm run seed`.
  - `routes/` — `auth.js` (register/login, JWT), `users.js` (admin-only), `pharmacies.js` (public read, distance sort via `?lat=&lng=`), `medicines.js` (public read, typo-tolerant search via `?q=` using Levenshtein in `utils/fuzzy.js`; `/:id/pharmacies` also accepts `?lat=&lng=` for distance-sorted results), `stock.js` (pharmacist/admin write, customer-facing `/reserve` endpoint).
  - `middleware/auth.js` — `authenticate` (JWT) and `requireRole(...roles)`.
  - `utils/geo.js` — shared `haversineDistanceKm`, used by both `pharmacies.js` and `medicines.js`.
  - `pharmacies.opening_hours` is stored as a JSON string keyed by weekday (`{"mon":{"open":"08:00","close":"21:00"},...}`, day omitted/null = closed), not free text — needed so the client can compute real open/closed status. See `monToSat`/`allWeek` helpers in `db/seed.js`.
- Root `package.json` — `npm run dev` runs both servers concurrently (via `concurrently`); `npm run seed` reseeds the DB.

### Customer medicine search page (`client/src/components/MedicineSearchPage.jsx`)
- `SearchBar.jsx` — ARIA combobox with debounced (250ms) fuzzy autocomplete against `/api/medicines?q=`. Fuzzy threshold tuned to `2.3` in `medicines.js` (2.6 was too loose — matched unrelated medicines on garbled input).
- `useGeolocation.js` hook — auto-requests device location on mount; always-visible "Choose a city instead" control (`LocationControl.jsx` + `data/locationPresets.js`) lets the user override at any time, not just on denial.
- `utils/openingHours.js` — parses the structured `opening_hours` JSON and computes "Open now / Closed now" using `Asia/Colombo` timezone via `Intl.DateTimeFormat`, regardless of the browser's local timezone.
- `utils/relativeTime.js` — formats `pharmacy_stock.last_updated` (SQLite UTC string) as "Updated N minutes/hours/days ago".
- `ViewToggle.jsx` / `MapView.jsx` — list ↔ map toggle (defaults to list, per user research on low-technical-skill users); map uses `leaflet` + `react-leaflet` (v5, React 19-compatible) with OpenStreetMap tiles. `utils/leafletIcons.js` re-points Leaflet's default marker image URLs at Vite-bundled assets (required fix — Leaflet's default `_getIconUrl` breaks under bundlers); those PNGs end up base64-inlined in the build, not emitted as separate files, which is expected. Map popups reuse `getOpenStatus`/`getStockStatus` for consistency with the list view and add a "Get Directions" link to Google Maps (`https://www.google.com/maps/dir/?api=1&destination=...`, includes `origin=` when user coords are known).
- Not verified in an actual browser (no browser automation tool available this session) — checked via `npm run build`, dev server logs, and direct API calls through the Vite proxy instead. Geolocation permission-prompt behavior, visual layout, and actual map/marker rendering are unverified; worth a manual pass before shipping.

### Seeded accounts (dev only, see `server/db/seed.js`)
- Admin: `admin@medifind.lk` / `Admin@123`
- Pharmacist (Colombo General Pharmacy, id 1): `pharmacist.colombo@medifind.lk` / `Pharmacist@123`
- Pharmacist (Jaffna Town Pharmacy, id 7): `pharmacist.jaffna@medifind.lk` / `Pharmacist@123`
- Customer: `customer@medifind.lk` / `Customer@123`

Schema is intentionally limited to `users`, `pharmacies`, `medicines`, `pharmacy_stock` — no dedicated `reservations` table yet; `/api/stock/:id/reserve` currently just steps `availability_status` down a tier. Revisit if per-user reservation history/tracking becomes a requirement.
