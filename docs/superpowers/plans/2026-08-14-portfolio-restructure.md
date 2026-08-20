# Portfolio Restructure Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild the portfolio from one dark single-page scroll into a light parchment shell across three real Astro routes — Home, a filterable sixteen-entry work index, and a case study — relocating the existing animated recreations into the index as entry media.

**Architecture:** Astro 5, static-first, hand-written CSS, no framework. `src/styles/global.css` inverts from a dark shell to a light one and demotes its full-width `.section--*` modifiers to card-level `.tone--*` classes. Two typed data files (`src/data/work.ts`, `src/data/cases.ts`) are the single source of truth for entry content and every derived count. One small vanilla-JS island drives the work index (layout / filter / hover); everything else is static markup.

**Tech Stack:** Astro 5, hand-written CSS custom properties, vanilla TypeScript in `<script>` islands, Google Fonts (Hanken Grotesk, JetBrains Mono).

**Source spec:** [docs/superpowers/specs/2026-08-13-portfolio-restructure-design.md](docs/superpowers/specs/2026-08-13-portfolio-restructure-design.md). Section references below (§4.1, §6.4, …) point at that document.

---

## Global Constraints

Every task's requirements implicitly include this section.

- **No test suite, no CI in this repo.** There is no test runner and none is being added. "Verified" means: `npm run build` exits 0, the page loads in a browser, and it was looked at. Never claim a check that did not run. Each task below ends with an explicit verification block — run it, paste real output.
- **Content defaults to visible.** JS may only hide content *after* confirming it is running. Never ship anything stranded at `opacity: 0` or `display: none` that JS is supposed to reveal — unless the same information is already present elsewhere on the page without JS.
- **`prefers-reduced-motion` gets a full path**, not a partial one. Every animated component in this plan must render a *meaningful static state*, not a frozen first frame. **This includes media that plays by itself.** A `<video autoplay loop>` is motion the global reduce block cannot touch — CSS cannot pause a video element. Any looping capture in this plan must therefore ship *without* the `autoplay` attribute and be started by the shared script in `Base.astro` (below), which respects the preference. Its `poster` is the static state.

### The autoplay contract

`Base.astro` carries one small script governing every self-playing video on the site. Videos opt in with `data-autoplay` instead of the `autoplay` attribute:

```astro
<script>
  // Looping captures are motion, and CSS cannot pause a video. Videos ship
  // without `autoplay` and are started here only when motion is welcome, so
  // reduced-motion and no-JS both settle on the poster frame.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]').forEach((v) => {
      v.loop = true;
      v.play().catch(() => {});   // autoplay refusal is not an error worth surfacing
    });
  }
</script>
```

Every `<video>` in this plan is written `muted playsinline data-autoplay` with a `poster`, and never `autoplay` or `loop`. The `.catch()` matters: browsers reject `play()` under their own policies, and an unhandled rejection would be noise in a console this plan requires to be clean.
- **Never ship the prototype runtime.** `.dc.html` files and `support.js` / dc-runtime are visual reference only.
- **Hand-written CSS only.** No Tailwind, no UI library, no component framework.
- **Radii:** `--r-card`, `--r-step`, `--r-chip` are all **3px**. `--r-pill` is retired. `--r-track: 10px` exists only for the layout-toggle outer track. The near-square corner is deliberate.
- **Headings are `--font-sans` (Hanken Grotesk) at 800, never a serif.** Tracking scales with size: `-0.038em` hero, `-0.025em` section H2, `-0.015em` card H3.
- **Device frames and product recreations keep the source product's radii** (`.device--phone` 40px, `.device--browser` 12px, `.deck-card` 12px, `.quizcard` 12px). Only portfolio chrome goes to 3px. A recreation that adopts the portfolio's corners stops being a recreation.
- **Git workflow:** `main` is the only long-lived branch. Work on `feat/portfolio-restructure`, PR back to `main`. Never `--no-verify`, never `--force`.
- **Commit after every task.** Commit messages: imperative, no type prefix required (the repo's history mixes both), end with the `Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>` trailer.

### Verified contrast values

Computed with the WCAG 2.x relative-luminance formula. Use these numbers; do not re-derive them, and do not use the spec's §4.4 approximations (4.3 / 6.3), which are slightly off — the conclusions they support are unchanged.

| Foreground | Ground | Ratio | Verdict |
|---|---|---|---|
| `#b4552f` (prototype link) | `#f7f4ee` | **4.47:1** | fails AA for small text (needs 4.5) |
| `#8e3f21` (`--link`) | `#f7f4ee` | **6.63:1** | passes |
| `#732f16` (`--link-hover`) | `#f7f4ee` | **8.91:1** | passes |
| `#1a1714` (`--ink`) | `#f7f4ee` | **16.26:1** | passes |
| `#57504a` (`--ink-2`) | `#f7f4ee` | **7.22:1** | passes |
| `#6f665d` (`--ink-3`) | `#f7f4ee` | **5.12:1** | passes |
| `#c79a3f` (brass) | `#efe5cf` (parchment) | **2.07:1** | **fails** — this is the tone Ledger cut |
| `#735619` (brass-dark) | `#efe5cf` | **5.46:1** | passes |
| `#c79a3f` (brass) | `#02221e` (emerald) | **6.50:1** | passes — the same brass, fine on dark |
| `rgba(239,229,207,.5)` | `#02221e` | **4.28:1** | **fails** — why `.tone--ledger`'s `--ink-3` is `.62` |
| `rgba(239,229,207,.62)` | `#02221e` | **5.87:1** | passes |
| `#706860` (`--cg-ink-3`) | `#0f0f0f` / `#1a1a1a` | **3.50:1** / **3.18:1** | **fails** — why `--cg-ink-3-aa` exists |
| `#8d857a` (`--cg-ink-3-aa`) | `#0f0f0f` / `#1a1a1a` | **5.27:1** / **4.78:1** | passes |

Every one of these is 9–12px mono label text, so the 4.5:1 small-text threshold applies — the 3:1 large-text allowance never does. The dim tier is where this site is most likely to fail its own argument, because "dim" is the whole intent of the role.

### The standing verification recipe

Referenced by every task as "run the standing check".

```bash
npm run build
```

Expected: exits 0, no `Could not resolve` / `Cannot find module` errors. Then:

```bash
npm run dev
```

Open the routes named in the task, look at them, and check the browser console is clean.

---

## Spec gaps resolved before writing this plan

These are decisions this plan makes that the spec did not. Each is called out again at the task that implements it.

1. **Build order contradiction.** Spec §12 puts Home (step 3) before `work.ts` (step 4), but §3 requires the home cards' count lines to be computed from `work.ts`. **Resolved:** data comes first. Order here is tokens → shell → data → home → index → diagrams → live → case study → cleanup.
2. **Tasks 1–3 leave the page mid-inversion.** Every task leaves the site *buildable*, but the first task that leaves it *coherent to look at* is Task 4. Between Task 1 and Task 4 the old chapter components lose their dark grounds and render dark-on-parchment. This is expected; do not "fix" it.
3. **Splitting `LedgerQuiz` breaks a real coupling.** The compass currently only morphs when the deck dispatches a `quizadvance` event on the shared `.quizcard-wrap` (LedgerQuiz.astro:203, :232). Split into two independent entries, the compass has no driver. **Resolved:** `LedgerCompass` gets its own IntersectionObserver + interval on the same 3400ms beat. Detailed in Task 7.
4. **`--font-display` survives in four places** the spec's §4.3 note anticipates: `global.css:88`, `LedgerQuiz.astro:365,372`, `LedgerSpread.astro:163,238`. LedgerSpread is retired; LedgerQuiz's two uses are Ledger's own brand serif. **Resolved:** add `--lg-serif` to the Ledger palette namespace (consistent with CLAUDE.md's "each project has its own palette namespace") and point the compass at it. Spectral leaves the font request in Task 2; the `--font-display` token is deleted in Task 9 once nothing references it.
5. **`LedgerSpread`'s welcome-overlay animation has no home.** It is a genuine recreation of Ledger's real login animation, and none of the sixteen entries covers it. The spec retires `LedgerSpread` to swatches only. **Resolved:** it goes. This is a real loss and should be a conscious one — flag it to Jon at review; if he wants it kept, it needs a seventeenth entry and the spec's counts change.
6. **`WorkEntry.media` has no alt text** in the spec's §6.3 model. Accessibility is the site's own argument. **Resolved:** `capture` media carries a required `alt`, plus optional `video` and `frame`.
7. **The nav mark is gold** (`cloudmark-gold.webp`). On parchment it is weak. **Resolved:** the light shell uses `cloudmark-black.png`, which already exists.
8. **The prototype bundle `Jon Hoffman - Portfolio.html` is not in the repo** and is not in `~/Downloads`. It is the named source for the work-index caption copy and all case-study prose. **Resolved:** `did` sentences in Task 3 are written from verified repo facts so the site can ship without it. Task 8's case-study prose *cannot* be — Task 8 is blocked on either the prototype file or Jon's copy. See Task 8.
9. **The mailto address needs confirming.** `BUILD-BRIEF.md` §E says `hello@jonhoffman.co` and `astro.config.mjs` sets `site: 'https://jonhoffman.co'`, so this plan uses it. Confirm with Jon before merge — a dead mailto on a contact-only site is a hard failure.

---

## File Structure

**Created**

| Path | Responsibility |
|---|---|
| `src/data/work.ts` | The sixteen entries, the `WorkEntry` type, and every derived count/number-word helper. Single source of truth. |
| `src/data/cases.ts` | Case-study content, keyed by slug. |
| `src/components/ProjectCard.astro` | Home's tone-able project card (Ledger, Photography, Ledger iOS). |
| `src/components/FlagshipCard.astro` | Home's full-width Concierge card with two phone frames. |
| `src/components/WorkMedia.astro` | Media dispatcher: resolves `capture → live → diagram → pending` and owns the component registry. |
| `src/components/WorkIndex.astro` | The `/work` island: grid, ruled table, filters, count label, hover preview. |
| `src/components/diagrams/*.astro` | Five CSS/SVG diagrams (entries 07–11). |
| `src/components/live/LedgerCompass.astro` | Entry 12 — the four-axis compass, self-driving. |
| `src/components/live/LedgerDeck.astro` | Entry 13 — the shuffling question deck. |
| `src/components/case/*.astro` | Seven case-study components. |
| `src/pages/work/index.astro` | `/work`. |
| `src/pages/work/[slug].astro` | `/work/trip-composer`. |

**Rewritten:** `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/Nav.astro`, `src/components/Footer.astro`, `src/components/Hero.astro`, `src/pages/index.astro`.

**Deleted (Task 9):** `About.astro`, `Contact.astro`, `ProofStrip.astro`, `WorkIntro.astro`, `ConciergeSpread.astro`, `ConciergeMap.astro`, `ConciergeBoards.astro`, `LedgerSpread.astro`, `LedgerFloor.astro`, `LedgerQuiz.astro`, `PhotographyShowcase.astro`.

**Assets kept, unreferenced:** `public/assets/ledger/screens/ledger-capture.mp4` (§6.4 — held for a future Ledger case study).

---

## Task 1: Invert the design tokens

**Files:**
- Modify: `src/styles/global.css:6-65` (the `:root` block), `:74-101` (base rules), `:103-147` (section modifiers → tone classes), `:178-231` (`.sheet` reparent), `:238-275` (type roles), `:332-349` (`.shot-placeholder`)

**Interfaces:**
- Produces: shell tokens `--bg --surface --ink --ink-2 --ink-3 --hairline --rule --link --link-hover --hatch`; tone classes `.tone--paper .tone--concierge .tone--ledger`; radii `--r-card --r-step --r-chip` at 3px plus `--r-track`; `--lg-serif`. Every later task consumes these names.

**Design note — why `--ink` is both global and scoped.** In the old file `--ink` existed *only* as a section-scoped property, with `--d-ink` as the global. In the new file `--ink` is a real global token *and* each `.tone--*` class overrides it inside its own subtree. Same name, cascade does the work. This is deliberate: a card-level tone class re-tones its contents without any component needing to know which ground it is on.

- [ ] **Step 1: Replace the `:root` block**

Replace `src/styles/global.css:6-65` entirely with:

```css
:root {
  /* ---- Nav / shell layout ---- */
  --nav-h: 64px;

  /* ---- Portfolio shell — light ("parchment") · spec §4.1 ---- */
  --bg:          #f7f4ee;
  --surface:     #ffffff;
  --ink:         #1a1714;
  --ink-2:       #57504a;
  --ink-3:       #6f665d;
  --hairline:    rgba(26, 23, 20, 0.14);
  --rule:        rgba(26, 23, 20, 0.22);
  --link:        #8e3f21; /* 6.63:1 on --bg. The prototype's #b4552f is 4.47:1 */
  --link-hover:  #732f16; /* 8.91:1 */
  --hatch:       rgba(26, 23, 20, 0.06); /* pending-shot hatching; tone classes flip it */

  /* ---- Project palettes (used inside each project's cards) ---- */
  /* Concierge — luxury editorial (real tokens · packages/web/src/index.css) */
  --cg-gold:        #e0c882;
  --cg-gold-hover:  #e8d494;
  --cg-black:       #0f0f0f;
  --cg-card:        #1a1a1a;
  --cg-elevated:    #242424;
  --cg-ink:         #f5f5f5;
  --cg-ink-2:       #b8b0a0;
  --cg-ink-3:       #706860; /* the product's own dim tier — see --cg-ink-3-aa */
  /* #706860 is Concierge's real token and stays exact for palette fidelity, but
     it measures 3.50:1 on --cg-black and 3.18:1 on --cg-card. The portfolio's
     dim-label role is 11px mono, so the tone class maps --ink-3 to this instead:
     5.27:1 and 4.78:1. Both clear AA; the tier still reads dimmer than ink-2. */
  --cg-ink-3-aa:    #8d857a;
  --cg-on-accent:   #0f0f0f; /* text on gold */
  --cg-on-photo:    #f5e9c8; /* warm cream on photo scrims */
  --cg-foil:        linear-gradient(135deg, #f1d899 0%, #e0c882 60%, #c9a651 100%);
  --cg-bordeaux:    #6b1f2e; /* light-mode accent register · work-index tone */
  --cg-radius:      12px;
  --cg-hairline:    rgba(224, 200, 130, 0.14);
  /* Ledger — "Town Hall" (dark-first) */
  --lg-emerald:  #02221e;
  --lg-emerald-2:#15392f;
  --lg-panel:    #0d201c;
  --lg-brass:    #c79a3f;
  --lg-brass-br: #e2bb5f;
  --lg-brass-dk: #735619; /* the AA-safe brass · 5.46:1 on parchment */
  --lg-parch:    #efe5cf;
  --lg-ink-deep: #1d2a23;
  --lg-hairline: rgba(199, 154, 63, 0.18);
  /* Ledger's own brand serif. Not portfolio chrome — see spec §4.3. */
  --lg-serif:    Georgia, "Iowan Old Style", "Palatino Linotype", Cambria, serif;
  /* Photography — neutral */
  --ph-tone:     #4a4540;

  /* ---- Type ---- */
  /* --font-display is retired in Task 9, once nothing references it. */
  --font-display: "Spectral", Georgia, "Times New Roman", serif;
  --font-sans:    "Hanken Grotesk", system-ui, -apple-system, sans-serif;
  --font-mono:    "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  /* ---- Radii · spec §4.3. The near-square corner is the point. ---- */
  --r-card:  3px;
  --r-step:  3px;
  --r-chip:  3px;
  --r-track: 10px; /* layout-toggle outer track only */

  /* ---- Shadow ---- */
  --shadow-card: 0 30px 60px -36px rgba(0, 0, 0, 0.3);

  /* ---- Motion ---- */
  --ease-reveal: cubic-bezier(0.22, 0.61, 0.36, 1);
  --ease-zoom:   cubic-bezier(0.66, 0, 0.34, 1);
  --dur-reveal:  0.85s;
}
```

- [ ] **Step 2: Rewrite the base rules**

Replace `src/styles/global.css:74-101` (from `body {` through the closing brace of `.eyebrow`) with:

```css
body {
  margin: 0;
  overflow-x: hidden;
  font-family: var(--font-sans);
  font-size: 17px;
  line-height: 1.6;
  color: var(--ink);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

img { display: block; max-width: 100%; }

h1, h2, h3 {
  margin: 0;
  font-family: var(--font-sans);
  font-weight: 800;
  letter-spacing: -0.015em;
}

a { color: var(--link); }
a:hover { color: var(--link-hover); }

main { scroll-margin-top: var(--nav-h); }

/* ---- Shared type roles ---- */
.eyebrow {
  font-family: var(--font-mono);
  font-weight: 500;
  font-size: 12px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
```

- [ ] **Step 3: Demote the section modifiers to tone classes**

Replace `src/styles/global.css:103-147` (the comment block, `.section`, and the three `.section--*` rules) with:

```css
/* ---- Tone classes · spec §4.2 ----
   Demoted from full-width section modifiers to card-level tone classes. Each
   re-scopes --ink/--ink-2/--ink-3/--hairline/--rule/--link/--hatch inside its
   own subtree, so the same card/type-role classes read correctly on parchment,
   on a Concierge card, and on a Ledger card. Applied to a card, a band, or a
   full-width section — the mechanism is the same. */
.section {
  position: relative;
  scroll-margin-top: var(--nav-h);
}

.tone--paper {
  --panel: var(--surface);
  --panel-accent: rgba(26, 23, 20, 0.05);
  background: var(--surface);
  color: var(--ink);
}

.tone--concierge {
  --panel: var(--cg-card);
  --panel-accent: rgba(224, 200, 130, 0.10);
  --hairline: var(--cg-hairline);
  --rule: rgba(224, 200, 130, 0.22);
  --ink: var(--cg-ink);
  --ink-2: var(--cg-ink-2);
  --ink-3: var(--cg-ink-3-aa);
  --accent: var(--cg-gold);
  --link: var(--cg-gold);
  --link-hover: var(--cg-gold-hover);
  --hatch: rgba(255, 255, 255, 0.05);
  background: var(--cg-black);
  color: var(--ink);
}

.tone--ledger {
  --panel: var(--lg-panel);
  --panel-accent: rgba(199, 154, 63, 0.10);
  --hairline: var(--lg-hairline);
  --rule: rgba(199, 154, 63, 0.22);
  --ink: var(--lg-parch);
  --ink-2: rgba(239, 229, 207, 0.72);
  --ink-3: rgba(239, 229, 207, 0.62); /* 5.87:1 on emerald. 0.5 measured 4.28:1 */
  --accent: var(--lg-brass-br);
  --link: var(--lg-brass-br);
  --link-hover: var(--lg-parch);
  --hatch: rgba(255, 255, 255, 0.05);
  background: var(--lg-emerald);
  color: var(--ink);
}
```

- [ ] **Step 4: Reparent the Ledger parchment sheet**

In `src/styles/global.css:178-231`, replace every occurrence of the selector prefix `.section--ledger .sheet` with `.tone--ledger .sheet`. Thirteen selectors, values unchanged. Update the comment's last sentence from "Prefixed with `.section--ledger`" to "Prefixed with `.tone--ledger`", and change the hard-coded `#735619` on line 204 and line 230 to `var(--lg-brass-dk)`.

The `font-family` on `.tone--ledger .sheet .headline` stays the hard-coded Georgia stack — swap it to `var(--lg-serif)` so the stack lives in one place:

```css
.tone--ledger .sheet .headline {
  color: #281604;
  font-family: var(--lg-serif);
  font-weight: 600;
  letter-spacing: -0.015em;
}
```

- [ ] **Step 5: Retone the type roles and the pending-shot placeholder**

Delete `.eyebrow--gold` (line 238 — its only consumer, `Hero.astro:8`, is rewritten in Task 4). Then replace the `.kicker`, `.headline`, `.body`, `.chip`, and `.shot-placeholder` rules with:

```css
/* project kicker (01 / Concierge & Co) */
.kicker {
  font-family: var(--font-mono);
  font-size: 12px;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--ink-3);
}

.headline {
  font-family: var(--font-sans);
  font-weight: 800;
  font-size: clamp(30px, 3.6vw, 52px);
  line-height: 1.05;
  letter-spacing: -0.025em;
  color: var(--ink);
}
.body { max-width: 40ch; color: var(--ink-2); }

.chips { list-style: none; margin: 0.25rem 0 0; padding: 0; display: flex; flex-wrap: wrap; gap: 8px; }
.chip {
  font-family: var(--font-mono);
  font-size: 11px;
  padding: 4px 9px;
  border: 1px solid var(--hairline);
  border-radius: var(--r-chip);
  color: var(--ink-2);
}
```

```css
.shot-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  text-align: center;
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1.6;
  color: var(--ink-3);
  background-image: repeating-linear-gradient(
    45deg,
    var(--hatch) 0 8px,
    transparent 8px 16px
  );
}
```

- [ ] **Step 6: Verify no dark-shell token survives in the stylesheet**

Run:

```bash
grep -n -- "--d-bg\|--d-panel\|--d-ink\|--d-soft\|--d-dim\|--d-hairline\|--d-accent\|--d-live\|--r-pill\|section--dark\|section--concierge\|section--ledger" src/styles/global.css
```

Expected: **no output** (exit 1). Every hit is a token that Task 9's cleanup would otherwise trip over. Components still referencing `--d-*` are expected at this point and are handled in Tasks 2, 4, and 9.

- [ ] **Step 7: Run the standing check**

```bash
npm run build
```

Expected: exits 0. Open `/` in the dev server. Expected *correct*: the page ground is parchment `#f7f4ee`, headings render in Hanken Grotesk 800 rather than Spectral 300. Expected *wrong, and fine*: the old chapter sections have lost their dark grounds and render light-on-parchment. That is the mid-inversion state described in gap 2; Task 4 removes those sections from the page.

- [ ] **Step 8: Commit**

```bash
git add src/styles/global.css && git commit -m "Invert the shell tokens to parchment and demote sections to tones"
```

---

## Task 2: Rebuild the shell — Base, Nav, Footer

**Files:**
- Modify: `src/layouts/Base.astro` (font request, skip-link styles)
- Rewrite: `src/components/Nav.astro`, `src/components/Footer.astro`

**Interfaces:**
- Consumes: shell tokens and `--r-card`/`--r-chip` from Task 1.
- Produces: `<Base title description>` unchanged in signature; a `Nav` that marks the current route with `aria-current="page"`; a `Footer` carrying the mailto.

- [ ] **Step 1: Drop Spectral from the font request and relight the skip link**

In `src/layouts/Base.astro`, replace the stylesheet `href` on line 29 with:

```
https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap
```

Then replace the `<style>` block at lines 44-64 with:

```css
  .skip-link {
    position: absolute;
    top: -3rem;
    left: 1rem;
    z-index: 1000;
    padding: 0.6rem 1.1rem;
    background: var(--surface);
    color: var(--ink);
    border: 1px solid var(--rule);
    border-radius: var(--r-chip);
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.04em;
    text-decoration: none;
    transition: top 0.2s var(--ease-reveal);
  }
  .skip-link:focus {
    top: 1rem;
  }
```

Spectral is now unreferenced in the font request but `--font-display` still resolves (it falls back to Georgia). `LedgerQuiz` and `LedgerSpread` will render Georgia until they are retired. That is harmless and expected.

- [ ] **Step 2: Rewrite Nav with real routes**

Replace `src/components/Nav.astro` entirely:

```astro
---
// Nav — light shell, real routes. aria-current replaces the prototype's
// active-tab background state (spec §3). No hamburger; links collapse under
// 880px, where the brand and the mailto still reach everything.
const links = [
  { href: '/', label: 'Home' },
  { href: '/work', label: 'Work' },
  { href: '/work/trip-composer', label: 'Case study' },
];
const path = Astro.url.pathname.replace(/\/+$/, '') || '/';
const isCurrent = (href: string) => (href === '/' ? path === '/' : path === href);
---

<header class="nav">
  <div class="nav__inner">
    <a class="nav__brand" href="/" aria-label="Jon Hoffman — home">
      <img class="nav__mark" src="/assets/photography/cloudmark-black.png" alt="" width="28" height="28" />
      <span class="nav__word">Jon Hoffman</span>
    </a>

    <nav class="nav__links" aria-label="Primary">
      {links.map((l) => (
        <a class="nav__link" href={l.href} aria-current={isCurrent(l.href) ? 'page' : undefined}>{l.label}</a>
      ))}
    </nav>

    <a class="nav__cta" href="mailto:hello@jonhoffman.co">hello@jonhoffman.co</a>
  </div>
</header>

<style>
  .nav {
    position: sticky;
    top: 0;
    z-index: 100;
    height: var(--nav-h);
    background: rgba(247, 244, 238, 0.82);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    border-bottom: 1px solid var(--hairline);
  }

  .nav__inner {
    max-width: 78rem;
    height: 100%;
    margin: 0 auto;
    padding: 0 clamp(1.25rem, 4vw, 2.5rem);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1.5rem;
  }

  .nav__brand {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    text-decoration: none;
    color: var(--ink);
    flex-shrink: 0;
  }
  .nav__mark { width: 28px; height: 28px; display: block; }
  .nav__word {
    font-weight: 700;
    font-size: 15px;
    letter-spacing: -0.01em;
  }

  .nav__links {
    display: flex;
    align-items: center;
    gap: clamp(1.25rem, 2.5vw, 2.25rem);
    margin: 0 auto;
  }
  .nav__link {
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    text-decoration: none;
    color: var(--ink-3);
    padding: 0.4rem 0.1rem;
    border-bottom: 1px solid transparent;
    transition: color 0.2s var(--ease-reveal);
  }
  .nav__link:hover { color: var(--ink); }
  .nav__link[aria-current='page'] {
    color: var(--ink);
    border-bottom-color: var(--ink);
  }

  .nav__cta {
    flex-shrink: 0;
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.02em;
    text-decoration: none;
    color: var(--link);
    border: 1px solid var(--rule);
    border-radius: var(--r-chip);
    padding: 0.5rem 0.9rem;
    transition: color 0.2s var(--ease-reveal), border-color 0.2s var(--ease-reveal);
  }
  .nav__cta:hover {
    color: var(--link-hover);
    border-color: var(--link-hover);
  }

  .nav__link:focus-visible,
  .nav__cta:focus-visible,
  .nav__brand:focus-visible {
    outline: 2px solid var(--link);
    outline-offset: 3px;
    border-radius: 3px;
  }

  @media (max-width: 880px) {
    .nav__links { display: none; }
    .nav__cta { font-size: 11px; padding: 0.45rem 0.7rem; }
  }

  @media (prefers-reduced-motion: reduce) {
    .nav__link, .nav__cta { transition: none; }
  }
</style>
```

- [ ] **Step 3: Rewrite Footer as a thin mono bar**

Replace `src/components/Footer.astro` entirely:

```astro
---
// Footer — thin mono bar (spec §8): mark, three product links, spacer, email.
const links = [
  { label: 'conciergeapp.vip', href: 'https://conciergeapp.vip' },
  { label: 'ledger.vote', href: 'https://ledger.vote' },
  { label: 'jonhoffmanphotography.com', href: 'https://jonhoffmanphotography.com' },
];
---

<footer class="footer">
  <div class="footer__inner">
    <img class="footer__mark" src="/assets/photography/cloudmark-black.png" alt="" width="20" height="20" />

    <ul class="footer__links">
      {links.map((l) => (
        <li>
          <a class="footer__link" href={l.href} target="_blank" rel="noopener">{l.label}</a>
        </li>
      ))}
    </ul>

    <a class="footer__email" href="mailto:hello@jonhoffman.co">hello@jonhoffman.co</a>
  </div>
</footer>

<style>
  .footer {
    border-top: 1px solid var(--hairline);
    background: var(--bg);
  }

  .footer__inner {
    max-width: 78rem;
    margin: 0 auto;
    padding: 1.25rem clamp(1.5rem, 5vw, 4rem);
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.9rem 1.6rem;
  }

  .footer__mark { width: 20px; height: 20px; opacity: 0.8; }

  .footer__links {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem 1.6rem;
  }

  .footer__link,
  .footer__email {
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.02em;
    text-decoration: none;
    color: var(--ink-3);
    transition: color 0.2s var(--ease-reveal);
  }
  .footer__link:hover,
  .footer__email:hover { color: var(--link-hover); }

  .footer__email {
    margin-left: auto;
    color: var(--link);
  }

  .footer__link:focus-visible,
  .footer__email:focus-visible {
    outline: 2px solid var(--link);
    outline-offset: 3px;
    border-radius: 3px;
  }

  @media (max-width: 880px) {
    .footer__email { margin-left: 0; }
  }

  @media (prefers-reduced-motion: reduce) {
    .footer__link, .footer__email { transition: none; }
  }
</style>
```

- [ ] **Step 4: Verify the shell carries no dark-shell tokens**

```bash
grep -rn -- "--d-bg\|--d-panel\|--d-ink\|--d-soft\|--d-dim\|--d-hairline\|--d-accent\|--r-pill" src/layouts/Base.astro src/components/Nav.astro src/components/Footer.astro
```

Expected: **no output**.

- [ ] **Step 5: Run the standing check**

```bash
npm run build
```

Expected: exits 0. Open `/` — the nav and footer read light; `Home` carries an underline and `aria-current="page"`; the mailto renders in `--link` rust. Tab from the top of the page: the skip link appears against a white chip. The page body between them is still mid-inversion (Task 1, gap 2).

- [ ] **Step 6: Commit**

```bash
git add src/layouts/Base.astro src/components/Nav.astro src/components/Footer.astro && git commit -m "Relight the shell and give the nav real routes"
```

---

## Task 3: The work data

**Files:**
- Create: `src/data/work.ts`

**Interfaces:**
- Produces: `type WorkEntry`; `export const work: WorkEntry[]` (16 entries, array order = display order); `export function countFor(project: WorkEntry['project']): number`; `export function numberWord(n: number): string` (lowercase); `export function titleWord(n: number): string` (capitalised); `export function displayNumber(index: number): string` (zero-padded, from array position); `export const FILTERS: readonly string[]`.
- Consumed by: Task 4 (home card counts), Task 5 (`/work`), Task 5's `WorkMedia` registry lookup.

**Why data comes before the home page.** Spec §3: "Eight examples" / "Five" / "Three" are computed, never typed, so they cannot drift. The home cards cannot be built until this file exists. This reverses spec §12's step order — see gap 1.

**Provenance of the `did` sentences.** The spec names the prototype bundle as the caption source and that file is not in the repo (gap 8). The sentences below are written from facts already verified in this repo: `BUILD-BRIEF.md` §B/§C/§D, the copy in the components being harvested, `public/assets/*/screens/SHOTS.md`, and the contrast values computed in Global Constraints. Each is a claim Jon can stand behind. **If the prototype's own captions are recovered, they take precedence** — the document hierarchy in `CLAUDE.md` puts verified content above this plan.

**Deliberate extension to the spec's §6.3 model.** `capture` media carries a required `alt`, plus optional `video` (poster/loop pairs) and `frame` (`phone` | `browser` | `plain`). The spec's model has no alt text; a site arguing accessibility cannot ship sixteen undescribed images.

- [ ] **Step 1: Write `src/data/work.ts`**

```ts
// The sixteen work-index entries — single source of truth (spec §6.3, §6.4).
//
// Array order IS display order (Concierge 8, Ledger 5, Photography 3). The
// number shown on screen is derived from array position via displayNumber();
// `n` is a stable id used for hover state and filter keys and is NEVER
// renumbered. They are separate on purpose: filtering must not renumber an
// entry out from under the hover state.

export type WorkProject = 'Concierge' | 'Ledger' | 'Photography';
export type WorkDiscipline =
  | 'Visual'
  | 'Interaction'
  | 'Systems'
  | 'Design system'
  | 'Accessibility';

export type WorkMediaSpec =
  | { kind: 'capture'; src: string; alt: string; video?: string; frame?: 'phone' | 'browser' | 'plain' }
  | { kind: 'live'; component: string }
  | { kind: 'diagram'; component: string }
  | { kind: 'pending'; file: string; note: string };

export type WorkEntry = {
  n: number;
  project: WorkProject;
  tone: string;
  discipline: WorkDiscipline;
  title: string;
  did: string;
  tags: string[];
  media: WorkMediaSpec;
};

const CG = '#6b1f2e'; // --cg-bordeaux
const LG = '#735619'; // --lg-brass-dk
const PH = '#4a4540'; // --ph-tone

export const work: WorkEntry[] = [
  {
    n: 1,
    project: 'Concierge',
    tone: CG,
    discipline: 'Visual',
    title: 'First-run screen',
    did: 'I built the welcome screen around the gold tie mark over a traced street-map texture, so the first frame reads as the brand rather than as a login form.',
    tags: ['Brand', 'First run'],
    media: {
      kind: 'capture',
      src: '/assets/concierge/screens/welcome-mobile.webp',
      video: '/assets/concierge/screens/welcome-mobile.mp4',
      alt: 'Concierge & Co welcome screen — gold tie mark over a traced street-map texture',
      frame: 'phone',
    },
  },
  {
    n: 2,
    project: 'Concierge',
    tone: CG,
    discipline: 'Visual',
    title: 'Street map drawn, not embedded',
    did: "I replaced the Google Maps embed with an SVG traced from each city's streets, so the map carries the gold-on-black brand and stays sharp at any zoom.",
    tags: ['Traced SVG', 'Brand-themed', 'Lightweight'],
    media: {
      kind: 'capture',
      src: '/assets/concierge/screens/map-chicago-mobile.webp',
      alt: 'A Concierge trip with its traced SVG city map',
      frame: 'phone',
    },
  },
  {
    n: 3,
    project: 'Concierge',
    tone: CG,
    discipline: 'Interaction',
    title: 'Boards as photo collages',
    did: 'I made saved places render as collage boards with foil status cues and collaborator stacks, so several people can build one board together.',
    tags: ['Collage tiles', 'Foil cues', 'Collaborative'],
    media: {
      kind: 'capture',
      src: '/assets/concierge/screens/boards-index-mobile.webp',
      alt: "A Concierge board's Cards view — real photo-collage tiles for saved venues",
      frame: 'phone',
    },
  },
  {
    n: 4,
    project: 'Concierge',
    tone: CG,
    discipline: 'Systems',
    title: 'Vibe tags with their evidence',
    did: 'I built the Claude Haiku tagger to return a confidence score and the review text it drew from, so a vibe tag can be checked rather than trusted.',
    tags: ['Claude Haiku', 'Confidence', 'Evidence'],
    media: {
      kind: 'pending',
      file: 'vibe-tagger.png',
      note: 'tag chips + evidence popover',
    },
  },
  {
    n: 5,
    project: 'Concierge',
    tone: CG,
    discipline: 'Systems',
    title: 'Curation that drops the traps',
    did: 'I wrote the curation pass that names the local canon and culls tourist traps, with a count-parity guarantee so the list never quietly shrinks.',
    tags: ['Curation', 'Count parity'],
    media: {
      kind: 'pending',
      file: 'curation-diff.png',
      note: 'before/after ranked list',
    },
  },
  {
    n: 6,
    project: 'Concierge',
    tone: CG,
    discipline: 'Interaction',
    title: 'Itinerary pacing',
    did: 'I built Calm, Balanced, and Full as real pacing options that change how many stops land in a day.',
    tags: ['Pacing', 'Itinerary'],
    media: {
      kind: 'pending',
      file: 'trip-itinerary.png',
      note: 'Calm / Balanced / Full pacing',
    },
  },
  {
    n: 7,
    project: 'Concierge',
    tone: CG,
    discipline: 'Systems',
    title: 'Composer v2: decision and labour split',
    did: 'I split the composer into decision, labour, and narrative, so each stage could be judged on its own instead of as one opaque result.',
    tags: ['Architecture', 'Composer v2'],
    media: { kind: 'diagram', component: 'ComposerSpine' },
  },
  {
    n: 8,
    project: 'Concierge',
    tone: CG,
    discipline: 'Systems',
    title: 'Anchors spread across days',
    did: 'I changed anchor selection to spread across days and scored it over two hundred seeded runs: Chicago went 1.17 to 4.00, New York 1.00 to 3.00.',
    tags: ['Scoring', 'Seeded runs'],
    media: { kind: 'diagram', component: 'AnchorDistribution' },
  },
  {
    n: 9,
    project: 'Ledger',
    tone: LG,
    discipline: 'Design system',
    title: 'The Town Hall palette',
    did: 'I set Ledger’s palette — emerald, antique brass, parchment — and the token set the product still ships.',
    tags: ['Tokens', 'Identity'],
    media: { kind: 'diagram', component: 'TokensDiagram' },
  },
  {
    n: 10,
    project: 'Ledger',
    tone: LG,
    discipline: 'Accessibility',
    title: 'A brass tone that failed contrast',
    did: 'I cut the original brass at small sizes: on parchment it measured 2.07:1. The replacement, #735619, measures 5.46:1.',
    tags: ['WCAG AA', 'Contrast'],
    media: { kind: 'diagram', component: 'ContrastAudit' },
  },
  {
    n: 11,
    project: 'Ledger',
    tone: LG,
    discipline: 'Design system',
    title: 'Colour rules for neutrality',
    did: 'I ruled that party colours never become UI chrome and never carry meaning alone, and that the action colour is never a persuasion colour.',
    tags: ['Neutrality', 'Rules'],
    media: { kind: 'diagram', component: 'NeutralityRules' },
  },
  {
    n: 12,
    project: 'Ledger',
    tone: LG,
    discipline: 'Visual',
    title: 'The four-axis compass',
    did: 'I designed the result compass across four axes — Economic, National Identity, Authority & Freedom, Social & Cultural — where distance from centre is the strength of the lean.',
    tags: ['4-axis', 'Data visual'],
    media: { kind: 'live', component: 'LedgerCompass' },
  },
  {
    n: 13,
    project: 'Ledger',
    tone: LG,
    discipline: 'Interaction',
    title: 'Quiz results reveal',
    did: 'I designed the seven-step reveal ceremony and the shuffling question deck that leads into it: 33 questions, about six minutes.',
    tags: ['Ceremony', '33 questions'],
    media: { kind: 'live', component: 'LedgerDeck' },
  },
  {
    n: 14,
    project: 'Photography',
    tone: PH,
    discipline: 'Systems',
    title: 'Print sizes from each photograph',
    did: "I derived each photograph's recommended print sizes from its own aspect ratio, rather than offering one fixed size list for every image.",
    tags: ['Aspect ratio', 'Print'],
    media: {
      kind: 'capture',
      src: '/assets/photography/gold-rust.jpg',
      alt: 'Gold Rust — one of the photographs sold as a print',
      frame: 'plain',
    },
  },
  {
    n: 15,
    project: 'Photography',
    tone: PH,
    discipline: 'Systems',
    title: 'Checkout on serverless functions',
    did: 'I built Stripe checkout on Netlify Functions with webhooks, and order history in Supabase.',
    tags: ['Stripe', 'Netlify Functions', 'Supabase'],
    media: {
      kind: 'capture',
      src: '/assets/photography/urban-sisyphus.jpg',
      alt: 'Urban Sisyphus — one of the photographs sold as a print',
      frame: 'plain',
    },
  },
  {
    n: 16,
    project: 'Photography',
    tone: PH,
    discipline: 'Systems',
    title: 'Installable and offline',
    did: 'I shipped the store as an installable PWA that still works offline.',
    tags: ['PWA', 'Offline'],
    media: {
      kind: 'capture',
      src: '/assets/photography/never-sleeps.jpg',
      alt: 'Never Sleeps — one of the photographs sold as a print',
      frame: 'plain',
    },
  },
];

// The offered filters. `Visual` and `Interaction` exist in the data and are
// deliberately NOT offered (spec §6.1) — the three disciplines here are the
// ones that say something about range. This is curation, not an oversight.
export const FILTERS = [
  'All',
  'Concierge',
  'Ledger',
  'Photography',
  'Design system',
  'Accessibility',
  'Systems',
] as const;

export function countFor(project: WorkProject): number {
  return work.filter((e) => e.project === project).length;
}

const WORDS = [
  'zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine',
  'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen',
  'seventeen', 'eighteen', 'nineteen', 'twenty',
];

export function numberWord(n: number): string {
  return WORDS[n] ?? String(n);
}

export function titleWord(n: number): string {
  const w = numberWord(n);
  return w.charAt(0).toUpperCase() + w.slice(1);
}

/** Zero-padded display number, derived from array position — never from `n`. */
export function displayNumber(index: number): string {
  return String(index + 1).padStart(2, '0');
}
```

- [ ] **Step 2: Verify the counts the spec asserts**

`work.ts` is data with no render surface yet, and Node cannot import `.ts` directly here, so assert on the file.

Naive patterns like `grep -c "kind: 'capture'"` match the `WorkMediaSpec` type union as well as the data and come back inflated. Anchor on the data's indentation instead:

```bash
grep -c "^    n: " src/data/work.ts
grep -o "project: '[A-Za-z]*'" src/data/work.ts | sort | uniq -c
grep -oE "^ {6}kind: '[a-z]+'" src/data/work.ts | grep -o "kind: '[a-z]*'" | sort | uniq -c
```

Expected: **16** entries; **8** Concierge / **5** Ledger / **3** Photography; **6** capture / **5** diagram / **2** live / **3** pending — matching spec §6.4's totals exactly. If any number is off, the data is wrong, not the check.

Then confirm the registry keys the later tasks depend on, and the three tones:

```bash
grep -o "component: '[A-Za-z]*'" src/data/work.ts | sort
grep -oE "^const (CG|LG|PH) = '#[0-9a-f]{6}'" src/data/work.ts
```

Expected: exactly the seven names `AnchorDistribution`, `ComposerSpine`, `ContrastAudit`, `LedgerCompass`, `LedgerDeck`, `NeutralityRules`, `TokensDiagram`; and `CG #6b1f2e`, `LG #735619`, `PH #4a4540`. A typo in a component name does not error — it silently falls back to a placeholder in Task 5 — so this check is the only thing standing between a typo and a wrong page.

- [ ] **Step 3: Verify every capture path exists on disk**

```bash
for f in /assets/concierge/screens/welcome-mobile.webp /assets/concierge/screens/welcome-mobile.mp4 /assets/concierge/screens/map-chicago-mobile.webp /assets/concierge/screens/boards-index-mobile.webp /assets/photography/gold-rust.jpg /assets/photography/urban-sisyphus.jpg /assets/photography/never-sleeps.jpg; do test -f "public$f" && echo "ok   $f" || echo "MISS $f"; done
```

Expected: seven `ok` lines, no `MISS`.

- [ ] **Step 4: Typecheck the file directly**

`npm run build` is a **vacuous check here.** Nothing imports `work.ts` until Task 4, so Vite never parses it — a file with a hard syntax error still builds green. Parse it explicitly:

```bash
npx tsc --noEmit --skipLibCheck --target es2022 --module esnext --moduleResolution bundler src/data/work.ts
```

Expected: **no output** (exit 0). This is the only check in this task that can actually fail.

Watch for straight apostrophes inside single-quoted strings — `'Ledger's palette'` terminates the literal early. Entries 2, 3, and 14 use double-quoted strings for exactly this reason; entry 9 uses a curly `’`. Both are fine; a straight `'` is not.

- [ ] **Step 5: Run the standing check**

```bash
npm run build
```

Expected: exits 0. Nothing renders differently yet — this task adds data only.

- [ ] **Step 6: Commit**

```bash
git add src/data/work.ts && git commit -m "Add the sixteen work entries as the single source of truth"
```

---

## Task 4: Home

**Files:**
- Rewrite: `src/components/Hero.astro`, `src/pages/index.astro`
- Create: `src/components/FlagshipCard.astro`, `src/components/ProjectCard.astro`

**Interfaces:**
- Consumes: tone classes and shell tokens (Task 1); `countFor`, `titleWord` (Task 3).
- Produces: `<ProjectCard tone title body count? footer? note? href? cta?>` — a slot-taking card used three times on Home. `<FlagshipCard />` takes no props.

**This is the task that makes the site coherent again.** It drops every old chapter component from `index.astro`. Those files stay on disk, unreferenced, until Task 9 harvests and deletes them.

**Copy provenance.** Hero eyebrow, H1, and button label are verbatim from spec §5.1. The lede carries over from the current `Hero.astro:11`. Card headlines carry over from `ConciergeSpread.astro:19`, `LedgerSpread.astro:21`, and `PhotographyShowcase.astro:13`. The three hero product descriptions are compressions of `BUILD-BRIEF.md` §B/§C/§D. Card count lines use "in the index" per spec §3.1, not the prototype's "below".

- [ ] **Step 1: Rewrite the Hero as a two-column grid**

Replace `src/components/Hero.astro` entirely:

```astro
---
// Hero — two-column, align-items:end (spec §5.1). The right column of ruled
// product rows replaces ProofStrip.astro and WorkIntro.astro entirely.
const products = [
  {
    name: 'Concierge & Co',
    desc: 'Travel discovery that ranks for locals, not tourists.',
    href: 'https://conciergeapp.vip',
    label: 'conciergeapp.vip',
  },
  {
    name: 'Ledger',
    desc: 'A nonpartisan voter guide, every claim traced to public record.',
    href: 'https://ledger.vote',
    label: 'ledger.vote',
  },
  {
    name: 'Jon Hoffman Photography',
    desc: 'A print store on Stripe, installable offline.',
    href: 'https://jonhoffmanphotography.com',
    label: 'jonhoffmanphotography.com',
  },
];
---

<section class="hero" aria-label="Introduction">
  <div class="hero__inner">
    <div class="hero__lead">
      <p class="eyebrow hero__eyebrow">Designer, developer</p>
      <h1 class="hero__title">I design software<br />and then build it.</h1>
      <p class="hero__lede">
        Design, front end, and backend, depending on what the project needs.
      </p>
      <a class="hero__cta" href="/work">Work index</a>
    </div>

    <ul class="hero__products">
      {products.map((p) => (
        <li class="prod">
          <p class="prod__name">{p.name}</p>
          <p class="prod__desc">{p.desc}</p>
          <a class="prod__link" href={p.href} target="_blank" rel="noopener">{p.label}</a>
        </li>
      ))}
    </ul>
  </div>
</section>

<style>
  .hero__inner {
    max-width: 78rem;
    margin: 0 auto;
    padding: clamp(3rem, 7vw, 6rem) clamp(1.5rem, 5vw, 4rem) clamp(2rem, 4vw, 3rem);
    display: grid;
    grid-template-columns: minmax(0, 7fr) minmax(0, 5fr);
    gap: clamp(2rem, 5vw, 4.5rem);
    align-items: end;
  }

  .hero__lead {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 1.1rem;
  }

  .hero__eyebrow { color: var(--link); margin: 0; }

  .hero__title {
    font-size: clamp(44px, 7.4vw, 104px);
    line-height: 0.98;
    letter-spacing: -0.038em;
    color: var(--ink);
  }

  .hero__lede {
    margin: 0;
    max-width: 46ch;
    font-size: 20px;
    line-height: 1.5;
    color: var(--ink-2);
  }

  .hero__cta {
    margin-top: 0.4rem;
    display: inline-flex;
    align-items: center;
    font-family: var(--font-mono);
    font-size: 13px;
    letter-spacing: 0.04em;
    text-decoration: none;
    color: var(--bg);
    background: var(--ink);
    padding: 0.8rem 1.4rem;
    border-radius: var(--r-card);
    transition: background 0.2s var(--ease-reveal);
  }
  .hero__cta:hover { background: var(--link-hover); color: var(--bg); }
  .hero__cta:focus-visible { outline: 2px solid var(--link); outline-offset: 4px; }

  /* --- ruled product rows --- */
  .hero__products {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .prod {
    border-top: 1px solid var(--rule);
    padding: 0.85rem 0;
    display: flex;
    flex-direction: column;
    gap: 3px;
  }
  .prod:last-child { border-bottom: 1px solid var(--rule); }

  .prod__name { margin: 0; font-size: 16px; font-weight: 600; color: var(--ink); }
  .prod__desc { margin: 0; font-size: 14px; line-height: 1.45; color: var(--ink-2); }
  .prod__link {
    margin-top: 2px;
    font-family: var(--font-mono);
    font-size: 12px;
    letter-spacing: 0.02em;
    text-decoration: none;
    color: var(--link);
    align-self: flex-start;
  }
  .prod__link:hover { color: var(--link-hover); text-decoration: underline; }
  .prod__link:focus-visible { outline: 2px solid var(--link); outline-offset: 3px; border-radius: 3px; }

  @media (max-width: 880px) {
    .hero__inner { grid-template-columns: 1fr; align-items: start; }
    .hero__title { font-size: clamp(38px, 10vw, 60px); }
    .hero__lede { font-size: 17px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .hero__cta { transition: none; }
  }
</style>
```

- [ ] **Step 2: Create the reusable ProjectCard**

Create `src/components/ProjectCard.astro`:

```astro
---
// Home project card. `tone` selects the tone class from global.css; everything
// inside reads the scoped --ink/--accent/--hairline that class sets, so this
// one component serves the emerald Ledger card, the white Photography card,
// and the muted Ledger-iOS card without branching on colour.
interface Props {
  tone: 'concierge' | 'ledger' | 'paper';
  title: string;
  body: string;
  count?: string;
  note?: string;
  accentTitle?: boolean;
  /** Sits the card a step back from its neighbour — the Ledger-iOS card. */
  recessed?: boolean;
}
const { tone, title, body, count, note, accentTitle = false, recessed = false } = Astro.props;
---

<article class:list={['card', `tone--${tone}`, { 'tone--recessed': recessed }]}>
  {note && <p class="card__note">{note}</p>}
  <h3 class:list={['card__title', { 'card__title--accent': accentTitle }]}>{title}</h3>
  <p class="card__body">{body}</p>
  {count && <p class="card__count">{count}</p>}
  <div class="card__foot"><slot /></div>
</article>

<style>
  .card {
    border: 1px solid var(--hairline);
    border-radius: var(--r-card);
    padding: clamp(1.4rem, 2.6vw, 2rem);
    display: flex;
    flex-direction: column;
    gap: 0.7rem;
    min-height: 100%;
  }

  .card__note {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
  }

  .card__title {
    font-size: clamp(22px, 2.2vw, 30px);
    line-height: 1.08;
    letter-spacing: -0.015em;
    color: var(--ink);
  }
  .card__title--accent { color: var(--accent); }

  .card__body { margin: 0; font-size: 15px; line-height: 1.5; color: var(--ink-2); }

  .card__count {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }

  .card__foot { margin-top: auto; padding-top: 0.9rem; }
  .card__foot:empty { display: none; }
</style>
```

- [ ] **Step 3: Create the FlagshipCard**

Create `src/components/FlagshipCard.astro`. Two 170px phone frames offset `+10px` / `-10px` per spec §5.1, reusing the existing `.device--phone` primitive:

```astro
---
// Home flagship — full-width Concierge card. Harvested from ConciergeSpread's
// welcome capture + the map capture (spec §8).
---

<article class="flagship tone--concierge">
  <div class="flagship__text">
    <p class="kicker">Concierge &amp; Co</p>
    <h2 class="flagship__title">Built to ignore the tourist traps.</h2>
    <p class="flagship__body">
      Most discovery apps sort by star rating, so you get the same famous,
      overpriced places everyone else does. Concierge ranks for the places a
      local would send you to instead.
    </p>
    <p class="flagship__role">Design, architecture, and build · web and iOS</p>
    <a class="flagship__cta" href="/work/trip-composer">Read the composer case study</a>
  </div>

  <div class="flagship__media" aria-hidden="true">
    <div class="device device--phone flagship__phone flagship__phone--a">
      <div class="device__screen">
        <video
          src="/assets/concierge/screens/welcome-mobile.mp4"
          poster="/assets/concierge/screens/welcome-mobile.webp"
          muted playsinline data-autoplay
        ></video>
      </div>
    </div>
    <div class="device device--phone flagship__phone flagship__phone--b">
      <div class="device__screen">
        <img src="/assets/concierge/screens/map-chicago-mobile.webp" alt="" loading="lazy" />
      </div>
    </div>
  </div>
</article>

<style>
  .flagship {
    border: 1px solid var(--hairline);
    border-radius: var(--r-card);
    padding: clamp(1.6rem, 3.4vw, 3rem);
    display: grid;
    grid-template-columns: minmax(0, 6fr) minmax(0, 6fr);
    gap: clamp(1.5rem, 4vw, 3rem);
    align-items: center;
  }

  .flagship__text { display: flex; flex-direction: column; align-items: flex-start; gap: 0.85rem; }

  .flagship__title {
    font-size: clamp(28px, 3.4vw, 46px);
    line-height: 1.04;
    letter-spacing: -0.025em;
    color: var(--accent);
  }
  .flagship__body { margin: 0; max-width: 42ch; font-size: 16px; line-height: 1.55; color: var(--ink-2); }
  .flagship__role {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    color: var(--ink-3);
  }

  .flagship__cta {
    margin-top: 0.4rem;
    display: inline-flex;
    font-family: var(--font-mono);
    font-size: 13px;
    letter-spacing: 0.03em;
    text-decoration: none;
    color: var(--cg-on-accent);
    background: var(--accent);
    padding: 0.75rem 1.3rem;
    border-radius: var(--r-card);
    transition: background 0.2s var(--ease-reveal);
  }
  .flagship__cta:hover { background: var(--cg-gold-hover); color: var(--cg-on-accent); }
  .flagship__cta:focus-visible { outline: 2px solid var(--accent); outline-offset: 4px; }

  .flagship__media { display: flex; justify-content: center; gap: clamp(0.75rem, 2vw, 1.5rem); }
  .flagship__phone { width: 170px; }
  .flagship__phone--a { transform: translateY(10px); }
  .flagship__phone--b { transform: translateY(-10px); }

  @media (max-width: 880px) {
    .flagship { grid-template-columns: 1fr; }
    .flagship__phone { width: 140px; }
  }

  @media (prefers-reduced-motion: reduce) {
    .flagship__cta { transition: none; }
  }
</style>
```

- [ ] **Step 4: Rewrite the home page**

Replace `src/pages/index.astro` entirely. Note every count comes from `countFor` — nothing is typed:

```astro
---
import Base from '../layouts/Base.astro';
import Hero from '../components/Hero.astro';
import FlagshipCard from '../components/FlagshipCard.astro';
import ProjectCard from '../components/ProjectCard.astro';
import { countFor, titleWord } from '../data/work';

const swatches = [
  { name: 'Emerald', hex: '#02221e', text: '#efe5cf', outline: true },
  { name: 'Antique Brass', hex: '#c79a3f', text: '#02221e', outline: false },
  { name: 'Parchment', hex: '#efe5cf', text: '#02221e', outline: false },
];

const photos = [
  { src: '/assets/photography/gold-rust.jpg', alt: 'Gold Rust' },
  { src: '/assets/photography/urban-sisyphus.jpg', alt: 'Urban Sisyphus' },
  { src: '/assets/photography/never-sleeps.jpg', alt: 'Never Sleeps' },
];
---

<Base>
  <Hero />

  <div class="cards">
    <FlagshipCard />

    <div class="cards__grid">
      <ProjectCard
        tone="ledger"
        title="Nonpartisan, down to the colour palette."
        body="Identity and design system for a voter guide that doesn't recommend candidates. Every claim traced to a public record."
        count={`${titleWord(countFor('Ledger'))} examples in the index`}
        accentTitle
      >
        <ul class="swatches" aria-label="The Town Hall palette">
          {swatches.map((s) => (
            <li
              class:list={['swatch', { 'swatch--outline': s.outline }]}
              style={`background:${s.hex};color:${s.text}`}
            >{s.name}</li>
          ))}
        </ul>
      </ProjectCard>

      <ProjectCard
        tone="paper"
        title="A print store, built on Stripe."
        body="Stripe checkout, print licensing, and order delivery on a React and TypeScript front end. Installable as a PWA."
        count={`${titleWord(countFor('Photography'))} examples in the index`}
      >
        <ul class="photos">
          {photos.map((p) => (
            <li><img src={p.src} alt={p.alt} loading="lazy" width="120" height="120" /></li>
          ))}
        </ul>
      </ProjectCard>

      <ProjectCard
        tone="ledger"
        recessed
        note="In development"
        title="Ledger, on iOS."
        body="The companion app. Unfinished, and that is the point of showing it — this card updates when it ships."
      >
        <div class="device device--phone iosframe">
          <div class="device__screen">
            <span class="shot-placeholder">drop ios-companion.png, then npm run shots</span>
            <img src="/assets/ledger/screens/ios-companion.webp" alt="" loading="lazy" onerror="this.remove()" />
          </div>
        </div>
      </ProjectCard>
    </div>
  </div>
</Base>

<style>
  .cards {
    max-width: 78rem;
    margin: 0 auto;
    padding: 0 clamp(1.5rem, 5vw, 4rem) clamp(3rem, 7vw, 6rem);
    display: flex;
    flex-direction: column;
    gap: 18px;
  }

  .cards__grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
    gap: 18px;
  }

  .swatches { list-style: none; margin: 0; padding: 0; display: flex; }
  .swatch {
    flex: 1;
    padding: 10px 0;
    text-align: center;
    font-family: var(--font-mono);
    font-size: 10px;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .swatch--outline { box-shadow: inset 0 0 0 1px var(--lg-hairline); }

  .photos { list-style: none; margin: 0; padding: 0; display: flex; gap: 8px; }
  .photos img { width: 100%; height: auto; aspect-ratio: 1 / 1; object-fit: cover; border-radius: var(--r-chip); }
  .photos li { flex: 1; min-width: 0; }

  .iosframe { width: 120px; margin: 0 auto; }
</style>
```

The `.tone--ledger` card sets `--ink` to parchment, so `ProjectCard`'s ink reads correctly on emerald without the card knowing which ground it is on.

The Ledger-iOS card is the same tone one step back — spec §5.2 asks for `--lg-panel` as its ground. That is what the `recessed` prop from Step 2 selects, so add its one rule to `src/styles/global.css` directly below the tone classes:

```css
/* The Ledger-iOS card sits a step back from the Ledger card beside it. */
.tone--ledger.tone--recessed { background: var(--lg-panel); }
```

The third `<ProjectCard>` above already passes `recessed`.

- [ ] **Step 5: Confirm the counts render as words, not digits**

```bash
npm run build
grep -o "[A-Za-z]* examples in the index" dist/index.html
```

Expected: exactly two lines — `Five examples in the index` and `Three examples in the index`. If either reads a digit, `titleWord` is not wired up. (Concierge's count is carried by the case-study CTA, not a count line.)

- [ ] **Step 6: Look at the page**

```bash
npm run dev
```

Open `/`. Check, and write down what you actually saw:
- Hero is two columns with the H1 breaking after "software"; the right column's three product rows are ruled top-and-bottom.
- The flagship card is near-black with a gold H2 and two offset phone frames; the welcome video loops.
- The three-up grid wraps to one column under 880px.
- The Ledger-iOS card shows the hatched placeholder naming `ios-companion.png` — this is intended and permanent until the app ships (spec §5.2).
- Console is clean.

- [ ] **Step 7: Commit**

```bash
git add src/components/Hero.astro src/components/ProjectCard.astro src/components/FlagshipCard.astro src/pages/index.astro src/styles/global.css && git commit -m "Rebuild Home as a hero and four project cards"
```

---

## Task 5: The work index

**Files:**
- Create: `src/components/WorkMedia.astro`, `src/components/WorkIndex.astro`, `src/pages/work/index.astro`

**Interfaces:**
- Consumes: `work`, `FILTERS`, `titleWord`, `displayNumber`, `WorkEntry` (Task 3).
- Produces: `<WorkMedia entry={WorkEntry} />` — the single place media resolution happens; its `REGISTRY` object is extended by Tasks 6 and 7. `<WorkIndex />` — takes no props, reads `work` directly.

**The registry fallback is designed behaviour, not a stub.** `WorkMedia` resolves `capture → live → diagram → pending` (spec §6.5). A `live`/`diagram` entry whose component is not in the registry falls back to the hatched placeholder naming the component. That fallback ships permanently — an unknown media kind must never crash the page — and it is also what lets Tasks 6 and 7 land with immediately visible results. After Task 7 the registry is full and the fallback stops firing.

**Progressive enhancement, stated precisely.** The filter buttons, the layout toggle, and the preview panel are all rendered with the `hidden` attribute and unhidden by the island once it runs. The grid of all sixteen entries renders visible with no JS at all. So: JS failure degrades to a complete, readable, unfiltered grid — never to dead controls or a blank panel. This satisfies both "content defaults to visible" and spec §10's "hover preview is progressive enhancement", because the preview never holds information the grid does not already show.

- [ ] **Step 1: Create the media dispatcher**

Create `src/components/WorkMedia.astro`:

```astro
---
// Media resolution for a work entry: capture → live → diagram → pending
// (spec §6.5). The registry is a static map so Astro can resolve components at
// build time; an unknown name falls through to the hatched placeholder rather
// than throwing, because a missing diagram must not take the page down.
import type { WorkEntry } from '../data/work';

const REGISTRY: Record<string, any> = {
  // Task 6 adds the five diagrams here; Task 7 adds the two live recreations.
};

interface Props {
  entry: WorkEntry;
  /** Every entry's media renders twice — once in the grid, once in the preview
   *  panel. `hidden` stops a video being painted but not from downloading and
   *  playing, so the preview copy takes the poster still instead. A preview is
   *  a preview; it does not need to be the moving one. */
  context?: 'grid' | 'preview';
}
const { entry, context = 'grid' } = Astro.props;
const m = entry.media;
const Comp = m.kind === 'live' || m.kind === 'diagram' ? REGISTRY[m.component] : null;
const frame = m.kind === 'capture' ? (m.frame ?? 'plain') : 'plain';
const asVideo = m.kind === 'capture' && !!m.video && context === 'grid';
---

{m.kind === 'capture' && (
  <div class:list={['media', `media--${frame}`]}>
    {frame === 'phone' ? (
      <div class="device device--phone">
        <div class="device__screen">
          {asVideo
            ? <video src={m.video} poster={m.src} aria-label={m.alt} muted playsinline data-autoplay></video>
            : <img src={m.src} alt={m.alt} loading="lazy" />}
        </div>
      </div>
    ) : (
      <img class="media__flat" src={m.src} alt={m.alt} loading="lazy" />
    )}
  </div>
)}

{(m.kind === 'live' || m.kind === 'diagram') && (
  <div class="media media--component">
    {Comp ? <Comp /> : (
      <div class="media__pending">
        <span class="shot-placeholder">{m.component} — not built yet</span>
      </div>
    )}
  </div>
)}

{m.kind === 'pending' && (
  <div class="media media--pending">
    <div class="media__pending">
      <span class="shot-placeholder">
        {m.note}<br />drop {m.file}, then npm run shots
      </span>
    </div>
  </div>
)}

<style>
  .media { display: flex; justify-content: center; width: 100%; }
  .media__flat {
    width: 100%;
    aspect-ratio: 4 / 3;
    object-fit: cover;
    border-radius: var(--r-chip);
  }
  .media--phone .device--phone { width: min(160px, 60%); }
  .media--component { display: block; }
  .media__pending {
    position: relative;
    width: 100%;
    aspect-ratio: 4 / 3;
    border: 1px solid var(--hairline);
    border-radius: var(--r-chip);
    overflow: hidden;
  }
</style>
```

No new CSS is needed for the pending boxes. `.shot-placeholder` is already `position: absolute; inset: 0`, and `.media__pending` above is its positioned parent, so the existing class works unchanged in both places it appears in this component.

- [ ] **Step 2: Create the WorkIndex island**

Create `src/components/WorkIndex.astro`. Both layouts render server-side; the island only toggles visibility:

```astro
---
import { work, FILTERS, titleWord, displayNumber } from '../data/work';
import WorkMedia from './WorkMedia.astro';

const total = work.length;
---

<section class="work" aria-labelledby="work-h1">
  <header class="work__head">
    <h1 class="work__title" id="work-h1">{titleWord(total)} examples, and what I did on each</h1>

    <div class="work__toggle" role="group" aria-label="Layout" hidden data-toggle>
      <button type="button" class="tg" data-layout="grid" aria-pressed="true">A — Grid</button>
      <button type="button" class="tg" data-layout="index" aria-pressed="false">B — Index</button>
    </div>
  </header>

  <div class="work__controls" hidden data-controls>
    <div class="work__filters">
      {FILTERS.map((f) => (
        <button type="button" class="fl" data-filter={f} aria-pressed={f === 'All' ? 'true' : 'false'}>{f}</button>
      ))}
    </div>
    <p class="work__count" aria-live="polite" data-count>{total} of {total}</p>
  </div>

  <div class="work__body">
    <div class="work__main">
      <ul class="grid" data-view="grid">
        {work.map((e, i) => (
          <li
            class="cell"
            tabindex="0"
            data-entry={e.n}
            data-project={e.project}
            data-discipline={e.discipline}
            style={`--tone:${e.tone}`}
          >
            <div class="cell__media"><WorkMedia entry={e} /></div>
            <p class="cell__n">{displayNumber(i)}</p>
            <h2 class="cell__title">{e.title}</h2>
            <p class="cell__did">{e.did}</p>
            <ul class="chips cell__tags">{e.tags.map((t) => <li class="chip">{t}</li>)}</ul>
          </li>
        ))}
      </ul>

      <table class="idx" data-view="index" hidden>
        <thead>
          <tr><th scope="col">No.</th><th scope="col">Example &amp; contribution</th></tr>
        </thead>
        <tbody>
          {work.map((e, i) => (
            <tr
              class="row"
              tabindex="0"
              data-entry={e.n}
              data-project={e.project}
              data-discipline={e.discipline}
              style={`--tone:${e.tone}`}
            >
              <td class="row__n">{displayNumber(i)}</td>
              <td class="row__cell">
                <span class="row__title">{e.title}</span>
                <span class="row__did">{e.did}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    <aside class="work__preview" hidden data-preview aria-hidden="true">
      {work.map((e) => (
        <figure class="pv" data-preview-for={e.n} hidden>
          <div class="pv__media"><WorkMedia entry={e} context="preview" /></div>
          <figcaption class="pv__cap">{e.title}</figcaption>
        </figure>
      ))}
    </aside>
  </div>
</section>

<script>
  const root = document.querySelector<HTMLElement>('.work');
  if (root) {
    // JS is running — reveal the controls that only mean anything with JS.
    root.querySelectorAll<HTMLElement>('[data-toggle], [data-controls], [data-preview]')
      .forEach((el) => (el.hidden = false));

    const state = { layout: 'grid' as 'grid' | 'index', filter: 'All', hover: null as number | null };

    const cells = [...root.querySelectorAll<HTMLElement>('.cell')];
    const rows = [...root.querySelectorAll<HTMLElement>('.row')];
    const items = [...cells, ...rows];
    const previews = [...root.querySelectorAll<HTMLElement>('[data-preview-for]')];
    const countEl = root.querySelector<HTMLElement>('[data-count]');
    const total = cells.length;

    const matches = (el: HTMLElement) =>
      state.filter === 'All' ||
      el.dataset.project === state.filter ||
      el.dataset.discipline === state.filter;

    const applyFilter = () => {
      items.forEach((el) => (el.hidden = !matches(el)));
      const shown = cells.filter((el) => !el.hidden).length;
      if (countEl) countEl.textContent = `${shown} of ${total}`;
    };

    const applyLayout = () => {
      root.querySelectorAll<HTMLElement>('[data-view]').forEach((v) => {
        v.hidden = v.dataset.view !== state.layout;
      });
      root.querySelectorAll<HTMLElement>('.tg').forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.layout === state.layout));
      });
    };

    const applyHover = () => {
      previews.forEach((p) => (p.hidden = Number(p.dataset.previewFor) !== state.hover));
    };

    root.querySelectorAll<HTMLElement>('.fl').forEach((b) => {
      b.addEventListener('click', () => {
        state.filter = b.dataset.filter || 'All';
        root.querySelectorAll<HTMLElement>('.fl').forEach((o) => {
          o.setAttribute('aria-pressed', String(o.dataset.filter === state.filter));
        });
        applyFilter();
      });
    });

    root.querySelectorAll<HTMLElement>('.tg').forEach((b) => {
      b.addEventListener('click', () => {
        state.layout = (b.dataset.layout as 'grid' | 'index') || 'grid';
        applyLayout();
      });
    });

    // Hover AND focus — the preview must be reachable from the keyboard (§10).
    // The cells and rows carry tabindex="0" for exactly this reason: nothing
    // inside an entry is naturally focusable, so without it Tab skips every
    // entry and these focus listeners can only ever fire from a synthetic
    // event. `hidden` removes filtered-out entries and the inactive layout
    // from the tab order automatically, so the sequence stays honest.
    items.forEach((el) => {
      const n = Number(el.dataset.entry);
      const on = () => { state.hover = n; applyHover(); };
      const off = () => { state.hover = null; applyHover(); };
      el.addEventListener('mouseenter', on);
      el.addEventListener('mouseleave', off);
      el.addEventListener('focusin', on);
      el.addEventListener('focusout', off);
    });

    applyFilter();
    applyLayout();
  }
</script>

<style>
  .work {
    max-width: 78rem;
    margin: 0 auto;
    padding: clamp(2.5rem, 6vw, 5rem) clamp(1.5rem, 5vw, 4rem) clamp(3rem, 7vw, 6rem);
  }

  .work__head {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 1.5rem;
    flex-wrap: wrap;
  }
  .work__title {
    font-size: clamp(30px, 4.4vw, 60px);
    line-height: 1.02;
    letter-spacing: -0.025em;
    max-width: 18ch;
    color: var(--ink);
  }

  .work__toggle {
    display: flex;
    gap: 4px;
    padding: 4px;
    border: 1px solid var(--rule);
    border-radius: var(--r-track);
    flex-shrink: 0;
  }
  .tg {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    padding: 0.45rem 0.8rem;
    border: 0;
    border-radius: var(--r-chip);
    background: none;
    color: var(--ink-3);
    cursor: pointer;
  }
  .tg[aria-pressed='true'] { background: var(--ink); color: var(--bg); }

  .work__controls {
    margin-top: clamp(1.5rem, 3vw, 2.5rem);
    padding-top: 0.9rem;
    border-top: 1px solid var(--rule);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    flex-wrap: wrap;
  }
  .work__filters { display: flex; flex-wrap: wrap; gap: 6px; }
  .fl {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    padding: 0.4rem 0.7rem;
    border: 1px solid var(--rule);
    border-radius: var(--r-chip);
    background: none;
    color: var(--ink-2);
    cursor: pointer;
  }
  .fl:hover { color: var(--ink); }
  .fl[aria-pressed='true'] { background: var(--ink); border-color: var(--ink); color: var(--bg); }
  .fl:focus-visible, .tg:focus-visible { outline: 2px solid var(--link); outline-offset: 2px; }

  .work__count {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.1em;
    color: var(--ink-3);
    margin-left: auto;
  }

  .work__body {
    margin-top: clamp(1.5rem, 3vw, 2.25rem);
    display: grid;
    grid-template-columns: minmax(0, 1fr) 20rem;
    gap: clamp(1.5rem, 3vw, 2.5rem);
    align-items: start;
  }

  /* --- grid --- */
  .grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 18px;
  }
  .cell {
    border: 1px solid var(--hairline);
    border-top: 2px solid var(--tone);
    border-radius: var(--r-card);
    padding: 1.1rem;
    display: flex;
    flex-direction: column;
    gap: 0.55rem;
  }
  .cell:focus-visible,
  .row:focus-visible {
    outline: 2px solid var(--link);
    outline-offset: 2px;
  }
  .cell__media { margin-bottom: 0.3rem; }
  .cell__n {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.14em;
    color: var(--tone);
  }
  .cell__title { font-size: 17px; line-height: 1.2; letter-spacing: -0.015em; color: var(--ink); }
  .cell__did { margin: 0; font-size: 14px; line-height: 1.5; color: var(--ink-2); }
  .cell__tags { margin-top: auto; padding-top: 0.4rem; }

  /* --- ruled index table --- */
  .idx { width: 100%; border-collapse: collapse; }
  .idx th {
    text-align: left;
    font-family: var(--font-mono);
    font-size: 10px;
    font-weight: 500;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: var(--ink-3);
    padding: 0 0 0.6rem;
    border-bottom: 1px solid var(--rule);
  }
  .row { border-bottom: 1px solid var(--hairline); }
  .row td { padding: 0.85rem 0; vertical-align: baseline; }
  .row__n {
    width: 4rem;
    font-family: var(--font-mono);
    font-size: 12px;
    color: var(--tone);
  }
  .row__cell { display: flex; flex-direction: column; gap: 2px; }
  .row__title { font-weight: 600; font-size: 15px; color: var(--ink); }
  .row__did { font-size: 14px; line-height: 1.5; color: var(--ink-2); }

  /* --- hover preview (desktop only, §6.2) --- */
  .work__preview {
    position: sticky;
    top: calc(var(--nav-h) + 1.5rem);
    border: 1px solid var(--hairline);
    border-radius: var(--r-card);
    padding: 1rem;
    min-height: 14rem;
  }
  .pv { margin: 0; }
  .pv__cap {
    margin-top: 0.6rem;
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.06em;
    color: var(--ink-3);
  }

  @media (max-width: 880px) {
    .work__body { grid-template-columns: 1fr; }
    .work__preview { display: none; }
    .work__toggle { display: none; }
  }
</style>
```

- [ ] **Step 3: Create the route**

Create `src/pages/work/index.astro`:

```astro
---
import Base from '../../layouts/Base.astro';
import WorkIndex from '../../components/WorkIndex.astro';
import { work, titleWord } from '../../data/work';
---

<Base
  title="Work — Jon Hoffman"
  description={`${titleWord(work.length)} examples of Jon Hoffman's design and engineering work, and exactly what he did on each.`}
>
  <WorkIndex />
</Base>
```

- [ ] **Step 4: Verify all sixteen entries render, and the counts are derived**

**Never use `grep -c` on built output.** Astro minifies the HTML onto very few lines, and `grep -c` counts *matching lines*, not matches — it will report `1` where the truth is `16`. Always `grep -o … | wc -l`.

```bash
npm run build
grep -o 'class="cell"' dist/work/index.html | wc -l
grep -o 'class="row"' dist/work/index.html | wc -l
grep -o "Sixteen examples, and what I did on each" dist/work/index.html | head -1
```

Expected: `16`, `16`, and the headline. If the headline reads a digit, `titleWord` is not wired up.

- [ ] **Step 5: Verify the no-JS degradation**

```bash
grep -o 'data-controls\|data-toggle\|data-preview' dist/work/index.html | sort | uniq -c
```

Expected: `data-controls` and `data-toggle` twice each (the attribute plus the island's selector is not in HTML — two occurrences means the element and nothing spurious), and `data-preview` seventeen times (the panel plus one `data-preview-for` per entry).

Then confirm the static HTML alone is complete and readable. If the browser offers no JS toggle, parse the raw server response instead — `DOMParser` never executes `<script>`, so it shows exactly what a JS-less visitor gets:

```js
const html = await (await fetch('/work')).text();
const doc = new DOMParser().parseFromString(html, 'text/html');
({ cells: doc.querySelectorAll('.cell').length,
   controlsHidden: doc.querySelector('[data-controls]').hidden,
   toggleHidden: doc.querySelector('[data-toggle]').hidden,
   previewHidden: doc.querySelector('[data-preview]').hidden })
```

Expected: 16 cells, and all three control hooks `hidden`. That is the intended failure mode — a complete, readable, unfiltered grid with no dead controls.

- [ ] **Step 6: Look at the page and drive the controls**

```bash
npm run dev
```

On `/work`, confirm and write down what you saw:
- Filter `Ledger` → count label reads `5 of 16`; filter `Systems` → `7 of 16` (entries 4, 5, 7, 8, 14, 15, 16); `All` → `16 of 16`.
- Filtering does **not** renumber: with `Photography` selected the visible numbers are still `14`, `15`, `16`.
- `B — Index` switches to the ruled table; `A — Grid` switches back; `aria-pressed` follows.
- Hovering a cell fills the preview panel. **Press Tab repeatedly and confirm focus actually lands on each entry**, with a visible outline, and that the preview follows. Do not verify this with a dispatched `focusin` event — `dispatchEvent` bypasses the browser's focus rules and will report success even when Tab can never reach the element. Either drive real Tab keypresses, or assert `el.focus(); document.activeElement === el`.
- Exactly **one** `<video>` element exists on `/work`, in the grid. Check with `document.querySelectorAll('video').length` — the preview copy must be the poster still, or the browser downloads and plays a video nobody can see.
- Entries 07–13 currently show the registry fallback (`ComposerSpine — not built yet`, etc.). That is expected until Tasks 6 and 7.
- Below 880px the preview and toggle are gone and the filters wrap.

- [ ] **Step 7: Commit**

```bash
git add src/components/WorkMedia.astro src/components/WorkIndex.astro src/pages/work/index.astro src/styles/global.css && git commit -m "Build the work index with filters, layouts and a hover preview"
```

---

## Task 6: The five diagrams

**Files:**
- Create: `src/components/diagrams/TokensDiagram.astro`, `ContrastAudit.astro`, `NeutralityRules.astro`, `ComposerSpine.astro`, `AnchorDistribution.astro`
- Modify: `src/components/WorkMedia.astro` (registry)

**Interfaces:**
- Consumes: project palette tokens (Task 1).
- Produces: five prop-less components registered in `WorkMedia`'s `REGISTRY` under their exact names — `TokensDiagram`, `ContrastAudit`, `NeutralityRules`, `ComposerSpine`, `AnchorDistribution`. These strings must match `media.component` in `work.ts` exactly.

CSS and SVG only — no captures, no images, no JS. Each renders inside a ~300px grid cell and again in the ~20rem preview panel, so all sizing is relative.

- [ ] **Step 1: TokensDiagram (entry 09)**

Create `src/components/diagrams/TokensDiagram.astro`:

```astro
---
// Entry 09 — the Town Hall palette. The real token set from Ledger.
const tokens = [
  { name: 'Emerald',        hex: '#02221e', role: 'ground' },
  { name: 'Emerald 2',      hex: '#15392f', role: 'raised' },
  { name: 'Panel',          hex: '#0d201c', role: 'recessed' },
  { name: 'Antique Brass',  hex: '#c79a3f', role: 'accent' },
  { name: 'Brass Bright',   hex: '#e2bb5f', role: 'accent on dark' },
  { name: 'Brass Dark',     hex: '#735619', role: 'accent on parchment' },
  { name: 'Parchment',      hex: '#efe5cf', role: 'document' },
];
---

<div class="tk">
  <ul class="tk__list">
    {tokens.map((t) => (
      <li class="tk__row">
        <span class="tk__chip" style={`background:${t.hex}`}></span>
        <span class="tk__name">{t.name}</span>
        <span class="tk__hex">{t.hex}</span>
        <span class="tk__role">{t.role}</span>
      </li>
    ))}
  </ul>
</div>

<style>
  .tk { background: var(--lg-emerald); border-radius: var(--r-chip); padding: 0.9rem; }
  .tk__list { list-style: none; margin: 0; padding: 0; }
  .tk__row {
    display: grid;
    grid-template-columns: 14px minmax(0, 1fr) auto;
    grid-template-areas: 'chip name hex' '. role role';
    align-items: center;
    gap: 2px 8px;
    padding: 5px 0;
    border-bottom: 1px solid var(--lg-hairline);
  }
  .tk__row:last-child { border-bottom: 0; }
  .tk__chip {
    grid-area: chip;
    width: 14px; height: 14px;
    border-radius: 2px;
    box-shadow: inset 0 0 0 1px rgba(239, 229, 207, 0.25);
  }
  .tk__name { grid-area: name; font-size: 11.5px; font-weight: 600; color: var(--lg-parch); }
  .tk__hex  { grid-area: hex; font-family: var(--font-mono); font-size: 10px; color: var(--lg-brass-br); }
  .tk__role {
    grid-area: role;
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: rgba(239, 229, 207, 0.5);
  }
</style>
```

- [ ] **Step 2: ContrastAudit (entry 10)**

The real story is that one brass passed on emerald and failed on parchment. Ratios are the verified values from Global Constraints.

Create `src/components/diagrams/ContrastAudit.astro`:

```astro
---
// Entry 10 — the brass that failed. Same tone, two grounds, one verdict each.
const tests = [
  { fg: '#c79a3f', bg: '#02221e', label: 'Brass on emerald',   ratio: '6.50:1', pass: true },
  { fg: '#c79a3f', bg: '#efe5cf', label: 'Brass on parchment', ratio: '2.07:1', pass: false },
  { fg: '#735619', bg: '#efe5cf', label: 'Brass-dark on parchment', ratio: '5.46:1', pass: true },
];
---

<div class="ca">
  <ul class="ca__list">
    {tests.map((t) => (
      <li class="ca__row">
        <span class="ca__sample" style={`background:${t.bg};color:${t.fg}`}>Aa</span>
        <span class="ca__label">{t.label}</span>
        <span class="ca__ratio">{t.ratio}</span>
        <span class:list={['ca__verdict', t.pass ? 'is-pass' : 'is-fail']}>
          {t.pass ? 'AA' : 'fails AA'}
        </span>
      </li>
    ))}
  </ul>
  <p class="ca__note">AA small text needs 4.5:1. The tone was cut, not the ground.</p>
</div>

<style>
  .ca { background: var(--lg-emerald); border-radius: var(--r-chip); padding: 0.9rem; }
  .ca__list { list-style: none; margin: 0; padding: 0; }
  .ca__row {
    display: grid;
    grid-template-columns: 34px minmax(0, 1fr) auto;
    grid-template-areas: 'sample label ratio' 'sample verdict verdict';
    align-items: center;
    gap: 2px 9px;
    padding: 7px 0;
    border-bottom: 1px solid var(--lg-hairline);
  }
  .ca__row:last-child { border-bottom: 0; }
  .ca__sample {
    grid-area: sample;
    display: grid;
    place-items: center;
    width: 34px; height: 34px;
    border-radius: 2px;
    font-weight: 700;
    font-size: 13px;
  }
  .ca__label { grid-area: label; font-size: 11.5px; color: var(--lg-parch); }
  .ca__ratio { grid-area: ratio; font-family: var(--font-mono); font-size: 11px; color: var(--lg-brass-br); }
  .ca__verdict {
    grid-area: verdict;
    font-family: var(--font-mono);
    font-size: 9px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
  .is-pass { color: rgba(239, 229, 207, 0.55); }
  .is-fail { color: #e08b7e; }
  .ca__note {
    margin: 0.6rem 0 0;
    font-family: var(--font-mono);
    font-size: 9.5px;
    line-height: 1.5;
    color: rgba(239, 229, 207, 0.5);
  }
</style>
```

- [ ] **Step 3: NeutralityRules (entry 11)**

Rules taken from `BUILD-BRIEF.md` §C.

Create `src/components/diagrams/NeutralityRules.astro`:

```astro
---
// Entry 11 — the colour rules that keep the product neutral.
const rules = [
  { rule: 'Party colour is never UI chrome', no: 'a blue nav bar', yes: 'a brass primary action' },
  { rule: 'Colour is never the only signal', no: 'red bar = opposed',  yes: 'bar + label + value' },
  { rule: 'The action colour is never a persuasion colour', no: 'party tint on a CTA', yes: 'one brass CTA everywhere' },
];
---

<div class="nr">
  <ol class="nr__list">
    {rules.map((r, i) => (
      <li class="nr__row">
        <span class="nr__n">{String(i + 1).padStart(2, '0')}</span>
        <span class="nr__rule">{r.rule}</span>
        <span class="nr__pair">
          <span class="nr__no"><span aria-hidden="true">✕</span> {r.no}</span>
          <span class="nr__yes"><span aria-hidden="true">✓</span> {r.yes}</span>
        </span>
      </li>
    ))}
  </ol>
</div>

<style>
  .nr { background: var(--lg-emerald); border-radius: var(--r-chip); padding: 0.9rem; }
  .nr__list { list-style: none; margin: 0; padding: 0; }
  .nr__row {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    gap: 3px 8px;
    padding: 8px 0;
    border-bottom: 1px solid var(--lg-hairline);
  }
  .nr__row:last-child { border-bottom: 0; }
  .nr__n { font-family: var(--font-mono); font-size: 10px; color: var(--lg-brass-br); }
  .nr__rule { font-size: 11.5px; line-height: 1.35; font-weight: 600; color: var(--lg-parch); }
  .nr__pair {
    grid-column: 2;
    display: flex;
    flex-direction: column;
    gap: 1px;
    font-family: var(--font-mono);
    font-size: 9.5px;
    line-height: 1.5;
  }
  .nr__no  { color: #e08b7e; }
  .nr__yes { color: rgba(239, 229, 207, 0.62); }
</style>
```

- [ ] **Step 4: ComposerSpine (entry 07)**

Create `src/components/diagrams/ComposerSpine.astro`:

```astro
---
// Entry 07 — the composer split into three stages on one spine. The full
// argument lives in the case study; this is the shape of it.
const stages = [
  { n: '01', name: 'Decision', detail: 'which places, which days, in what order' },
  { n: '02', name: 'Labour',   detail: 'fetching, pacing, routing, and filling the gaps' },
  { n: '03', name: 'Narrative', detail: 'the voice that makes a day read like a day' },
];
---

<div class="sp">
  <ol class="sp__list">
    {stages.map((s) => (
      <li class="sp__row">
        <span class="sp__n">{s.n}</span>
        <span class="sp__name">{s.name}</span>
        <span class="sp__detail">{s.detail}</span>
      </li>
    ))}
  </ol>
</div>

<style>
  .sp { background: var(--cg-card); border-radius: var(--r-chip); padding: 1rem 0.9rem; }
  .sp__list { list-style: none; margin: 0; padding: 0 0 0 0.9rem; position: relative; }
  .sp__list::before {
    content: '';
    position: absolute;
    left: 3px;
    top: 8px;
    bottom: 8px;
    width: 1px;
    background: var(--cg-hairline);
  }
  .sp__row {
    position: relative;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas: 'n name' '. detail';
    gap: 2px 8px;
    padding: 9px 0;
  }
  .sp__row::before {
    content: '';
    position: absolute;
    left: -0.9rem;
    top: 14px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--cg-gold);
  }
  .sp__n { grid-area: n; font-family: var(--font-mono); font-size: 10px; color: var(--cg-gold); }
  .sp__name { grid-area: name; font-size: 12.5px; font-weight: 600; color: var(--cg-ink); }
  .sp__detail {
    grid-area: detail;
    font-family: var(--font-mono);
    font-size: 9.5px;
    line-height: 1.55;
    color: var(--cg-ink-2);
  }
</style>
```

- [ ] **Step 5: AnchorDistribution (entry 08)**

Uses the real score-table numbers from spec §7 band 5.

Create `src/components/diagrams/AnchorDistribution.astro`:

```astro
---
// Entry 08 — anchor spread, before and after, scored over 200+ seeded runs.
// Numbers are the case study's own (spec §7.5). Scale is 0–4.
const MAX = 4;
const cities = [
  { city: 'Chicago',  before: 1.17, after: 4.0 },
  { city: 'New York', before: 1.0,  after: 3.0 },
];
const pct = (v: number) => `${(v / MAX) * 100}%`;
---

<div class="ad">
  {cities.map((c) => (
    <div class="ad__group">
      <p class="ad__city">{c.city}</p>
      <div class="ad__bar">
        <span class="ad__fill ad__fill--before" style={`width:${pct(c.before)}`}></span>
        <span class="ad__val">{c.before.toFixed(2)}</span>
      </div>
      <div class="ad__bar">
        <span class="ad__fill ad__fill--after" style={`width:${pct(c.after)}`}></span>
        <span class="ad__val">{c.after.toFixed(2)}</span>
      </div>
    </div>
  ))}
  <p class="ad__note">Anchors per trip, before and after. Over two hundred seeded runs.</p>
</div>

<style>
  .ad { background: var(--cg-card); border-radius: var(--r-chip); padding: 1rem 0.9rem; }
  .ad__group { margin-bottom: 0.85rem; }
  .ad__city {
    margin: 0 0 5px;
    font-family: var(--font-mono);
    font-size: 9.5px;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--cg-ink-3);
  }
  .ad__bar {
    position: relative;
    display: flex;
    align-items: center;
    gap: 7px;
    height: 15px;
    margin-bottom: 4px;
  }
  .ad__fill { height: 9px; border-radius: 1px; }
  .ad__fill--before { background: var(--cg-ink-3); }
  .ad__fill--after  { background: var(--cg-gold); }
  .ad__val { font-family: var(--font-mono); font-size: 10px; color: var(--cg-ink-2); }
  .ad__note {
    margin: 0;
    font-family: var(--font-mono);
    font-size: 9.5px;
    line-height: 1.5;
    color: var(--cg-ink-3);
  }
</style>
```

- [ ] **Step 6: Register all five**

In `src/components/WorkMedia.astro`, add the imports above the registry and fill it:

```astro
import TokensDiagram from './diagrams/TokensDiagram.astro';
import ContrastAudit from './diagrams/ContrastAudit.astro';
import NeutralityRules from './diagrams/NeutralityRules.astro';
import ComposerSpine from './diagrams/ComposerSpine.astro';
import AnchorDistribution from './diagrams/AnchorDistribution.astro';

const REGISTRY: Record<string, any> = {
  TokensDiagram,
  ContrastAudit,
  NeutralityRules,
  ComposerSpine,
  AnchorDistribution,
  // Task 7 adds LedgerCompass and LedgerDeck.
};
```

- [ ] **Step 7: Verify the registry keys match the data exactly**

A typo here fails silently into the fallback rather than erroring, so check it directly:

```bash
npm run build
grep -o "not built yet" dist/work/index.html | wc -l
```

Expected: **4** — two occurrences each for `LedgerCompass` and `LedgerDeck` (once in the grid, once in the preview panel), and zero for any diagram. If a diagram name appears, the registry key does not match `media.component` in `work.ts`.

- [ ] **Step 8: Look at the diagrams**

On `/work`, confirm entries 07–11 render real diagrams in both the grid cell and the hover preview, that they stay legible at ~300px wide, and that nothing overflows its cell horizontally. Filter to `Design system` (2 entries) and `Accessibility` (1 entry) to see them isolated.

- [ ] **Step 9: Commit**

```bash
git add src/components/diagrams src/components/WorkMedia.astro && git commit -m "Draw the five work-index diagrams"
```

---

## Task 7: Split the Ledger quiz into two live entries

**Files:**
- Create: `src/components/live/LedgerCompass.astro`, `src/components/live/LedgerDeck.astro`
- Modify: `src/components/WorkMedia.astro` (registry)
- Source (not yet deleted): `src/components/LedgerQuiz.astro`

**Interfaces:**
- Produces: `LedgerCompass`, `LedgerDeck` — prop-less, registered under those exact names.

**The coupling that has to be cut (gap 3).** In `LedgerQuiz.astro` the compass has no timer of its own: it advances only when the deck dispatches a `quizadvance` CustomEvent on the shared `.quizcard-wrap` (`:232` dispatches, `:203` listens). Split into two independent entries, that wire is gone. The compass therefore gets its own IntersectionObserver plus a `setInterval` on the same **3400ms** beat the deck uses, so the two entries still feel like one product. Do not try to keep them synchronised across components — they are separate entries now.

**Reduced motion (spec §10) is a behaviour change, not a copy.** The requirement is a *meaningful static state*:
- Compass: paint the first archetype's settled shape and never start the timer. The existing early-return at `LedgerQuiz.astro:168` already does this — keep it, it is correct.
- Deck: the existing early-return at `:214` leaves **three stacked cards**, which is a frozen stack, not a readable card. This must change: under reduced motion, hide `back1` and `back2` so one question card reads cleanly.

**Radii.** Both are recreations of Ledger's real UI, so `.quizcard` moves from `var(--r-card)` (now 3px) to a hard-coded `12px`, matching `.deck-card`. See Global Constraints.

**Serif.** `--font-display` is replaced by `var(--lg-serif)` in both places it appears (`:365` `.compass__lean`, `:372` `.quizcard__payoff`).

- [ ] **Step 1: Create `src/components/live/LedgerCompass.astro`**

Copy the compass half of `LedgerQuiz.astro` — the `axes` and `archetypes` consts (`:8-23`), the geometry helpers (`:36-47`), the `.quizcard` figure markup (`:83-118`) minus the deck, the first `<script>` (`:125-205`), and the compass styles (`:259-401`) minus the deck styles. Then apply these four changes:

```astro
---
// Entry 12 — Ledger's four-axis result compass. Recreated from the real
// axes.yaml + QUIZ_AXIS_VISUALS: exact colours and pole labels, morphing
// through real classifier archetypes. Split out of the old LedgerQuiz section,
// where the deck drove its beat; it now drives itself on the same 3400ms.
const axes = [
  { key: 'economic',  pos: 'top',    name: 'Economic',            color: '#7AA678', left: 'Collectivism',     right: 'Individualism' },
  { key: 'national',  pos: 'right',  name: 'National Identity',   color: '#B5AE92', left: 'Internationalism', right: 'Nationalism' },
  { key: 'authority', pos: 'bottom', name: 'Authority & Freedom', color: '#7E7CA8', left: 'Libertarianism',   right: 'Authoritarianism' },
  { key: 'social',    pos: 'left',   name: 'Social & Cultural',   color: '#B68A7E', left: 'Progressivism',    right: 'Traditionalism' },
];
const archetypes = [
  { name: 'a Pragmatic Center',      leans: { economic:  0.10, national:  0.06, authority:  0.05, social: -0.08 } },
  { name: 'a Social Democrat',       leans: { economic: -0.85, national: -0.38, authority:  0.42, social: -0.80 } },
  { name: 'a Market Conservative',   leans: { economic:  0.85, national:  0.34, authority: -0.42, social:  0.80 } },
  { name: 'a National Conservative', leans: { economic:  0.66, national:  0.85, authority:  0.80, social:  0.74 } },
  { name: 'a Civil Libertarian',     leans: { economic:  0.28, national: -0.30, authority: -0.90, social: -0.42 } },
  { name: 'an Economic Populist',    leans: { economic: -0.85, national:  0.50, authority:  0.40, social:  0.22 } },
];

const R = 78, C = 100;
const dir = { top: [0, -1], right: [1, 0], bottom: [0, 1], left: [-1, 0] };
const point = (pos, lean) => {
  const [dx, dy] = dir[pos];
  const m = Math.abs(lean) * R;
  return [C + dx * m, C + dy * m];
};
const leanLabel = (a, lean) => (Math.abs(lean) < 0.2 ? 'Balanced' : lean < 0 ? a.left : a.right);
const first = archetypes[0];
const initPts = axes.map((a) => point(a.pos, first.leans[a.key]));
const initPoly = initPts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
const axesData = axes.map((a) => ({ key: a.key, pos: a.pos, left: a.left, right: a.right }));
---
```

The markup is `LedgerQuiz.astro:83-118` verbatim, wrapped in a plain `<div class="compasswrap">` instead of `.quizcard-wrap`, with the `<div class="deck">` block omitted:

```astro
<div class="compasswrap">
  <figure class="quizcard">
    <div class="quizcard__chrome">
      <p class="quizcard__eyebrow">03 / 07 · Your Shape</p>
      <p class="quizcard__ghost">&ldquo;Find out where you <em>actually</em> stand.&rdquo;</p>
    </div>

    <div
      class="compass"
      aria-hidden="true"
      data-archetypes={JSON.stringify(archetypes)}
      data-axes={JSON.stringify(axesData)}
    >
      <svg class="compass__svg" viewBox="0 0 200 200">
        <circle class="compass__ring" cx="100" cy="100" r="78" />
        <circle class="compass__ring" cx="100" cy="100" r="52" />
        <circle class="compass__ring" cx="100" cy="100" r="26" />
        <line class="compass__spoke" x1="100" y1="100" x2="100" y2="22" />
        <line class="compass__spoke" x1="100" y1="100" x2="178" y2="100" />
        <line class="compass__spoke" x1="100" y1="100" x2="100" y2="178" />
        <line class="compass__spoke" x1="100" y1="100" x2="22" y2="100" />
        <polygon class="compass__shape" points={initPoly} />
        {axes.map((a, i) => (
          <circle class="compass__dot" data-axis={a.key} cx={initPts[i][0].toFixed(1)} cy={initPts[i][1].toFixed(1)} r="5.5" style={`fill:${a.color}`} />
        ))}
      </svg>
      {axes.map((a) => (
        <span class={`compass__label compass__label--${a.pos}`}>
          <span class="compass__axis">{a.name}</span>
          <em class="compass__lean" data-axis={a.key}>{leanLabel(a, first.leans[a.key])}</em>
        </span>
      ))}
    </div>

    <p class="quizcard__payoff" data-role="name">{first.name}.</p>
    <div class="quizcard__progress"><span class="quizcard__progress-fill"></span></div>
  </figure>
</div>
```

- [ ] **Step 2: Give the compass its own driver**

Copy `LedgerQuiz.astro:125-205` verbatim, then replace its **last two lines** — the `quizadvance` listener at `:202-203`:

```ts
    // Driven by the deck's shuffle beat so the shape changes in sync with the questions.
    (el.closest('.quizcard-wrap') || el).addEventListener('quizadvance', next);
```

with a self-contained observer + interval on the same 3400ms beat:

```ts
    // Self-driven: the deck used to supply this beat, but the two are separate
    // work entries now. Same 3400ms so they still read as one product.
    let timer: number | undefined;
    const start = () => { if (timer === undefined) timer = window.setInterval(next, 3400); };
    const stop = () => { if (timer !== undefined) { clearInterval(timer); timer = undefined; } };
    new IntersectionObserver(
      (entries) => entries.forEach((e) => (e.isIntersecting ? start() : stop())),
      { threshold: 0.3 }
    ).observe(el);
```

Everything above it is unchanged, including the reduced-motion early return at `:168`, which correctly leaves the first archetype's shape painted and labelled.

- [ ] **Step 3: Carry the compass styles across with three edits**

Copy `LedgerQuiz.astro:262-401` (`.quizcard-wrap` through `.caption`), dropping the `.caption` rule (the work index supplies its own caption). Rename `.quizcard-wrap` to `.compasswrap`. Then apply:

```css
  .quizcard {
    /* …unchanged… */
    border-radius: 12px; /* Ledger's own radius — not the portfolio's 3px */
  }

  .compass__lean {
    font-style: italic;
    font-family: var(--lg-serif);
    font-size: 10px;
    color: rgba(239, 229, 207, 0.52);
    transition: color 0.4s ease;
  }

  .quizcard__payoff {
    font-family: var(--lg-serif);
    font-style: italic;
    font-weight: 400;
    font-size: clamp(17px, 2.1vw, 22px);
    color: var(--lg-brass-br);
    text-align: center;
    margin: 10px 0 0;
    transition: opacity 0.55s var(--ease-reveal), transform 0.55s var(--ease-reveal);
  }
```

The payoff drops from weight 300 to 400 because Spectral 300 is gone; Georgia has no 300. Size drops one step because this now renders in a ~300px cell rather than a half-page column.

- [ ] **Step 4: Create `src/components/live/LedgerDeck.astro`**

Copy the `questions` const (`LedgerQuiz.astro:27-34`), the deck markup (`:71-82`), the second `<script>` (`:207-257`), and the deck styles (`:403-480`). Apply three changes.

Frontmatter and markup:

```astro
---
// Entry 13 — the shuffling question deck that leads into Ledger's reveal
// ceremony. Real questions from content/quiz/v2/core.yaml; `pick` marks the
// answered dot on the compact 5-point scale.
const questions = [
  { tag: 'Economic',  n: '05', pick: 3, text: 'Should government raise taxes on higher earners to fund stronger public services?' },
  { tag: 'Government', n: '11', pick: 1, text: 'Should most policy decisions be made locally, even if rules differ widely by place?' },
  { tag: 'Liberties', n: '17', pick: 4, text: "Should decisions about a person's own body be left mostly to that person?" },
  { tag: 'Social',    n: '23', pick: 2, text: "Should schools teach this country's historical injustices, even when the material is uncomfortable?" },
  { tag: 'Democracy', n: '29', pick: 4, text: 'Is a free press that challenges government essential to a healthy democracy?' },
];
const deckPositions = ['top', 'back1', 'back2'];
---

<div class="deckwrap">
  <div class="deck" data-questions={JSON.stringify(questions)}>
    {deckPositions.map((pos, i) => (
      <article class="deck-card" data-pos={pos}>
        <p class="deck-card__tag">{questions[i].tag} · {questions[i].n}</p>
        <p class="deck-card__q">{questions[i].text}</p>
        <div class="deck-card__scale">
          {[0, 1, 2, 3, 4].map((d) => <span class:list={['deck-dot', { 'is-on': d === questions[i].pick }]}></span>)}
        </div>
        <div class="deck-card__ends"><span>Disagree</span><span>Agree</span></div>
      </article>
    ))}
  </div>
</div>
```

Note `aria-hidden="true"` is **dropped** from the deck. In the old section the surrounding prose carried the meaning; here the deck is the entry's only media, and its question text is real content worth reading.

- [ ] **Step 5: Cut the dispatch and fix reduced motion**

In the copied script, delete these two lines from `shuffle()` (`LedgerQuiz.astro:231-232`) — there is no compass listening any more:

```ts
      // announce the beat so the compass morphs in sync with each shuffle
      (deck.closest('.quizcard-wrap') || deck).dispatchEvent(new CustomEvent('quizadvance'));
```

Then replace the bare reduced-motion early return (`:214`):

```ts
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
```

with one that leaves a single readable card rather than a frozen stack:

```ts
    // Reduced motion gets a meaningful static state (spec §10): one readable
    // question, not three stacked cards frozen mid-shuffle.
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      deck.classList.add('is-static');
      return;
    }
```

And add the matching rule to the copied styles:

```css
  .deck.is-static .deck-card[data-pos='back1'],
  .deck.is-static .deck-card[data-pos='back2'] { display: none; }
```

Finally, in `.deck`, change `margin: 6px auto 1.9rem;` to `margin: 6px auto;` — the old bottom margin cleared the shuffle's fling path inside a tall section; in a grid cell it just leaves a hole. The `overflow: visible` stays, so the fling still reads.

- [ ] **Step 6: Register both**

In `src/components/WorkMedia.astro`:

```astro
import LedgerCompass from './live/LedgerCompass.astro';
import LedgerDeck from './live/LedgerDeck.astro';

const REGISTRY: Record<string, any> = {
  TokensDiagram,
  ContrastAudit,
  NeutralityRules,
  ComposerSpine,
  AnchorDistribution,
  LedgerCompass,
  LedgerDeck,
};
```

- [ ] **Step 7: Verify the registry is now complete and the coupling is gone**

```bash
npm run build
grep -o "not built yet" dist/work/index.html | wc -l
grep -rn "quizadvance\|quizcard-wrap" src/components/live/
```

Expected: the first command prints **0** (the fallback no longer fires for any entry); the second prints **nothing** (no output) — every trace of the old event coupling is gone from the split components.

- [ ] **Step 8: Look at both, in both motion modes**

On `/work`, filter to `Ledger`:
- Entry 12's compass morphs on its own roughly every 3.4s, the verdict line withdraws and returns, and the shape flares on settle. It runs in the grid cell **and** independently in the hover preview — both instances are fine, the scripts use `querySelectorAll`.
- Entry 13's deck shuffles on its own beat; the top card flies out and lands at the back.
- Scroll them out of view and back: both stop and restart (IntersectionObserver).

Then enable reduced motion (Chrome DevTools → Rendering → Emulate CSS `prefers-reduced-motion: reduce`) and reload:
- The compass renders the Pragmatic Center shape, plotted and labelled, and does not move.
- The deck renders exactly **one** card, readable, with its answered dot marked.
- Neither is blank, and neither is a frozen mid-animation frame.

- [ ] **Step 9: Commit**

```bash
git add src/components/live src/components/WorkMedia.astro && git commit -m "Split the Ledger quiz into a self-driving compass and a question deck"
```

---

## Task 8: The case study

**Files:**
- Create: `src/data/cases.ts`, `src/components/case/CaseMasthead.astro`, `CaseMeta.astro`, `CaseSection.astro`, `Figure.astro`, `RuleTable.astro`, `ScoreTable.astro`, `WatchList.astro`, `src/pages/work/[slug].astro`

**Interfaces:**
- Produces: `type CaseStudy`; `export const cases: Record<string, CaseStudy>`; seven components all driven from `cases.ts`, so a second case study needs no new components (spec §7.1).

### ⚠ This task is blocked on copy that is not in the repo

Spec §7 specifies the case study's **structure** — seven bands, their titles, the meta row, the score numbers, the three figure filenames — but its **prose** lives in the prototype bundle `Jon Hoffman - Portfolio.html`, which is not in this repo and not in `~/Downloads` (gap 8).

Do not invent it. This case study makes specific claims about a real, live product; fabricated prose attributed to Jon's own work is worse than an unshipped page. **Before starting this task, get one of:**

1. the prototype file, and transcribe bands 1–7 verbatim; or
2. Jon's own copy for the seven bands.

Everything structural below is fully specified and can be built the moment the copy arrives. Tasks 1–7 and 9 do not depend on this task — the site ships without `/work/trip-composer` if the nav link and the flagship CTA are pointed at `/work` instead. Say so explicitly rather than shipping a half-written case study.

**Facts already verified, which the copy must not contradict:**

| Field | Value | Source |
|---|---|---|
| Role | Design, architecture, build | spec §7 |
| Surface | Composer, web and iOS | spec §7 |
| Status | Ceremony live — v2 behind a gate | spec §7 |
| Link | conciergeapp.vip | spec §7 |
| Chicago score | 1.17 → 4.00 | spec §7.5 |
| New York score | 1.00 → 3.00 | spec §7.5 |
| Sample size | over two hundred seeded runs | spec §7.5 |
| Band 3 split | 01 decision · 02 labour · 03 narrative | spec §7.3 |
| Figures | `composer-ceremony-cover.png`, `composer-day-spread.png`, `composer-closing-route.png` — **all three pending** | spec §7.2 |

- [ ] **Step 1: Confirm the copy source before writing anything**

```bash
ls -1 "$USERPROFILE/Downloads" | grep -i "portfolio\|hoffman" || echo "prototype not in Downloads"
```

If this prints nothing but `prototype not in Downloads`, and Jon has not supplied copy, **stop here and report the block.** Do not proceed to Step 2.

- [ ] **Step 2: Write `src/data/cases.ts`**

The schema below is complete; fill the `string` prose fields from the source confirmed in Step 1.

```ts
// Case-study content. Keyed by slug so /work/[slug] can take a second study
// without new components (spec §7.1).

export type Figure = { file: string; label: string; caption: string; pending: true };
export type Band = {
  tone: 'light' | 'dark';
  eyebrow: string;
  title: string;
  body: string[];              // one string per paragraph
  figures?: Figure[];
  ruleTable?: { heading: string; rows: { label: string; value: string }[] };
  scoreTable?: { heading: string; rows: { label: string; before: string; after: string }[]; note: string };
  watchList?: { risk: string; why: string }[];
  numbered?: { n: string; title: string; body: string }[];
};

export type CaseStudy = {
  slug: string;
  title: string;
  meta: { label: string; value: string; href?: string }[];
  bands: Band[];
  close: { body: string; href: string; label: string };
};

export const cases: Record<string, CaseStudy> = {
  'trip-composer': {
    slug: 'trip-composer',
    title: '',                 // ← from source. Gold H1, clamp(36px,5.6vw,80px), max-width 20ch
    meta: [
      { label: 'Role', value: 'Design, architecture, build' },
      { label: 'Surface', value: 'Composer, web and iOS' },
      { label: 'Status', value: 'Ceremony live — v2 behind a gate' },
      { label: 'Link', value: 'conciergeapp.vip', href: 'https://conciergeapp.vip' },
    ],
    bands: [
      {
        tone: 'light',
        eyebrow: 'Before',
        title: 'A status string and a list that grew.',
        body: [],              // ← from source
        figures: [
          { file: 'composer-ceremony-cover.png', label: 'Cover beat', caption: 'City line-art behind the title.', pending: true },
          { file: 'composer-day-spread.png', label: 'Day spread', caption: 'The rotating venue hero.', pending: true },
          { file: 'composer-closing-route.png', label: 'Closing beat', caption: 'The route drawing itself in.', pending: true },
        ],
      },
      {
        tone: 'dark',
        eyebrow: 'The voice',
        title: 'Rules, so it stays a person.',
        body: [],              // ← from source
        ruleTable: {
          heading: 'The voice rules',
          rows: [
            { label: 'Never used', value: '' },       // ← from source
            { label: 'Kept', value: '' },             // ← from source
            { label: 'Per day', value: '' },          // ← from source
            { label: 'Fallback', value: '' },         // ← from source
          ],
        },
      },
      {
        tone: 'light',
        eyebrow: 'The real problem',
        title: 'The trips were correct, and they were not good.',
        body: [],              // ← from source
        numbered: [
          { n: '01', title: 'Decision', body: '' },   // ← from source
          { n: '02', title: 'Labour', body: '' },     // ← from source
          { n: '03', title: 'Narrative', body: '' },  // ← from source
        ],
      },
      {
        tone: 'dark',
        eyebrow: 'What I kept, what I left',
        title: '',             // ← from source
        body: [],              // ← from source
        ruleTable: {
          heading: 'Kept / left behind',
          rows: [],            // ← from source, two columns rendered as kept vs left
        },
      },
      {
        tone: 'light',
        eyebrow: 'Proving it',
        title: '',             // ← from source
        body: [],              // ← from source
        scoreTable: {
          heading: 'Anchor spread, before and after',
          rows: [
            { label: 'Chicago', before: '1.17', after: '4.00' },
            { label: 'New York', before: '1.00', after: '3.00' },
          ],
          note: 'Over two hundred seeded runs.',
        },
      },
      {
        tone: 'dark',
        eyebrow: "What I'm watching",
        title: '',             // ← from source
        body: [],              // ← from source
        watchList: [],         // ← from source, three risks
      },
      {
        tone: 'light',
        eyebrow: 'Where it stands',
        title: '',             // ← from source
        body: [],              // ← from source
      },
    ],
    close: {
      body: '',                // ← from source
      href: 'https://conciergeapp.vip',
      label: 'conciergeapp.vip',
    },
  },
};
```

- [ ] **Step 3: Build the seven components**

Each is small and driven entirely from the data above. Build them in this order, checking each renders before moving on:

1. `CaseMasthead.astro` — props `{ title: string }`. Dark ground `#0f0f0f`, gold H1 at `clamp(36px, 5.6vw, 80px)`, `max-width: 20ch`, `letter-spacing: -0.03em`.
2. `CaseMeta.astro` — props `{ meta: CaseStudy['meta'] }`. Four-cell grid (`repeat(auto-fit, minmax(180px, 1fr))`), each cell a mono uppercase label over a value; the `Link` cell renders an `<a>` when `href` is set.
3. `CaseSection.astro` — props `{ tone: 'light' | 'dark' }`, takes a slot. Applies `class="section"` plus `tone--paper` for light and `tone--concierge` for dark, so the bands re-tone through the same mechanism as the cards (Task 1). This is the one place in the design that is still a full-width toned section (spec §4.2).
4. `Figure.astro` — props `{ figure: Figure }`. Renders the hatched `.shot-placeholder` treatment naming the file, with `label` above and `caption` below. All three figures are pending (spec §7.2) — a real capture is the right evidence for a live feature, so no recreation stands in.
5. `RuleTable.astro` — props `{ table: NonNullable<Band['ruleTable']> }`. Ruled two-column rows, mono labels in `--ink-3`, values in `--ink`.
6. `ScoreTable.astro` — props `{ table: NonNullable<Band['scoreTable']> }`. Three columns (label / before / after), before in `--ink-3`, after in `--accent`, note in mono below.
7. `WatchList.astro` — props `{ items: NonNullable<Band['watchList']> }`. Three ruled rows, risk in `--ink`, why in `--ink-2`.

- [ ] **Step 4: Create the route**

Create `src/pages/work/[slug].astro`:

```astro
---
import Base from '../../layouts/Base.astro';
import CaseMasthead from '../../components/case/CaseMasthead.astro';
import CaseMeta from '../../components/case/CaseMeta.astro';
import CaseSection from '../../components/case/CaseSection.astro';
import Figure from '../../components/case/Figure.astro';
import RuleTable from '../../components/case/RuleTable.astro';
import ScoreTable from '../../components/case/ScoreTable.astro';
import WatchList from '../../components/case/WatchList.astro';
import { cases } from '../../data/cases';

export function getStaticPaths() {
  return Object.values(cases).map((c) => ({ params: { slug: c.slug }, props: { study: c } }));
}

const { study } = Astro.props;
---

<Base title={`${study.title} — Jon Hoffman`}>
  <CaseMasthead title={study.title} />
  <CaseMeta meta={study.meta} />

  {study.bands.map((b) => (
    <CaseSection tone={b.tone}>
      <p class="eyebrow band__eyebrow">{b.eyebrow}</p>
      <h2 class="headline">{b.title}</h2>
      {b.body.map((p) => <p class="body band__p">{p}</p>)}
      {b.numbered && (
        <ol class="band__numbered">
          {b.numbered.map((n) => (
            <li><span class="band__n">{n.n}</span><strong>{n.title}</strong><span>{n.body}</span></li>
          ))}
        </ol>
      )}
      {b.ruleTable && <RuleTable table={b.ruleTable} />}
      {b.scoreTable && <ScoreTable table={b.scoreTable} />}
      {b.watchList && <WatchList items={b.watchList} />}
      {b.figures && (
        <div class="band__figures">
          {b.figures.map((f) => <Figure figure={f} />)}
        </div>
      )}
    </CaseSection>
  ))}

  <CaseSection tone="light">
    <p class="body">{study.close.body}</p>
    <p class="band__links">
      <a href={study.close.href} target="_blank" rel="noopener">{study.close.label}</a>
      <a href="/work">Back to the work index</a>
    </p>
  </CaseSection>
</Base>
```

- [ ] **Step 5: Verify the route builds and the numbers are right**

```bash
npm run build
test -f dist/work/trip-composer/index.html && echo "route built"
grep -o "1\.17\|4\.00\|1\.00\|3\.00\|two hundred seeded runs" dist/work/trip-composer/index.html | sort -u
```

Expected: `route built`, and the score values plus the sample-size phrase all present.

- [ ] **Step 6: Look at the page**

Open `/work/trip-composer`. Confirm: the masthead is dark with a gold H1; the meta row reads Role / Surface / Status / Link; the seven bands alternate light and dark; the three figures render as hatched placeholders naming their files; nav marks `Case study` with `aria-current`; "Back to the work index" returns to `/work`.

- [ ] **Step 7: Commit**

```bash
git add src/data/cases.ts src/components/case "src/pages/work/[slug].astro" && git commit -m "Add the trip-composer case study"
```

---

## Task 9: Cleanup

**Files:**
- Delete: eleven components (list below)
- Modify: `src/styles/global.css`, `public/assets/concierge/screens/SHOTS.md`, `public/assets/ledger/screens/SHOTS.md`

**Interfaces:**
- Consumes: everything. This task runs last because each deletion is only safe once its content has been harvested.

- [ ] **Step 1: Confirm nothing imports the eleven before deleting them**

```bash
grep -rn "ProofStrip\|WorkIntro\|About\|Contact\|ConciergeSpread\|ConciergeMap\|ConciergeBoards\|LedgerSpread\|LedgerFloor\|LedgerQuiz\|PhotographyShowcase" src/ --include=*.astro --include=*.ts
```

Expected: **no output**. Any hit is a dangling import — resolve it before deleting.

- [ ] **Step 2: Delete them**

```bash
git rm src/components/ProofStrip.astro src/components/WorkIntro.astro src/components/About.astro src/components/Contact.astro src/components/ConciergeSpread.astro src/components/ConciergeMap.astro src/components/ConciergeBoards.astro src/components/LedgerSpread.astro src/components/LedgerFloor.astro src/components/LedgerQuiz.astro src/components/PhotographyShowcase.astro
```

`public/assets/ledger/screens/ledger-capture.mp4` stays committed and unreferenced, per spec §6.4 — it is held for a future Ledger case study.

- [ ] **Step 3: Retire `--font-display` and the dead layout primitive**

Now that nothing references it, delete from `src/styles/global.css`:
- the `--font-display` declaration and its comment
- the `.showcase*` rule block (`.showcase`, `.showcase__content`, `.showcase__media`, `.showcase--reverse`, `.showcase--center`, `.showcase--vcenter`, and the `@media (max-width: 880px)` block that only contains `.showcase` rules)

Check first:

```bash
grep -rn -- "--font-display\|showcase" src/
```

Expected before deleting: hits **only** in `src/styles/global.css`. Then delete and re-run — expected: no output.

- [ ] **Step 4: Decide the fate of `.sheet`**

Spec §4.2 reparents the Ledger parchment sheet to `.tone--ledger .sheet`, but after the restructure nothing may use it — the Ledger home card is emerald with swatches, not a parchment document.

```bash
grep -rn 'class="[^"]*sheet' src/ --include=*.astro
```

If this prints nothing, delete the whole `.tone--ledger .sheet` rule block (about 45 lines) along with `--lg-serif`'s sheet usage — but **only if** `--lg-serif` is still used by `LedgerCompass` (it is, in two places from Task 7), in which case keep the token and delete only the sheet rules. If something does use `.sheet`, keep the block. State which branch you took.

- [ ] **Step 5: Sweep for every retired token**

```bash
grep -rn -- "--d-bg\|--d-panel\|--d-ink\|--d-soft\|--d-dim\|--d-hairline\|--d-accent\|--d-live\|--r-pill\|--font-display\|section--dark\|section--concierge\|section--ledger\|eyebrow--gold" src/
```

Expected: **no output**. This is the check spec §12.7 asks for.

- [ ] **Step 6: Append the six queued shots to the manifests**

To `public/assets/concierge/screens/SHOTS.md`, add a section. `trip-itinerary.png` is already listed there under "Web (high-res exports — Jon)" — do not duplicate it; add a note that it now feeds work-index entry 06.

```markdown
## Work index + case study queue (spec §9)

All six render as styled hatched placeholders until captured — the site is
complete and shippable without them.

| Filename | Screen | Feeds |
|---|---|---|
| `vibe-tagger.png` | tag chips + evidence popover | Work index, entry 04 |
| `curation-diff.png` | before/after ranked list | Work index, entry 05 |
| `trip-itinerary.png` | Calm / Balanced / Full pacing (already listed above) | Work index, entry 06 |
| `composer-ceremony-cover.png` | cover beat, city line-art behind the title | Case study, figure 1 |
| `composer-day-spread.png` | day spread, rotating venue hero | Case study, figure 2 |
| `composer-closing-route.png` | closing beat, route drawing in | Case study, figure 3 |
```

To `public/assets/ledger/screens/SHOTS.md`, add:

```markdown
## Not needed for the current site

- `floor.png` — still **Hold** (Jon is reworking the page). `ledger-capture.mp4`
  stays committed but unreferenced; the live compass recreation won the entry-12
  slot instead (spec §6.4). Both are held for a future Ledger case study.
- `ios-companion.png` — the Ledger iOS home card ships a placeholder **by
  design** until the app exists. The card's subject is that the work is
  unfinished; do not substitute a mockup.
```

- [ ] **Step 7: Full build and a walk through all three routes**

```bash
npm run build
```

Expected: exits 0. Then `npm run dev` and walk `/`, `/work`, `/work/trip-composer`:
- Console clean on all three.
- Nav `aria-current` moves correctly between them.
- Tab through each page end to end: focus is always visible, the skip link works, the work index's filters and toggle are reachable and operable by keyboard, and focusing an entry fills the preview.
- Re-check with reduced motion emulated: nothing animates, nothing is blank.
- Re-check at 375px: no horizontal scroll on any route.

- [ ] **Step 8: Commit and open the PR**

```bash
git add -A && git commit -m "Retire the single-scroll components and sweep the dead tokens"
```

```bash
git push -u origin feat/portfolio-restructure
```

---

## Self-review

Run this against the spec before handing off.

**Spec coverage.** §3 routes → Tasks 4, 5, 8. §3.1 copy correction ("in the index") → Task 4 Step 4. §4.1 tokens → Task 1. §4.2 retired tokens + tone demotion + sheet reparent → Tasks 1, 9. §4.3 type/radii/Spectral → Tasks 1, 2, 9. §4.4 contrast correction → Task 1 (verified values in Global Constraints). §5.1 hero → Task 4. §5.2 cards → Task 4. §6.1 controls → Task 5. §6.2 island + responsive → Task 5. §6.3 data model → Task 3. §6.4 sixteen entries → Task 3. §6.5 resolution order → Task 5. §7 case study → Task 8. §8 component inventory → Tasks 4–7, 9. §9 shot queue → Task 9 Step 6. §10 accessibility → distributed, checked in Task 9 Step 7. §11 non-goals → nothing here violates them. §12 build order → followed, with the one documented reorder (gap 1).

**Known deviations, all deliberate and flagged above:** data before home (gap 1); `alt` added to the media model (gap 6); nav mark swapped to black (gap 7); compass gets its own timer (gap 3); deck's reduced-motion state changed to one card (Task 7); `--lg-serif` introduced (gap 4); contrast figures recomputed (Global Constraints).

**Open items for Jon, not resolvable from the repo:**
1. The prototype bundle, or case-study copy — Task 8 is blocked without it.
2. `hello@jonhoffman.co` — confirm it is live before merge.
3. `LedgerSpread`'s welcome-overlay animation is being dropped with no home in the sixteen (gap 5). Confirm that is intended.
