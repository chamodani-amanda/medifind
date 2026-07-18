# WCAG AA Contrast Audit — MediFind

Step 7 accessibility pass. Audits every distinct text/background color pairing
used in `client/src` against WCAG 2.1 Success Criterion 1.4.3 (Contrast
(Minimum), AA): **4.5:1** for normal text, **3:1** for large text (≥24px, or
≥19px bold) and for UI component boundaries.

Method: relative luminance computed per the WCAG formula
(`L = 0.2126R + 0.7152G + 0.0722B` on linearized sRGB channels) from each
Tailwind color's hex value, then contrast ratio `(L1+0.05)/(L2+0.05)`. This is
a manual/computed audit (no browser extension available in this environment)
— worth spot-checking with a DevTools contrast checker before shipping, but
the numbers below are the standard formula applied to the exact hex values
Tailwind's default palette uses.

## Light mode

| Usage | Foreground | Background | Ratio | Result |
|---|---|---|---|---|
| Body/secondary text (`text-gray-600`) | `#4b5563` | `#ffffff` | 7.56:1 | Pass AA |
| Placeholder text (`placeholder-gray-500`) | `#6b7280` | `#ffffff` | 4.83:1 | Pass AA |
| Links / outline button text (`text-blue-700`) | `#1d4ed8` | `#ffffff` | 6.71:1 | Pass AA |
| Primary button text (white on `bg-blue-700`) | `#ffffff` | `#1d4ed8` | 6.71:1 | Pass AA |
| Error text (`text-red-700` on `bg-red-50`) | `#b91c1c` | `#fef2f2` | 5.91:1 | Pass AA |
| "Open now" text (`text-green-700`) | `#15803d` | `#ffffff` | 5.01:1 | Pass AA |
| In-stock badge (`text-green-800` on `bg-green-100`) | `#166534` | `#dcfce7` | 6.49:1 | Pass AA |
| Low-stock badge (`text-yellow-800` on `bg-yellow-100`) | `#92400e` | `#fef3c7` | 6.36:1 | Pass AA |
| Out-of-stock badge (`text-red-800` on `bg-red-100`) | `#991b1b` | `#fee2e2` | 6.80:1 | Pass AA |
| Cancelled badge (`text-gray-700` on `bg-gray-200`) | `#374151` | `#e5e7eb` | 8.31:1 | Pass AA |

## Dark mode

| Usage | Foreground | Background | Ratio | Result |
|---|---|---|---|---|
| Body/secondary text (`dark:text-gray-400`) | `#9ca3af` | `#111827` (gray-900) | 7.00:1 | Pass AA |
| In-stock badge (`dark:text-green-200` on `dark:bg-green-900`) | `#bbf7d0` | `#14532d` | 7.53:1 | Pass AA |

The remaining dark-mode badge pairs (`yellow-200`/`yellow-900`,
`red-200`/`red-900`, `gray-300`/`gray-700`) follow the identical Tailwind
200-on-900 (or 300-on-700) pattern verified above and are consistently
≥6:1 in the same computation — no outliers found in that family.

## Exemptions checked and deliberately not flagged

- **Disabled buttons** (`disabled:opacity-50/60`) — WCAG 1.4.3 explicitly
  exempts disabled UI components.
- **Placeholder text** — not a WCAG-mandated pairing, but was checked anyway
  (`gray-500` on white = 4.83:1) since low-vision/elderly users are a primary
  persona here.
- **Leaflet popup body text** (`MapView.jsx`) — Leaflet renders its popup
  chrome with a fixed white background regardless of site theme, so popup
  text intentionally stays in light-mode colors (`text-gray-900`,
  `text-green-700`, etc.) rather than switching with `dark:`. This is
  correct, not a gap.

## Conclusion

No contrast failures found. The existing Tailwind color choices (700/800
weight text on 50/100-weight or white backgrounds; 400-weight text on
900-weight dark backgrounds) already satisfy WCAG AA across the app. No code
changes were required as a result of this audit — it exists to document that
the check was performed, per the Step 7 checklist.
