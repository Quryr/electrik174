# DESIGN.md — ELECTRIK174 (Commercial Light/Obsidian Benchmark)

- **Direction:** Hallmark custom (`ed43.pro`-grade Russian commercial discipline — crisp alternating light/obsidian bands, single electric-cobalt brand accent, tight geometric Cyrillic typography, real craft photography, zero 3D/cartoon gimmicks).
- **Palette (OKLCH, zero raw `#000`/`#fff`):**
  - `--bg-light`: `oklch(98.8% 0.004 250)` (services, prices, estimator, contacts)
  - `--surface-light`: `oklch(95.6% 0.006 250)` (need cards, pills, footer)
  - `--bg-dark`: `oklch(13.5% 0.014 255)` (Hero full-bleed stage, real works showcase, final CTA band)
  - `--surface-dark`: `oklch(18.5% 0.015 255)` (dark cards)
  - `--accent`: `oklch(50% 0.22 258)` (Electric Cobalt Blue from VK brand identity, <= 7% of viewport)
  - `--accent-hover`: `oklch(44% 0.22 258)`
- **Typography:**
  - Display: `Commissioner` (600, 700, `-0.03em` tracking, collision-free via Hallmark `theme.mjs check --face`)
  - Body: `Golos Text` (400, 500, 600, `tabular-nums` for prices and phone numbers)
- **Signature Feature:** Interactive **«Смета и вызов за 30 секунд»** — pick scenario / Chelyabinsk district / verbatim VK services / optional `−10%` VK subscriber discount → live itemized estimate with 1-tap Call (`tel:+79511293637`) or Copy + Open VK message.
