# Portfolio restructure — from one dark scroll to Home / Work index / Case study

**Date:** 2026-08-13
**Owner:** Jon Hoffman
**Reference:** `Jon Hoffman - Portfolio.html` (bundled three-screen prototype, supplied by Jon). The prototype is the visual and structural target. It fakes navigation with client-side state; this build uses real routes instead.
**Supersedes (visual direction only):** `docs/superpowers/specs/2026-07-12-landing-page-redesign-design.md`. That spec established a dark-first single-page shell with stacked project chapters. This one replaces the shell (now light-first), the type (no serif headlines), and the information architecture (three routes, not one scroll). Content facts in `BUILD-BRIEF.md` — project descriptions, live URLs, scope-per-project — remain the source of truth and are unaffected.

## 1. What's changing and why

The current build is a single dark scroll (`#0d0f15`, Spectral 300 serif headings) of twelve stacked sections, several carrying live animated recreations of the real products. It reads as an immersive showreel.

The prototype is a different argument: an editorial, evidence-first site on parchment. Its claim is not "look at this motion" but "here are sixteen things I made and exactly what I did on each." Home is a fast index; `/work` carries the evidence; the case study carries the reasoning.

The restructure is therefore three simultaneous shifts:

1. **Shell** — dark → light parchment, 12–14px radii → 3px, Spectral serif → Hanken Grotesk 800.
2. **Architecture** — one scroll → three routes.
3. **Emphasis** — animated chapters on the home page → a filterable index of sixteen captioned examples, with the animations relocated into it as entry media.

The animated work is **relocated, not deleted**. `LedgerQuiz.astro` (481 lines) and the Concierge chapter components become the media for their matching index entries.

## 2. Decisions taken

| Question | Decision |
|---|---|
| Three screens as routes, tabs, or one scroll? | **Real Astro routes.** Shareable case-study URL, working back button, per-page CSS/JS. |
| Fate of the live recreations? | **Move into the work index** as entry media. Nothing built is deleted. |
| Ten examples with no screenshot? | ~~Build 5 as diagrams, 2 are already live recreations, 3 stay honest placeholders.~~ **Amended 2026-08-20: 5 diagrams, 5 live recreations, 0 placeholders.** |
| About and Contact sections? | **Dropped**, per the prototype. Header mailto + footer email line only. |

## 3. Route architecture

```
src/pages/index.astro          Home
src/pages/work/index.astro     Work index — sixteen examples
src/pages/work/[slug].astro    Case studies; one entry at launch: trip-composer
src/data/work.ts               The sixteen entries — single source of truth
src/data/cases.ts              Case-study content
```

`src/data/work.ts` is consumed by the index page, the filter buttons, **and** the home cards' count lines. "Eight examples" / "Five" / "Three" are computed from the data, never typed, so they cannot drift from reality.

Nav becomes real links (`/`, `/work`, and the case study), with `aria-current="page"` replacing the prototype's active-tab background state.

### 3.1 Copy correction

The prototype's cards read "Eight examples **below**", which was true when the index lived on the same page. On a separate route these become "Eight examples in the index" (and equivalents). Same for the flagship card's button, which stays "Read the composer case study" — that already reads correctly as a link.

## 4. Design tokens

`global.css` inverts from dark shell to light shell. The three project palettes (`--cg-*`, `--lg-*`, and the Photography neutral) are **unchanged** — the prototype keeps using them verbatim for the dark cards and bands.

### 4.1 New shell tokens

| Token | Value | Role |
|---|---|---|
| `--bg` | `#f7f4ee` | page ground (parchment) |
| `--surface` | `#ffffff` | raised card (Photography card, preview panel) |
| `--ink` | `#1a1714` | headings, primary text |
| `--ink-2` | `#57504a` | body, lede (≈7.5:1 on `--bg`) |
| `--ink-3` | `#6f665d` | mono labels, captions (≈4.6:1 on `--bg`) |
| `--hairline` | `rgba(26,23,20,.14)` | card borders, footer rule |
| `--rule` | `rgba(26,23,20,.22)` | hero product-list rules, filter button borders |
| `--link` | `#8e3f21` | see §4.4 |
| `--link-hover` | `#732f16` | see §4.4 |

### 4.2 Retired tokens

`--d-bg`, `--d-panel`, `--d-ink`, `--d-soft`, `--d-soft-2`, `--d-dim`, `--d-hairline`, `--d-accent`, `--d-live` are removed.

The `.section--dark` / `--concierge` / `--ledger` modifiers were built to re-tone a full-width section. Nothing in the new design is a full-width toned section except the case-study bands, so these are **demoted to card-level tone classes** (`.tone--concierge`, `.tone--ledger`, `.tone--paper`) that set the same scoped custom properties on a card instead of a section. The `.sheet` parchment rules currently prefixed `.section--ledger .sheet` reparent to `.tone--ledger .sheet` unchanged.

### 4.3 Type and radii

- **Headings:** `--font-sans` (Hanken Grotesk) at **800**, never Spectral. Tracking scales with size: `-0.038em` on the hero, `-0.025em` on section H2s, `-0.015em` on card H3s.
- **Spectral is removed from the Google Fonts request in `Base.astro`.** The prototype loads it and never uses it. Georgia remains hard-coded inside the Ledger parchment sheet, because that is Ledger's own brand serif being recreated, not portfolio chrome. Confirm no `--font-display` references survive before deleting the token.
- **Radii:** `--r-card`, `--r-step`, `--r-chip` all become **3px**. `--r-pill` (99px) is **retired** — nothing in the prototype is a pill, including the filter buttons, which are 3px rectangles. The single exception is the layout-toggle group, whose 10px outer track holds 3px inner buttons; that gets its own `--r-track: 10px`. The near-square corner is a large part of the prototype's character and is deliberate, not an oversight.

### 4.4 Contrast correction to the prototype

The prototype sets `a { color:#b4552f }` and reuses that rust for the 12px mono hero eyebrow. Against `#f7f4ee` that is **≈4.3:1** — it clears AA for large text (3:1) but falls short of the 4.5:1 required for body and small text, and both of its actual uses are small text.

Its own hover value `#8e3f21` measures **≈6.3:1**. This build promotes that to the resting colour and darkens hover to `#732f16`.

This is a required change, not a preference. Index entry 10 is *"A brass tone that failed contrast"* — a site making that argument cannot ship a link colour that fails the same test.

## 5. Home

### 5.1 Hero

Two-column grid, `minmax(0,7fr) minmax(0,5fr)`, `align-items:end`.

- **Left:** mono eyebrow "Designer, developer"; H1 `clamp(44px,7.4vw,104px)` / `line-height:.98` / `-0.038em`, breaking as "I design software / and then build it."; a 20px lede at `max-width:46ch`; a "Work index" button linking to `/work`.
- **Right:** three ruled rows (top border each, bottom border on the last) — product name 16px/600, one-line description in `--ink-2`, mono link to the live URL. This replaces `ProofStrip.astro` and `WorkIntro.astro` entirely.

### 5.2 Project cards

A `18px`-gap stack:

1. **Flagship** — full-width dark card (`--cg-black`), `6fr/6fr`. Gold H2 (`--cg-gold`), body in `--cg-ink-2`, a mono contribution line, and the case-study button in gold. Right column: two 170px phone frames, offset `+10px` / `-10px`, showing the Concierge welcome and trip-map captures. Reuses the existing `.device--phone` primitive.
2. **Three-up grid** — `repeat(auto-fit,minmax(300px,1fr))`:
   - **Ledger** — emerald (`--lg-emerald`), brass H2 (`--lg-brass-br`), footed by three palette swatches (emerald outline / brass / parchment).
   - **Photography** — white surface, ink H2, footed by three square photographs.
   - **Ledger iOS** — `--lg-panel`, marked "In development", carrying the `ios-companion.png` placeholder. This placeholder is **intentional and permanent until the iOS app ships**; the card's subject is that the work is unfinished.

## 6. Work index (`/work`)

Headline "Sixteen examples, and what I did on each", count derived from `work.ts`.

### 6.1 Controls

- **Filter buttons:** All, Concierge, Ledger, Photography, Design system, Accessibility, Systems. A filter matches when `entry.project === filter || entry.discipline === filter`. They sit on a rule below the headline, with a mono count label (`countLabel`) pushed to the far right showing how many entries the current filter yields.
  *Note:* the disciplines `Visual` and `Interaction` exist in the data but are deliberately **not** offered as filters. The three that are offered are the ones that say something about range. This is the prototype's curation, kept on purpose.
- **Layout toggle:** `A — Grid` / `B — Index`, top-right, level with the H1. Grid is cards (`repeat(auto-fill,minmax(300px,1fr))`); Index is a ruled table with a `No. / Example & contribution` header.
- **Hover preview:** a panel showing the hovered entry's media and title.

### 6.2 Implementation

One small vanilla-JS island — `state = { layout, filter, hover }` over a static array. No framework; the whole behaviour is three pieces of state and a filter call.

**Responsive:** the preview panel is desktop-only. Below 880px the grid stands alone, the layout toggle hides (the ruled index table does not survive a narrow column), and the filter buttons wrap and remain.

### 6.3 Data model

```ts
type WorkEntry = {
  n: number            // stable id — hover/filter key, never renumbered
  project: 'Concierge' | 'Ledger' | 'Photography'
  tone: string         // #6b1f2e | #735619 | #4a4540
  discipline: 'Visual' | 'Interaction' | 'Systems' | 'Design system' | 'Accessibility'
  title: string
  did: string          // what Jon did, first person, one sentence
  tags: string[]
  media: { kind: 'capture'; src: string }
        | { kind: 'live'; component: string }
        | { kind: 'diagram'; component: string }
        | { kind: 'pending'; file: string; note: string }
}
```

Array order is display order (Concierge 8, Ledger 5, Photography 3). The **displayed number is derived from array position**, zero-padded; `n` is the stable id used for hover state and filtering. These are separate on purpose — filtering must not renumber an entry out from under the hover state.

### 6.4 The sixteen entries and their media

| # | Project | Discipline | Title | Media |
|---|---|---|---|---|
| 01 | Concierge | Visual | First-run screen | capture — `welcome-mobile.webp` / `.mp4` |
| 02 | Concierge | Visual | Street map drawn, not embedded | capture — `map-chicago-mobile.webp` |
| 03 | Concierge | Interaction | Boards as photo collages | capture — `boards-index-mobile.webp` |
| 04 | Concierge | Systems | Vibe tags with their evidence | **live** — `VibeEvidence` |
| 05 | Concierge | Systems | Curation that drops the traps | **live** — `CurationDiff` |
| 06 | Concierge | Interaction | Itinerary pacing | **live** — `TripPacing` |
| 07 | Concierge | Systems | Composer v2: decision and labour split | diagram — `ComposerSpine` |
| 08 | Concierge | Systems | Anchors spread across days | diagram — `AnchorDistribution` |
| 09 | Ledger | Design system | The Town Hall palette | diagram — `TokensDiagram` |
| 10 | Ledger | Accessibility | A brass tone that failed contrast | diagram — `ContrastAudit` |
| 11 | Ledger | Design system | Colour rules for neutrality | diagram — `NeutralityRules` |
| 12 | Ledger | Visual | The four-axis compass | **live** — compass, from `LedgerQuiz` |
| 13 | Ledger | Interaction | Quiz results reveal | **live** — quiz deck, from `LedgerQuiz` |
| 14 | Photography | Systems | Print sizes from each photograph | capture — `gold-rust.jpg` |
| 15 | Photography | Systems | Checkout on serverless functions | capture — `urban-sisyphus.jpg` |
| 16 | Photography | Systems | Installable and offline | capture — `never-sleeps.jpg` |

Totals: 6 captures, 5 live recreations, 5 diagrams, **0 pending**. *(Amended 2026-08-20: entries 04, 05 and 06 all moved from pending to live — see §6.4.1 and §6.4.2.)* Per-project counts feeding the home cards: Concierge 8, Ledger 5, Photography 3.

**Entries 04 and 05 resolution (amended 2026-08-20).** Both specced as captures; both now live recreations, for the same reasons as §6.4.1 and §7.2. With these two the work index carries no placeholders at all — every one of the sixteen resolves to real media.

`VibeEvidence` (entry 04) is built from `server/aiVibeTagger.js`. Its subject is the parser rule that makes a tag checkable: whatever confidence Claude Haiku returns is clamped to `LLM_CONFIDENCE_CAP = 0.85`, so the model is never allowed to report certainty however sure it claims to be. The fourteen canonical tags and the three field descriptions are verbatim from that file; selecting a chip past the ceiling shows the claim being brought down to it.

`CurationDiff` (entry 05) is built from `server/curation/honestCurate.js`. It toggles a ranked list between the popularity order it arrives in and the order the pass produces, showing the two rules the entry claims: traps are **demoted, not deleted** (`if (!!a._trap !== !!b._trap) return a._trap ? 1 : -1`), and the pass over-fetches by a BENCH before slicing to `targetCount`, so demoting one costs the list nothing and the count holds.

**Neither names a venue, and this is deliberate.** A confidence score, a taste score and a trap flag are all model judgements about a real business. Attaching invented ones to a named Chicago restaurant on a public portfolio would publish a verdict that business never earned — a reputational claim with nothing behind it. Entry 04's subject is therefore the contract rather than a sample of its output, and entry 05's rows are category descriptors. In both, the mechanism is real and the verdicts are not claimed.

**Entry 06 resolution (amended 2026-08-20).** Specced as a capture of `/trips/158`'s itinerary; now the live `TripPacing` recreation. Two reasons, the same pair that moved the case-study figures in §7.2. The capture is not available — no venue on the trip carries a photograph, so the real screen renders its no-photo fallback and a screenshot is a column of grey tiles. And it is the wrong medium: pacing is a control, and a still of a control shows nothing.

The recreation is built from `PacingDial.jsx` and the endpoint behind it, `POST /api/trips/:id/days/:dayId/repace`. Every string is real — day 4's venues and times in order, and the pacing rule under each level verbatim from that endpoint's own system prompt. The levels select honest subsets of the real day: calm keeps the anchor alone, balanced adds two orbits, full adds three, which is the server's rule applied to real stops.

The anchor never drops, because the endpoint's hard rule is that it cannot. That constraint is the design decision the entry is about, so the recreation shows the rule beside its effect rather than only the effect.

**Entry 12 resolution.** Both the live compass recreation and `LedgerFloor`'s genuine `ledger-capture.mp4` want this slot. **The live recreation wins** — it is interactive, it is the thing being described, and it degrades to a static settled state under reduced motion. `LedgerFloor.astro` is retired from the page; `ledger-capture.mp4` stays committed in the repo for a future Ledger case study. `SHOTS.md` already holds the Floor capture at "do not capture until it's settled", so nothing is lost by not featuring it now.

### 6.5 Media resolution order

`capture → live → diagram → pending`. A `pending` entry renders the existing hatched `.shot-placeholder` treatment naming the missing file — honest, styled, and already built.

## 7. Case study (`/work/trip-composer`)

Dark masthead (`#0f0f0f`), gold H1 at `clamp(36px,5.6vw,80px)` / `max-width:20ch`. Beneath it a four-cell meta row: **Role** Design, architecture, build · **Surface** Composer, web and iOS · **Status** Ceremony live — v2 behind a gate · **Link** conciergeapp.vip.

Then alternating light / dark bands:

1. **Before** — a status string and a list that grew. Three figures (§7.2).
2. **The voice** — rules, so it stays a person. Renders as a `RuleTable`: never-used words / kept words / per-day constraint / fallback.
3. **The real problem** — the trips were correct, and they were not good. Includes the numbered 01/02/03 split of decision, labour, narrative.
4. **What I kept, what I left** — two-column kept / left-behind lists.
5. **Proving it** — includes the `ScoreTable`: Chicago 1.17 → 4.00, New York 1.00 → 3.00, over two hundred seeded runs.
6. **What I'm watching** — three risks as a `WatchList`.
7. **Where it stands** — closing, with the conciergeapp.vip link and "Back to the work index".

### 7.1 Components

`CaseMasthead`, `CaseMeta`, `CaseSection` (takes a `tone` of light/dark), `Figure` (media + label + caption), `RuleTable`, `ScoreTable`, `WatchList`. All are driven from `src/data/cases.ts` so a second case study needs no new components.

### 7.2 Case-study figures — live recreations

**Amended 2026-08-20. This section previously called for captures; it now calls for recreations.** The original reasoning was that the ceremony is a shipping feature on web and iOS, so a photograph of the real thing is the honest evidence — unlike entries 12 and 13, where the recreation *is* the artefact.

Two things overturned it:

1. **The captures were not available.** The ceremony's day spread is built on `RotatingHero`, which renders the day's venue photographs. No venue on the live Chicago trip (`/trips/158`) carries a photo, so the app renders its no-photo fallback and a capture would be empty frames. The same data feeds the itinerary screen, which is why entry 06's capture is blocked for the same reason.
2. **Interactivity is the better evidence.** On a site whose claim is that its author ships working software, a beat that draws itself in argues that case more directly than a still of one that did.

The three figures are therefore `ComposerCover`, `ComposerDaySpread` and `ComposerClosing` in `src/components/live/`, recreated from the Concierge repo's own `CeremonyCover.jsx`, `CeremonyDaySpread.jsx`, `RotatingHero.jsx`, `CeremonyClosing.jsx` and `CeremonyRoute.jsx`, driven by `src/data/ceremony.ts` — the live Chicago trip's real labels, notes, venues and times.

`src/data/ceremony.ts` also ports the product's Web Mercator projection (`geoProject.js`) and its orthogonal path builder (`orthogonalRoute.js`), so the closing route's geometry is the product's own arithmetic rather than a drawing of it.

**What is substituted, and why.** Three things could not be recreated from real material, and each is documented at its call site:

| Substitution | Reason |
|---|---|
| The cover's city plate is a drawn Chicago grid | The real plate comes from the product's `/api/cities/cover` endpoint. A portfolio must not depend on a live API at build time. |
| The day-spread hero rotates typographic plates, not photographs | No venue on the trip has a photo (see above). Three venue photographs would make it the real thing. |
| No drop-cap lede on the day spread | The lede is `day.narrative`, empty on all four days — the real spread would not render it either. |

Stop coordinates are published landmark positions, not the app's stored `lat`/`lng`, which is not readable from outside the app. The route's *shape* — Mercator-projected stops joined by horizontal-then-vertical hops — is the mechanism being shown, and it survives that drift.

**Deliberate departures from the product's own values**, both because a figure is roughly a quarter of a phone's width: the route strokes at 9 rather than 2.5 (2.5 renders sub-pixel at figure scale), and frames at `zoom: 1.06` rather than `1.3` (at 1.3 the northern Lincoln Park leg leaves the panel entirely).

## 8. Component inventory

**Deleted (4):** `ProofStrip.astro`, `WorkIntro.astro`, `About.astro`, `Contact.astro`.

**Rewritten (4):** `Hero.astro` (new two-column hero), `Nav.astro` (light, real links, `aria-current`), `Footer.astro` (thin mono bar: mark, three product links, spacer, email), `Base.astro` (light body, Spectral dropped from the font request).

**Harvested — source of new entry media, then retired as page sections:**

| Component | Becomes |
|---|---|
| `ConciergeSpread.astro` (171) | home flagship card; its welcome animation → entry 01 |
| `ConciergeMap.astro` (41) | entry 02 media |
| `ConciergeBoards.astro` (40) | entry 03 media |
| `LedgerSpread.astro` (271) | home Ledger card swatches; palette → `TokensDiagram` (entry 09) |
| `LedgerQuiz.astro` (481) | splits into entry 12 (compass) and entry 13 (quiz deck) |
| `LedgerFloor.astro` (46) | retired; asset kept (§6.4) |
| `PhotographyShowcase.astro` (56) | home Photography card; photographs → entries 14–16 |

**New — diagrams (5):** `TokensDiagram`, `ContrastAudit`, `NeutralityRules`, `ComposerSpine`, `AnchorDistribution`. CSS/SVG, no captures needed. `AnchorDistribution` uses the real numbers from §7's score table.

**New — page and case components:** `ProjectCard`, `FlagshipCard`, `WorkIndex` (island), plus the seven case-study components in §7.1.

## 9. Shot queue

**Amended 2026-08-20: this queue is empty.** All six shots are struck — the three `composer-*` case-study figures (§7.2), `trip-itinerary.png` (§6.4.1), and `vibe-tagger.png` and `curation-diff.png` (§6.4.2) are live recreations now.

The site no longer waits on a capture. `ios-companion.png` remains, and stays a placeholder by design until the Ledger iOS app exists — the card's subject is that the work is unfinished.

## 10. Accessibility

- Contrast correction per §4.4 is mandatory.
- All shell ink values in §4.1 clear AA on `--bg` at their intended sizes.
- The existing global `prefers-reduced-motion` block is retained. Entries 12 and 13 must render a meaningful static state, not a frozen first frame — the compass settles to its plotted position, the quiz deck to a single readable card.
- Filter buttons and the layout toggle are real `<button>`s with `aria-pressed`. The layout toggle is a labelled group. The count label is `aria-live="polite"` so a filter change is announced.
- Hover preview is progressive enhancement: it is keyboard-reachable via focus on the entry, and its content is never the only place information appears.
- The skip link is retained and restyled for the light shell.

## 11. Non-goals

- No second case study. `/work/[slug]` is built to take more; only `trip-composer` is authored.
- No CMS, no content collections. Two typed data files are correct at this size.
- No dark-mode toggle. The prototype commits to light with dark bands; that is the design.
- No changes to the three real products, their repos, or their assets beyond capturing screenshots.
- No new animation work. Existing recreations are relocated, not extended.

## 12. Build order

1. Tokens — invert `global.css`, retire dark-shell tokens, set 3px radii.
2. Shell — `Base`, `Nav`, `Footer`.
3. Home — hero, flagship card, three-up grid.
4. `work.ts` + `/work` — data, grid, index table, filters, preview island.
5. The five diagrams.
6. Case study — `cases.ts`, components, `/work/trip-composer`.
7. Delete the four dead components; verify no dangling imports or unused tokens.

Each step leaves the site buildable.
