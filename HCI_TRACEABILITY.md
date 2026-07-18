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
| 5 | Error prevention | Two-step reservation dialog (form → confirm summary) before the booking is submitted; phone number pattern validated client-side before allowing "Continue"; Reserve button hidden entirely when a medicine is `out_of_stock` rather than allowing a doomed request | `ReservationDialog.jsx`, `PharmacyResultCard.jsx` |
| 6 | Recognition rather than recall | Typo-tolerant autocomplete (fuzzy search) means users don't need to recall exact spelling; ARIA combobox shows suggestions as they type instead of requiring a remembered exact name; stock/open status is always visible on the card, not hidden behind a click | `SearchBar.jsx`, server `utils/fuzzy.js` |
| 7 | Flexibility and efficiency of use | Persisted large-text and language preferences (`localStorage`) so choices don't need repeating; "Choose a city instead" always visible, not gated behind a location-denied state, for users who prefer not to grant geolocation; client-side instant filter on the pharmacist stock list (no network round trip for 20 items) | `TextSizeContext.jsx`, `i18n/index.js`, `LocationControl.jsx`, `StockManagerPage.jsx` |
| 8 | Aesthetic and minimalist design | Binary in-stock/out-of-stock toggle for pharmacists instead of exposing the full 3-tier schema on the fast-update path; one primary action per result card (Reserve / Call); list view is the default over map, per the CLAUDE.md note that it's simpler for low-technical-skill users | `StockRow.jsx`, `PharmacyResultCard.jsx`, `MedicineSearchPage.jsx` |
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
