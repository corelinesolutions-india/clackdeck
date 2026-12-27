# Clackdeck — DESIGN.md (Internal, Unpublished)

## 1. Subject, Audience, Job
- **Subject:** Clackdeck is a 100% browser-side typing speed test and touch-typing practice deck styled as an anodized aluminum mechanical keyboard with a split-flap departure-board readout.
- **Audience:** Worldwide students, office workers, exam candidates (SSC, clerical, admin), developers, and phone typists who want an instant WPM/accuracy check, weak-key drills, and a crisp shareable result card without sign-up or ads.
- **Single Job:** Let the visitor start typing immediately on a preloaded passage, watch every keystroke light up the mechanical keycap deck and flip the split-flap readout, see weak keys mapped on the deck, and download a 1200×630 PNG result card.

## 2. Competitor Peer Study
- **Monkeytype:** Clean minimalist typing area, strong word-list modes, weak physical identity, no free downloadable result card, stats gated behind an optional account.
- **Typing.com / TypingTest.com / 10FastFingers:** High search visibility for 1/5/10-minute and paragraph tests, cluttered with ads, lesson funnels, and dated numeric tables.
- **What we beat:** Instant second-0 typing with zero ads or account gates, a signature tactile mechanical keycap deck that reacts per keystroke and doubles as a post-test weak-key heatmap, a crisp split-flap WPM/ACC/TIME readout, and a zero-watermark 1200×630 PNG result card.

## 3. Modes per Surface
- **Operate (above the fold):** H1, mode/duration toggle chips, primary "Start typing" CTA, porcelain passage strip, anodized mechanical keycap deck, and split-flap readout. High precision, zero distraction.
- **Read (below the fold):** 50–60 word direct AEO answer, single WPM/formula reference table, 3–4 concise FAQs, and contextual links to related typing modes.

## 4. Token Plan

### Color Palette
- `--desk: #C5DDF0` — Powder-blue anodized aluminum desk / page canvas
- `--deck-bezel: #AECEE6` — Recessed anodized keyboard tray bezel
- `--cap: #24384A` — Charcoal sculpted keycap top
- `--cap-side: #182734` — Sculpted keycap lower skirt / shadow
- `--legend: #F4F8FA` — Keycap legend and split-flap digits (11.30:1 on cap, 14.78:1 on flap)
- `--flap: #17242F` — Split-flap departure-board tile
- `--paper: #F8FBFC` — Porcelain passage strip and result panel
- `--ink: #12263A` — Primary ink (10.98:1 on desk, 14.5:1 on paper)
- `--muted: #3D5566` — Secondary text (5.57:1 on desk, 7.5:1 on paper)
- `--accent: #0B4F8A` — Cobalt primary CTA, active key, focus ring (8.40:1 white on cobalt, 5.99:1 on desk)
- `--miss: #8A3B00` — Wrong character / weak key highlight, always paired with underline or text list (7.46:1 on paper)
- `--ok: #0F5A3C` — Correct character / success state (7.93:1 on paper)
- `--line: #5B7385` — Meaningful borders (3.54:1 on desk)

### Typography
- **Display:** `Chakra Petch` (700) — squared keycap-legend geometry for H1, split-flap digits, and big result numbers. Self-hosted WOFF2 (OFL-1.1).
- **Body / UI:** `Karla` (400, 500, 700) — crisp, readable passage text, controls, and reference copy. Self-hosted WOFF2 (OFL-1.1).
- **Scale & Floor:** H1 30–34px desktop / 24px mobile; body 16px minimum; passage 20–22px (22–24px on /typing-test-mobile); tabular numerals on all readouts; strict >= 12px floor everywhere including keycap legends, split-flap labels, and canvas text (>= 24px inside 1200×630 PNG).

### Layout & Wireframes
Left-aligned tool workspace (max-width 1180px).
- **Desktop 1440×900:** Two-column deck layout (left ~62%: H1, compact one-line sub, wrapped mode/duration chips, primary "Start typing" + "Restart" + sound toggle row, porcelain passage strip, 3-row mechanical keycap deck + spacebar; right ~38%: split-flap WPM/ACC/TIME board, personal best / weak-key strip, and live result card preview + PNG download).
- **Mobile 375×812 & 320×640:** Single-column stack: Header (56px) -> H1 -> wrapped chip row (`flex-wrap: wrap; overflow-x: visible; gap: 8px`, >= 44px touch targets) -> primary CTA row -> compact 3-tile split-flap strip -> porcelain passage strip -> responsive mechanical keycap deck (on <= 360px, home row + next-key spotlight so every legend stays >= 12px with zero horizontal overflow) -> post-test result card below.

### Signature Element
Anodized powder-blue mechanical keycap deck (sculpted charcoal keys that visibly depress 2px and glow cobalt on each keystroke, show finger zones on /touch-typing, and transform into a weak-key heatmap after the test) paired with a 3-tile dark split-flap departure-board readout.

## 5. Uniqueness & Portfolio Sameness Review
- Checked against Sites #1–#12: zero overlap in palette (powder-blue anodized aluminum + charcoal + cobalt), typography (Chakra Petch + Karla), physical metaphor (mechanical keycap deck + split-flap board), or domain (typing speed test & touch-typing practice).
- Rejected generic SaaS cards, gradient backgrounds, dark-mode hacker neon, and emoji icons. Every control uses custom-styled accessible buttons with `aria-pressed` (0 native `<select>`/`<input type=range>`).
