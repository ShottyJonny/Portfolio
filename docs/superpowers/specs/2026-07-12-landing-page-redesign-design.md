# Portfolio redesign — from split-screen to tech-landing-page shell

**Date:** 2026-07-12
**Owner:** Jon Hoffman
**Supersedes (visual direction only):** `BUILD-BRIEF.md` §2 (the vertical dark/light split concept) and the mobile hybrid hero in `BUILD-BRIEF.md` §6. Content facts in `BUILD-BRIEF.md` (project descriptions, stack chips, weighting, live URLs) remain the source of truth and are unaffected.

## 1. What's changing and why

The current build implements a full-height vertical split — dark-left ("how it works") / light-right ("how it looks") divided by a gold seam — per `BUILD-BRIEF.md` §2. The client wants to replace this with a conventional tech-company landing page: top nav, single-column hero, stacked sections, footer. This is a structural/visual pivot, not a content pivot — the verified project copy, stack chips, pipeline steps, principles, and the Ledger quiz/identity-card animations all carry over unchanged.

**Reference point:** bold/confident, Stripe/Apple-style — big sans display type, generous section breaks, full-bleed color-blocked sections rather than subtle gradients.

## 2. Page structure (top to bottom)

1. **Nav** (fixed/sticky)
2. **Hero**
3. **Proof strip**
4. **Work** — section intro, then three chapters in sequence:
   - Concierge & Co chapter
   - Ledger chapter
   - Photography chapter (placeholder — see §6)
5. **About**
6. **Contact**
7. **Footer**

This replaces the current `index.astro` order (`IntroSpread → ConciergeSpread → ConciergeMap → ConciergeBoards → LedgerSpread → LedgerQuiz → LedgerFloor`).

## 3. Design tokens

- **Base mode:** dark-first. Page background defaults to the existing dark-shell tokens (`--d-bg`, `--d-panel`, `--d-ink`) everywhere except the color-blocked project chapters. The light-shell tokens (`--l-*`) are no longer used at the page level.
- **Display type:** headlines move from `--font-display` (Spectral serif) to `--font-sans` (Hanken Grotesk), at a new heavier weight (700) added to the Google Fonts request in `Base.astro` (currently only 400/500/600 are loaded). No portfolio headline uses Spectral going forward.
  - **Exception:** Spectral stays loaded and in use for two small in-product recreations that already exist — the Ledger identity-card quote (`LedgerSpread.astro` `.idcard__quote`) and the quiz's italic payoff line (`LedgerQuiz.astro` `.quizcard__payoff`) — because these emulate real Ledger product UI, not portfolio chrome. No new use of Spectral is introduced.
- **Section background variants (new):**
  - `--sec-dark`: portfolio shell (`--d-bg`/`--d-ink`) — used for Nav, Hero, Proof strip, Work-section intro, Photography chapter, About, Contact, Footer.
  - `--sec-concierge`: near-black `--cg-black` (`#0f0f0f`) + gold `--cg-gold` (`#e0c882`) — reuses existing `--cg-*` tokens, promoted from card-only accents to a full section background.
  - `--sec-ledger`: emerald `--lg-emerald` (`#02221E`) + brass `--lg-brass` (`#c79a3f`) + parchment `--lg-parch` (`#efe5cf`) — reuses existing `--lg-*` tokens the same way.
- **Removed:** `.seam`, `.split`, `.col--dark`, `.col--light`, and the `--seam`/`--seam-glow` tokens. Nothing in the new design references them, so they're deleted rather than left dormant.

## 4. New shared layout primitives (`global.css`)

- `.section` — full-bleed chapter wrapper; modifiers `.section--dark`, `.section--concierge`, `.section--ledger` set background + ink colors for everything inside.
- `.showcase` — a content/media pair inside a section, two-column on desktop, stacking top-to-bottom on mobile (content first). Modifier `.showcase--reverse` swaps which side content/media sit on, for alternating rhythm down a chapter.
- `.showcase--center` — variant for sub-sections whose "media" is a single centered device/card (today's `Map`, `Boards`, `Floor`, `Quiz` sub-sections already center their device in a `.col--light.col--center`; this becomes the direct replacement).
- Existing type-role classes (`.eyebrow`, `.chip`, `.kicker`, device frame classes `.device--phone`/`.device--browser`) carry over unchanged — they're already section-agnostic.

## 5. Nav

Fixed/sticky, translucent dark background with `backdrop-filter: blur()` and a bottom hairline — always-on styling, no scroll-triggered JS state (keeps to the brief's minimal-JS/performance mandate).

- **Left:** the existing personal "cloud mark" (`public/assets/photography/cloudmark-gold.png`) + "Jon Hoffman" wordmark.
- **Center/right:** in-page links — Work, About, Contact.
- **Right:** CTA button, "Get in touch" → scrolls to Contact.
- **Mobile (<880px):** drop the in-page links, keep logo + CTA only. No hamburger menu / no added JS.
- **Accessibility:** add a "skip to content" link (there was no persistent nav before, so this is new) that jumps past the nav to the Hero/main content; visible focus states on all nav links and the CTA.

## 6. Hero

Full-height, `--sec-dark` background.

- Eyebrow: "Designer · Developer" (or equivalent).
- Headline: single bold statement built around the "designer who ships" positioning (e.g. directional copy *"I design interfaces, then I ship them."* — final wording is an open item, same as `BUILD-BRIEF.md` §8's "final copy pass on headlines").
- One supporting sentence.
- Primary CTA: **"View my work"** — smooth-scrolls to the Work section intro (also the Nav's Work anchor target).

## 7. Proof strip

Thin band directly under the Hero, `--sec-dark` background. Three/four quick credibility items with live links: Concierge & Co (web + iOS), Ledger (ledger.vote), Jon Hoffman Photography — plus a quiet performance/a11y note (e.g. "Built for ~100 Lighthouse"). Styled as a simple text+link row using the existing monospace chip styling, not a logo wall.

## 8. Work section

- **Section intro:** short "Work" heading directly after the Proof strip (this is the Nav's `#work` scroll anchor), one line of framing copy, then straight into the Concierge chapter. `--sec-dark` background.
- **Concierge chapter** (`--sec-concierge` background):
  1. Chapter opener (refactored `ConciergeSpread.astro`): kicker "01 / Concierge & Co", headline, pipeline steps, stack chips, proof line as `.showcase__content`; the welcome video/device as `.showcase__media`. Content-left/media-right.
  2. Map (refactored `ConciergeMap.astro`): `.showcase--reverse` (content-right, centered device-left).
  3. Boards (refactored `ConciergeBoards.astro`): back to content-left/media-right.
- **Ledger chapter** (`--sec-ledger` background):
  1. Chapter opener (refactored `LedgerSpread.astro`): kicker "02 / Ledger", headline, principles list, proof line as content; the identity card as media. Content-left/media-right.
  2. Floor (refactored `LedgerFloor.astro`): `.showcase--reverse`.
  3. Quiz (refactored `LedgerQuiz.astro`): back to content-left/media-right; the compass-reveal card keeps its existing animation and reduced-motion handling untouched.
- **Chapters butt directly against each other** with a hard color-block cut — no gradient or seam graphic between them.
- **Photography chapter (new — currently missing from the build):** per `BUILD-BRIEF.md` §D, this is the compact ~15%-weight chapter. Stays on `--sec-dark` (neutral) rather than inventing a third full brand palette, since Photography's identity is photographic/image-forward rather than a distinct color system. One short showcase row: headline + stack chips (`React/TS`, `Stripe`, `Supabase`, `Netlify Functions`, `PWA`) alongside a placeholder image slot using the existing `.shot-placeholder` pattern. Noticeably shorter than the Concierge/Ledger chapters. Real photography imagery/screenshots are a follow-up content pass, same as the open items already tracked in `BUILD-BRIEF.md` §8.

## 9. About

Short, `--sec-dark` background, text-only (no portrait — none exists yet; a slot can be added later without restructuring). A few sentences on background and approach, centered on "designs and builds, end to end."

## 10. Contact

Maps the existing brief's "Close" concept (`BUILD-BRIEF.md` §E) onto the new shell: cloud mark, one line of framing copy, then a large mailto CTA (`hello@jonhoffman.co`). `--sec-dark` background.

## 11. Footer

Minimal, `--sec-dark` (or slightly darker) background: live links to all three products (conciergeapp.vip, ledger.vote, jonhoffmanphotography.com, App Store), small copyright line, small cloud mark.

## 12. File plan

**New files:**
- `src/components/Nav.astro`
- `src/components/Hero.astro`
- `src/components/ProofStrip.astro`
- `src/components/WorkIntro.astro` (the "Work" section heading/anchor)
- `src/components/PhotographyShowcase.astro` (placeholder chapter)
- `src/components/About.astro`
- `src/components/Contact.astro`
- `src/components/Footer.astro`

**Refactored (structure/CSS, not content rewrite):**
- `src/components/ConciergeSpread.astro`, `ConciergeMap.astro`, `ConciergeBoards.astro`
- `src/components/LedgerSpread.astro`, `LedgerFloor.astro`, `LedgerQuiz.astro`

**Removed:**
- `src/components/IntroSpread.astro` (replaced by `Hero.astro`)

**Modified:**
- `src/layouts/Base.astro` — remove the `.seam` span; wrap `<slot />` with `Nav` above, `Footer` below; add the `wght@700` weight to the Hanken Grotesk font request.
- `src/pages/index.astro` — new section order per §2.
- `src/styles/global.css` — retire page-level `.seam`/`.split`/`.col--dark/light`; add `.section`/`.showcase`/`.showcase--reverse`/`.showcase--center` primitives per §4; keep existing type-role and device-frame classes.

## 13. Responsive & accessibility notes

- Showcase sub-sections stack content-then-media top-to-bottom on mobile in source order — this is *simpler* than the current build, which needs a special hybrid dark-top/light-bottom hero hack (`BUILD-BRIEF.md` §6) to fake a vertical split under 880px. That hack is removed entirely; ordinary responsive stacking replaces it.
- Reduced-motion handling already implemented for the Ledger quiz compass animation and the identity-card "welcome" overlay carries over unchanged.
- New: skip-to-content link (no persistent nav existed before), visible focus states on nav links/CTA, and a contrast check on the new heavier-weight headline type against each chapter's brand background (Concierge gold-on-black and Ledger brass/parchment-on-emerald are already verified combinations from the existing card designs; the check is to confirm they still pass at larger display-type sizes).

## 14. Explicitly out of scope for this pass

- Final hero/about/contact copy (flagged as open, same as `BUILD-BRIEF.md` §8).
- Real Photography screenshots/imagery (placeholder only, per §8).
- Splash/zoom-into-seam intro animation — removed along with the split concept; not replaced with an equivalent intro animation in this pass.
