# Empty-States Audit — MediFind

Step 7 accessibility/UX pass. Every screen that can render zero results was
checked for a translated, plain-language empty state rather than a blank
area — important for elderly/low-technical-skill users who may otherwise
read a blank screen as "the app is broken."

## Reachable empty states — all covered

| Screen | Trigger | Copy key | File |
|---|---|---|---|
| Medicine search autocomplete | No medicines match the typed query | `search.noResults` | `SearchBar.jsx` |
| Pharmacy results (list/map) | Medicine has no pharmacy stock records | `results.empty` | `MedicineSearchPage.jsx` |
| My Reservations | No reservations tracked on this device | `myReservations.empty` | `MyReservationsPage.jsx` |
| Pharmacist stock manager | Search filter matches nothing | `stockManager.noMatches` | `StockManagerPage.jsx` |
| Pharmacist reservations | No reservations for this pharmacy yet | `reservationsPharmacist.empty` | `ReservationsPage.jsx` |

All five are present in `en.json`/`si.json`/`ta.json`, render at normal text
size with sufficient contrast (see `WCAG_CONTRAST_AUDIT.md`), and sit inside
the same `aria-live` / loading / error conditional chain as their
loaded-with-data sibling, so screen reader users get an announced state
change instead of silence.

## Checked and confirmed unreachable (no fix needed)

- **Pharmacist stock manager, zero medicines at all** (`medicines.length === 0`
  before the search filter is applied) has no explicit empty-state message.
  This is intentionally not built: `GET /pharmacies/:id/stock` does a
  `LEFT JOIN` against the full `medicines` table (see `server/routes/pharmacies.js`
  and the CLAUDE.md note on that route), so the list always contains every
  seeded medicine (20) regardless of stock — this branch cannot occur with
  the current data model. Building UI for an unreachable state would be
  speculative, so it was left out per the "don't build for hypotheticals"
  guidance.

## Not empty states, out of scope

- Loading states (`results.searching`, `stockManager.loading`, etc.) and
  error states (`results.loadFailed`, `translateError.js`) are separate
  conditional branches already covered by the earlier i18n/error-message
  pass, not part of this audit.

## Conclusion

Every reachable zero-result screen has a translated, friendly message. No
code changes were required as a result of this audit.
