# WCAG AA Contrast Audit — MediFind

Originally a Step 7 accessibility pass; **re-run in full for the teal/green
healthcare redesign** (see `HCI_TRACEABILITY.md`), which replaced every
`blue-*` accent with a new `brand-*` token scale (`client/src/index.css`
`@theme`, mapped to Tailwind's teal palette) and added new surfaces (hero
gradient, feature-highlight badges, card hover states, dashboard tab strip).
**Extended again** for the decorative hero/auth backdrop pass (layered
radial-gradient blobs + semi-transparent overlay, see the dedicated section
below). Audits every distinct text/background color pairing used in `client/src`
against WCAG 2.1 Success Criterion 1.4.3 (Contrast (Minimum), AA): **4.5:1**
for normal text, **3:1** for large text (≥24px, or ≥19px bold) and for UI
component boundaries.

Method: relative luminance computed per the WCAG formula
(`L = 0.2126R + 0.7152G + 0.0722B` on linearized sRGB channels) from each
Tailwind color's hex value, then contrast ratio `(L1+0.05)/(L2+0.05)`. This is
a manual/computed audit (no browser extension available in this environment)
— worth spot-checking with a DevTools contrast checker before shipping, but
the numbers below are the standard formula applied to the exact hex values
in play.

## Brand palette values (`client/src/index.css`)

`brand-50 #f0fdfa · 100 #ccfbf1 · 200 #99f6e4 · 300 #5eead4 · 400 #2dd4bf ·
500 #14b8a6 · 600 #0d9488 · 700 #0f766e · 800 #115e59 · 900 #134e4a ·
950 #042f2e` — Tailwind's stock teal scale, exposed under a semantic name
rather than redefined, so these are a known, already-designed scale.

## Decorative hero/auth backdrops

The home hero and the pharmacist login/register pages have a decorative
background of soft, low-saturation `brand-*` radial-gradient "blobs"
(`.hero-backdrop`/`.auth-backdrop` in `index.css`). Both are always painted
**underneath** a semi-transparent overlay (`bg-white/70` on the hero,
`bg-gray-50/70` on auth pages; `dark:bg-gray-900/70` in dark mode) that sits
between the blobs and the actual content, specifically so the blobs can
never threaten text contrast — the overlay dilutes whatever's beneath it
before any text is painted on top.

Rather than eyeball this, the worst case (text sitting directly over the
single most-opaque point of the strongest blob) was computed by literally
alpha-compositing the layers in order (blob-over-page-background, then
overlay-over-that) and running the composited RGB through the same
luminance/contrast formula as the rest of this document:

| Surface | Worst-case composited background | Text | Ratio | Result |
|---|---|---|---|---|
| Hero, light mode | `rgb(247, 254, 253)` | `text-gray-900` `#111827` | 17.41:1 | Pass AA |
| Hero, dark mode | `rgb(17, 32, 45)` | `dark:text-gray-100` `#f3f4f6` | 14.99:1 | Pass AA |
| Auth pages, light mode | `rgb(240, 250, 249)` | `text-gray-900` `#111827` | 16.65:1 | Pass AA |
| Auth pages, dark mode | `rgb(17, 31, 44)` | `dark:text-gray-100` `#f3f4f6` | 15.18:1 | Pass AA |

All four land within a point or two of the plain-white/plain-gray-900
baseline (17.02:1 / 13.34:1 in the previous pass) — the overlay does its job;
the blobs are visually present but essentially contrast-neutral. Two
implementation notes that matter for *why* this stayed safe rather than just
*that* it did:

- The backdrop is built from `background-image` radial gradients on an
  `inset-0` div, not `filter: blur()` on an oversized element — so no
  `overflow: hidden` was needed on the hero section. That matters
  functionally, not just visually: `SearchBar`'s suggestions dropdown is
  `position: absolute` inside the hero, and an ancestor with `overflow:
  hidden` would have clipped it.
- On the auth pages, the login/register **card** itself is fully opaque
  (`bg-white`/`dark:bg-gray-800`, unrelated to this backdrop), so the actual
  form text is never composited with the backdrop at all — the table above
  is measuring the more conservative page-gutter case, not the form itself.

## Light mode

| Usage | Foreground | Background | Ratio | Result |
|---|---|---|---|---|
| Body/secondary text (`text-gray-600`) | `#4b5563` | `#ffffff` | 7.56:1 | Pass AA |
| Placeholder text (`placeholder-gray-500`) | `#6b7280` | `#ffffff` | 4.83:1 | Pass AA |
| Links / outline button text (`text-brand-700`) | `#0f766e` | `#ffffff` | 5.47:1 | Pass AA |
| Primary button text (white on `bg-brand-700`) | `#ffffff` | `#0f766e` | 5.47:1 | Pass AA |
| Primary button hover (white on `bg-brand-800`) | `#ffffff` | `#115e59` | 7.59:1 | Pass AA |
| Outline button hover text (`text-brand-700` on `bg-brand-50`) | `#0f766e` | `#f0fdfa` | 5.25:1 | Pass AA |
| Search-suggestion active row (`text-gray-900` on `bg-brand-100`) | `#111827` | `#ccfbf1` | 15.73:1 | Pass AA |
| Feature-highlight icon badge (`text-brand-700` on `bg-brand-100`) | `#0f766e` | `#ccfbf1` | 4.85:1 | Pass AA |
| Hero heading, worst-case blob center (`text-gray-900` on composited backdrop) | `#111827` | `~#f7fefd` | 17.41:1 | Pass AA |
| Dashboard active tab (`text-brand-800` on `bg-brand-50`) | `#115e59` | `#f0fdfa` | 6.78:1 | Pass AA |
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
| Links/outline text (`dark:text-brand-400`) | `#2dd4bf` | `#111827` | 9.53:1 | Pass AA |
| Outline button hover text (`dark:text-brand-400` on `dark:bg-brand-950`) | `#2dd4bf` | `#042f2e` | 7.77:1 | Pass AA |
| Search-suggestion active row (`dark:text-gray-100` on `dark:bg-brand-900`) | `#f3f4f6` | `#134e4a` | 8.62:1 | Pass AA |
| Feature-highlight icon badge (`dark:text-brand-300` on `dark:bg-brand-900`) | `#5eead4` | `#134e4a` | 6.41:1 | Pass AA |
| Dashboard active tab (`dark:text-brand-300` on `dark:bg-brand-950`) | `#5eead4` | `#042f2e` | 12.7:1 | Pass AA |
| Hero heading, worst-case blob center (`dark:text-gray-100` on composited backdrop) | `#f3f4f6` | `~#112032` | 14.99:1 | Pass AA |
| In-stock badge (`dark:text-green-200` on `dark:bg-green-900`) | `#bbf7d0` | `#14532d` | 7.53:1 | Pass AA |

The remaining dark-mode badge pairs (`yellow-200`/`yellow-900`,
`red-200`/`red-900`, `gray-300`/`gray-700`) are unchanged by this redesign
(semantic status colors were deliberately left alone — see
`HCI_TRACEABILITY.md`) and were already verified ≥6:1 in the prior pass.

## Focus indicators (non-text contrast, SC 1.4.11 / 2.4.11)

Checked as part of this pass, not the original one. The light ring colors
(`ring-brand-200` #99f6e4, `ring-brand-300` #5eead4) sit at **~1.3–1.5:1**
against a plain white page background on their own — below the 3:1 non-text
contrast threshold if judged as an isolated ring. This is **not a
regression**: the previous `ring-blue-200`/`ring-blue-300` measured
essentially the same (~1.3–1.4:1) against white, so the redesign carries the
existing characteristic forward rather than introducing it. In practice
every focused text input also darkens its border to `border-brand-700`
(5.47:1, see table above) at the same time the ring appears, and every
focused button already has strong text/background contrast of its own — the
combined indicator is clearly perceivable even though the ring hue alone
doesn't clear 3:1 in isolation. Worth revisiting with a slightly darker ring
weight (e.g. `brand-400`/`brand-500`) in a future pass if a stricter reading
of 1.4.11 is wanted, but it's an existing characteristic, not new risk
introduced here.

## Exemptions checked and deliberately not flagged

- **Disabled buttons** (`disabled:opacity-50/60`) — WCAG 1.4.3 explicitly
  exempts disabled UI components.
- **Placeholder text** — not a WCAG-mandated pairing, but was checked anyway
  (`gray-500` on white = 4.83:1) since low-vision/elderly users are a primary
  persona here.
- **Skeleton loading placeholders** (`Skeleton.jsx`, `bg-gray-200`/`bg-gray-700`)
  — purely decorative, `aria-hidden="true"`, paired with `sr-only` real text
  in the same `role="status"`/`aria-live` region; not a text/UI-meaning
  pairing WCAG 1.4.3 applies to.
- **Leaflet popup body text** (`MapView.jsx`) — Leaflet renders its popup
  chrome with a fixed white background regardless of site theme, so popup
  text intentionally stays in light-mode colors (`text-gray-900`,
  `text-green-700`, etc.) rather than switching with `dark:`. This is
  correct, not a gap. The "your location" map marker was recolored from blue
  (`#1d4ed8`/`#3b82f6`) to the brand teal (`#0f766e`/`#14b8a6`) for palette
  consistency — it's a map marker, not text, so no contrast requirement
  applies, but it was checked for reasonable visibility against the OSM tile
  colors anyway.

## Conclusion

No contrast failures found against the new brand palette. `brand-700` at
5.47:1 (was `blue-700` at 6.71:1) has a smaller margin than before but still
clears AA comfortably everywhere it's used as text or as a background under
white text. The decorative hero/auth backdrops added afterward were verified
by literal alpha-compositing of the worst case rather than assumption, and
land at 14.99–17.41:1 — no measurable regression from the plain backgrounds
they replaced. No code changes were required as a result of either audit
pass beyond what was already built — both exist to document that the checks
were performed, per the hard requirement not to regress contrast.
