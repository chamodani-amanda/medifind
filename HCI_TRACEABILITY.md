# HCI Traceability Matrix — MediFind

Maps the design requirements in `CLAUDE.md` (Nielsen's 10 heuristics,
accessibility requirements, and primary-user needs) to where they're actually
implemented in the codebase, so the reasoning behind UI decisions stays
auditable as the app grows.

## Nielsen's 10 usability heuristics

| # | Heuristic | Implementation | Where |
|---|---|---|---|
| 1 | Visibility of system status | Debounced "Searching…" / "Loading…" text on every async view; toast confirmations (`aria-live="polite"`) on save/reserve/cancel; optimistic stock toggle that shows the new state immediately | `SearchBar.jsx`, `ToastContext.jsx`, `StockRow.jsx` |
| 2 | Match between system and the real world | Plain-language, non-technical error copy (no error codes/stack traces shown to users); relative timestamps ("Updated 5 minutes ago"); open/closed computed in real Sri Lanka time; distances in km; familiar city names as location fallback | `translateError.js`, `relativeTime.js`, `openingHours.js`, `locationPresets.js` |
| 3 | User control and freedom | Reservation flow has an explicit "Go Back" step before submitting; Escape key and backdrop click patterns close dialogs; cancelling a reservation requires confirmation but is always available while `pending`; list/map view is a toggle, not a forced default | `ReservationDialog.jsx`, `Dialog.jsx`, `ViewToggle.jsx` |
| 4 | Consistency and standards | One shared modal shell (`Dialog.jsx`) underlies both `ConfirmDialog` and `ReservationDialog`; one shared status-badge color mapping pattern (`getStockStatus`/`getReservationStatus`) reused across list view, map popups, and both dashboards; `min-h-11` (44px) touch target enforced on every interactive element app-wide | `Dialog.jsx`, `stockStatus.js`, `reservationStatus.js` |
| 5 | Error prevention | Two-step reservation dialog (form → confirm summary) before the booking is submitted; phone number pattern validated client-side before allowing "Continue"; Reserve button hidden entirely when a medicine is `out_of_stock` rather than allowing a doomed request; pharmacy registration validates every field (name, email format, password length, password match, address, map location) before submitting, with a plain-language message next to the specific field that failed rather than one generic banner | `ReservationDialog.jsx`, `PharmacyResultCard.jsx`, `PharmacistRegisterPage.jsx` |
| 6 | Recognition rather than recall | Typo-tolerant autocomplete (fuzzy search) means users don't need to recall exact spelling; ARIA combobox shows suggestions as they type instead of requiring a remembered exact name; stock/open status is always visible on the card, not hidden behind a click | `SearchBar.jsx`, server `utils/fuzzy.js` |
| 7 | Flexibility and efficiency of use | Persisted large-text and language preferences (`localStorage`) so choices don't need repeating; "Choose a city instead" always visible, not gated behind a location-denied state, for users who prefer not to grant geolocation; client-side instant filter on the pharmacist stock list (no network round trip for 20 items) | `TextSizeContext.jsx`, `i18n/index.js`, `LocationControl.jsx`, `StockManagerPage.jsx` |
| 8 | Aesthetic and minimalist design | Binary in-stock/out-of-stock toggle for pharmacists instead of exposing the full 3-tier schema on the fast-update path; one primary action per result card (Reserve / Call); list view is the default over map, per the CLAUDE.md note that it's simpler for low-technical-skill users; "Add a new medicine" only surfaces as a button when a stock search comes back empty, instead of a permanently-visible extra control competing with the everyday search-and-toggle flow | `StockRow.jsx`, `PharmacyResultCard.jsx`, `MedicineSearchPage.jsx`, `StockManagerPage.jsx` |
| 9 | Help users recognize, diagnose, and recover from errors | Every server `error_code` maps to a specific, actionable sentence (e.g. `OUT_OF_STOCK` → "try another pharmacy") instead of a generic failure; all error text uses `role="alert"`; invalid form fields get `aria-invalid` + `aria-describedby` pointing at the visible error text | `translateError.js`, `en.json`/`si.json`/`ta.json` `errors.*` |
| 10 | Help and documentation | Inline examples instead of separate help docs, matching the "simplest, most forgiving" design brief: phone field shows a real-format placeholder (`077 123 4567`); every icon-only or ambiguous control has a descriptive `aria-label` (e.g. reserve button includes medicine + pharmacy name) | `ReservationDialog.jsx`, `PharmacyResultCard.jsx`, `MapView.jsx` |

## Accessibility requirements (CLAUDE.md "Design Requirements")

| Requirement | Implementation | Where |
|---|---|---|
| Large text option | Toggle persisted to `localStorage`, scales all rem-based Tailwind spacing/type via a single `html[data-text-size="large"]` CSS rule (no per-component overrides needed) | `TextSizeContext.jsx`, `TextSizeToggle.jsx`, `index.css` |
| Large touch targets | `min-h-11` (44px, meets WCAG 2.5.5/2.5.8) enforced on every button, link, and input across customer and pharmacist UI | app-wide, see any component |
| Simple, uncluttered navigation | Two-tab primary switch (list/map), one skip-link, no nested menus; pharmacist dashboard is 3 flat tabs | `ViewToggle.jsx`, `PharmacistLayout.jsx` |
| Multi-language support (Sinhala, Tamil, English) | i18next with full-parity locale files, `LanguageSwitcher.jsx`, preference persisted; `<html lang>` kept in sync with the active language so screen readers switch pronunciation correctly | `i18n/index.js`, `i18n/locales/{en,si,ta}.json`, `LanguageSwitcher.jsx` |
| Clear, plain-language error messages | Centralized `translateError()` so every API failure surfaces the same tone/format everywhere it's called | `translateError.js` |

## New features: pharmacist registration + medicine management

### Pharmacist registration (`PharmacistRegisterPage.jsx`)

| Decision | Rationale | Where |
|---|---|---|
| Auto-login immediately after registering (no separate "now go log in" step) | Matches the existing `/auth/register` and `/auth/login` convention of returning `{token, user}` and logging the user in on the spot; fewer required steps is the efficiency-of-use heuristic in practice, and there's no admin-approval gate in this app that would justify an intermediate state | `AuthContext.jsx` (`registerPharmacy`), `server/routes/auth.js` (`POST /auth/register-pharmacy`) |
| Location is set via a clickable/draggable map marker **and** always-visible latitude/longitude number inputs, not the map alone | A map click isn't keyboard-operable, so a map-only picker would fail the accessibility requirements this whole app is built around; the coordinate inputs are a first-class equal path, not a hidden fallback, and they stay in sync with the map in both directions | `LocationPicker.jsx` |
| "Use my current location" button reuses the existing `useGeolocation` hook and only auto-fills coordinates the *first* time it's granted | Reuses the same permission-status copy (`location.requesting`/`denied`/`error`) customers already see, and never silently overwrites a location the pharmacist already picked by hand | `PharmacistRegisterPage.jsx` |
| Per-field inline errors (name, email, password, confirm password, pharmacy name, address, location) computed on submit, each tied to its input via `aria-invalid`/`aria-describedby` | A 10+ field form needs error *recovery* to be locatable, not just present — one generic banner at the top would force a user to re-scan the whole form to find what's wrong | `PharmacistRegisterPage.jsx` |
| Contact name is a required field distinct from the pharmacy's name | The `users.name` column (used for "Logged in as {name}" in the dashboard header) needs a person, not a business name — the two are different in the seed data too (e.g. "Kamal Perera" runs "Colombo General Pharmacy") | `server/routes/auth.js`, `PharmacistLayout.jsx` |
| Opening-hours editor extracted into a shared `OpeningHoursEditor.jsx` | It was 60+ lines of non-trivial stateful UI (per-day checkbox + two time inputs, JSON serialization) already working in `PharmacyDetailsPage.jsx`; a second real call site is exactly when that duplication should stop, not before | `OpeningHoursEditor.jsx`, `PharmacyDetailsPage.jsx`, `PharmacistRegisterPage.jsx` |
| Services field intentionally left out of the registration form | Not in the requested field list, and it's already editable post-registration via the pharmacy details tab — keeping the signup form to what's essential to get listed avoids penalizing a hesitant first-time user with more fields than necessary | `PharmacistRegisterPage.jsx` |

### Medicine management (`StockManagerPage.jsx`, `StockRow.jsx`, `AddMedicineDialog.jsx`)

| Decision | Rationale | Where |
|---|---|---|
| "Add a new medicine" is a search-miss action, not a permanently visible button | The stock page's client-side search already **is** "search the medicine catalogue" (it filters every medicine, not just what's already stocked); surfacing "add new" only when a search turns up nothing keeps the everyday toggle-and-price flow uncluttered, per the minimalist-design heuristic | `StockManagerPage.jsx` |
| New medicines are global catalogue entries, not pharmacy-scoped | Matches the existing `medicines` table design (shared across all pharmacies) — a medicine one pharmacist adds is immediately searchable by customers and addable by other pharmacists too, which is the explicit ask ("then it becomes searchable by customers") | `server/routes/medicines.js` |
| Server rejects a duplicate brand+generic name pair (case-insensitive) instead of silently allowing near-duplicates | Error *prevention*: since the catalogue is shared and growing, a light duplicate guard stops the same medicine from being re-added slightly differently by different pharmacists over time | `server/routes/medicines.js` |
| "Remove" is a distinct action from toggling to "out of stock," and requires confirmation | Toggling to out-of-stock is reversible and keeps the price on record (common case, stays instant/no confirmation per the existing sub-10-second flow); "Remove" actually deletes the stock row and its price, which is harder to undo by accident, so it gets the same `ConfirmDialog` pattern already used for cancelling a reservation | `StockRow.jsx` |
| The fast toggle+price flow itself was left untouched | It already satisfied "search the catalogue and set availability/price" for existing medicines — Remove and Add-new are additive, not a rebuild of something that already worked | `StockRow.jsx` |

## Verification artifacts

| Check | Status | Doc |
|---|---|---|
| WCAG AA color contrast | Audited, all pairs pass | `WCAG_CONTRAST_AUDIT.md` |
| Empty states | Audited, all reachable states covered | `EMPTY_STATES_AUDIT.md` |
| Manual browser walkthrough (geolocation prompt, visual layout, map rendering) | **Not done** — no browser automation tool was available in the sessions that built this feature set; verified so far only via `npm run build`, dev server logs, and direct API calls through the Vite proxy | — |

## Known gaps as of this pass

- Manual in-browser verification (see table above) is still outstanding —
  recommended before shipping, especially for geolocation permission UX and
  actual Leaflet marker rendering.
- Pharmacist registration and medicine management were verified via
  `npm run build`, syntax checks, and direct API calls (see below) but not
  clicked through in an actual browser either — the map click/drag
  interaction in `LocationPicker.jsx` in particular is worth a manual pass.
