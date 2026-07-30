# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Jon Hoffman's personal portfolio — a **single-page Astro site** positioning Jon as a "designer who ships." The site's own craft (speed, type, motion, accessibility) is itself the portfolio piece, so quality of execution here is the deliverable, not packaging around it.

## Working norms

Be direct. If you see a flaw in the user's reasoning — a wrong framing, a contradiction with prior decisions, an under-considered tradeoff — name it plainly. No softening preambles, no sycophancy, no agreement-shaped responses to save tokens. Pushback is the value; the user has explicitly asked for it.

## Commands

```bash
npm run dev        # Astro dev server on port 4321
npm run build      # Static build to dist/
npm run preview    # Serve the built output
npm run shots      # Optimize photography stills (python scripts/optimize-shots.py)
npm run video      # Optimize video assets (bash scripts/optimize-video.sh)
```

There is no test suite and no CI in this repo. "Verified" here means built, loaded in a browser, and looked at — say so honestly rather than implying a check that doesn't exist.

## Document hierarchy — read this before changing anything visual

Several docs describe this site and they do **not** carry equal weight. In order:

1. **`BUILD-BRIEF.md`** — the decisions, and the source of truth for the build.
2. **The prototype bundle** (`C:\Users\Shott\Downloads\design_handoff_portfolio\`) — `README.md` for exhaustive visual detail (tokens, type scale, motion curves), `VERIFIED-CONTENT.md` for factual copy.
3. **`design-handoff.md`** — the original design brief. Superseded input, kept for provenance.

Conflict rules: where the brief and the prototype README disagree, **the brief wins** (it reflects later decisions). Where content claims disagree, **VERIFIED-CONTENT wins**. Do not treat `design-handoff.md` as current.

## Architecture

Astro 5, static-first, **hand-written CSS** — no Tailwind, no component framework, no UI library. Interactivity is a sliver of vanilla JS and tiny Astro islands, used only for: the splash zoom, IntersectionObserver scroll reveals, parallax, and the Photography carousel.

```
src/
  pages/index.astro      # the entire site — one page
  layouts/Base.astro
  components/            # one .astro per section
  styles/global.css      # ALL design tokens live here
```

Each project showcased on the site has its own palette namespace in `global.css`, mirroring that project's real tokens: `--cg-*` (Concierge, luxury editorial), `--lg-*` (Ledger, "Town Hall"). When a source project's palette changes, these are the copies that drift — check them against the real repo rather than assuming.

## Key constraints

**Never ship the prototype runtime.** The `.dc.html` files and `support.js` / dc-runtime are **visual reference only**. Their look and motion get rebuilt natively. Shipping the runtime is a hard no.

**Content defaults to visible.** JS may only hide content *after* confirming it is running. Never strand content at `opacity: 0` — a JS failure must degrade to readable, not blank.

**`prefers-reduced-motion` needs a full path**, not a partial one: it disables the splash zoom, parallax, scroll reveals, and carousel auto-advance.

**Performance and accessibility are the argument.** Target ~100 Lighthouse: preload fonts, lazy-load all imagery, ship minimal JS. Semantic landmarks, keyboard-operable carousel and entry, visible focus states. Regressions here undercut the site's entire claim.

Fonts are Google-hosted: **Spectral** (display serif), **Hanken Grotesk** (sans), **JetBrains Mono** (mono).

## Git workflow

Unlike the other repos in this account, Portfolio has **no `develop` branch** — `main` is the only long-lived branch and is the default. Branch off `main` as `<type>/<short-description>` and PR back to `main`.

Never use `--no-verify` or `--force`.

## Deployment

Static output deploys to Vercel or Netlify. There is no backend, no database, and no environment configuration.
