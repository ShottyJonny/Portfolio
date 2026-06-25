# Portfolio — Build Brief (source of truth for the Astro build)

**Owner:** Jon Hoffman · **Date:** 2026-06-24
**This doc = the decisions.** For exhaustive visual detail (tokens, type scale, motion curves, screen-by-screen markup), the design reference is the prototype bundle:
`C:\Users\Shott\Downloads\design_handoff_portfolio\` → `README.md` (prototype spec) + `VERIFIED-CONTENT.md` (real, repo-checked facts).
Where this brief and the prototype README disagree, **this brief wins** (it reflects later decisions). Where content and the README disagree, **VERIFIED-CONTENT wins**.

---

## 1. What we're building
A single-page personal portfolio positioning Jon as a **"designer who ships"** — one person who designs *and* builds real, live products. Audience: both clients and employers (credibility-first), so content is **layered** — a fast confident hook up top, real depth underneath. The portfolio site's own craft (speed, type, motion, a11y) is itself the strongest portfolio piece.

## 2. The concept (keep)
A full-height **vertical split**: **dark-left = "HOW IT WORKS"** (mechanism/purpose), **light-right = "HOW IT LOOKS"** (surface/design), divided by a thin **gold seam**. Opens on a **splash** (cloud mark + "Jon Hoffman" + "Developer | Designer") that **zooms into the seam** to reveal the split. A floating cloud monogram on the seam replays the intro.

**Key reframe (decided):** the dark column is **purpose + principle, not a spec sheet.** "How it works" means *what is this built to do, and why does it work that way* — told at the level of intent, with technical proof as supporting evidence (not the headline). The constant eyebrow is `— HOW IT WORKS`; only the lead-in flexes per project.

## 3. Tech & deploy (decided)
- **Astro** (static-first). Hand-written CSS; a sliver of vanilla JS / tiny Astro islands for: splash zoom, scroll reveals (IntersectionObserver), parallax, and the Photography carousel.
- **Do NOT ship the dc-runtime / `support.js`.** Rebuild the prototype's look + motion natively. The `.dc.html` files are visual reference only.
- Deploy static to **Vercel or Netlify**. Fonts via Google Fonts: **Spectral** (display serif), **Hanken Grotesk** (sans), **JetBrains Mono** (mono).
- **Performance is proof:** target ~100 Lighthouse — preload fonts, lazy-load all imagery, ship minimal JS.
- **Accessibility is proof** (we ship a11y-tested civic software): semantic landmarks, keyboard-operable carousel + entry, visible focus, full `prefers-reduced-motion` path (disable splash zoom, parallax, reveals, carousel auto-advance). **Content defaults to visible**; JS only hides it once confirmed running — never strand content at `opacity:0`.

## 4. Page order
`Splash → A. Intro → B. Concierge → C. Ledger → D. Photography → E. Close`
(Descending weight: Concierge ~50% / Ledger ~35% / Photography ~15%.) Jon's **photography threads between sections as ambient texture** — his eye felt throughout — independent of the dedicated Photography spread. *(Order is easy to change; flag if you'd rather Photography sit between Concierge and Ledger as a palette cleanser.)*

## 5. Sections

### A. Intro spread (teaches the rule)
- Left (dark): eyebrow `ENGINEERING — HOW IT WORKS` (gold) → **"Under the hood."** → "The logic, the data, and the AI that decide what you see — and when."
- Right (light): eyebrow `DESIGN — HOW IT LOOKS` (terracotta) → **"On the surface."** → "The presentation and the systems people actually feel — pixel, type, and motion."

### B. Concierge & Co — flagship, BOTH HALVES, deepest
*Real facts: VERIFIED-CONTENT §1.* Two-tier on the dark side (skimmer → engineer):
- **Left / dark — tier 1 (purpose):** eyebrow `THE INTELLIGENCE — HOW IT WORKS` → headline ~**"Built to ignore the tourist traps."** → conceptual how: reads the *vibe* of a request → tags places honestly from real reviews (willing to be critical) → **culls the famous-but-mediocre** → ranks so a beloved neighborhood spot beats a hyped 4-review place.
- **Left / dark — tier 2 (plumbing):** the real pipeline as numbered cards — **Pull & tag** (Google Places + heuristic + Claude Haiku tagger w/ confidence + evidence) → **Honest curation** (LLM names the local canon, excludes tourist traps; **count-parity guarantee**) → **Bayesian re-rank** (weighted rating + trending velocity + For-You boost) → **Book & Pro** (reservations, Stripe). Stack chips: `Node/Express · SQLite · Claude Haiku · Stripe · Google Places · PostHog`. Engineering-judgment detail: reactive-only caching to respect Google ToS. Quiet proof: *Live on web + iOS (App Store).*
- **Right / light — presentation:** real **luxury-editorial** palette — gold `#e0c882` on near-black `#0f0f0f`, Cormorant Garamond display. Product card (vibe tag pills, calm reserve flow). **Swap in real conciergeapp.vip screenshots.**

### C. Ledger — design-only, PURPOSE/PRINCIPLES (no plumbing, no engineering claims)
*Real facts: VERIFIED-CONTENT §2.* Jon owned **identity + design system**, not the backend.
- **Left / dark — principles:** eyebrow `THE PRINCIPLES — HOW IT WORKS` → headline ~**"Trust is a design decision."** → the how: **usable by everyone** (WCAG AA tuned to the pixel — a brass tone literally *rejected* for failing contrast at small sizes) · **neutral by construction** (party/spectrum colors never UI chrome, never the only signal; the action color is never a persuasion color) · clarity under heavy constraint. No stack chips.
- **Right / light — identity:** the real **"Town Hall"** palette (dark-first) — Emerald `#02221E`, Antique Brass `#c79a3f`, Parchment `#efe5cf` (full token set in VERIFIED §2.1). Chevron mark, sample components. Quiet proof: *Identity & design system · ledger.vote.* **Swap in real ledger.vote screenshots.**

### D. Photography — compact BOTH HALVES, engineering highlighted
*Real facts: VERIFIED-CONTENT (Photography is a real e-commerce build).*
- **Left / dark — the plumbing:** eyebrow `THE BUILD — HOW IT WORKS` → headline ~**"A real storefront, not a gallery plugin."** → Stripe checkout via **serverless functions + webhooks**, **Supabase** order history, installable **offline PWA**, print sizes auto-recommended from each image's **aspect ratio**. Chips: `React/TS · Stripe · Supabase · Netlify Functions · PWA`.
- **Right / light — a photo carousel:** a tasteful, swipeable/auto-advancing **carousel of Jon's photographs** (assets in `assets/photography/`: among-giants, never-sleeps, gold-rust, forever-dancing, path-enchantment, urban-sisyphus). Lazy-loaded, keyboard-accessible, **frozen under `prefers-reduced-motion`** (manual controls only). Quiet proof: *Live at jonhoffmanphotography.com.*

### E. Close
Cloud monogram → line "**Engineered to work. *Designed to be felt.* One person, both halves.**" → big mailto **hello@jonhoffman.co** → footer. Add **live links** to all three products (conciergeapp.vip, App Store, ledger.vote, jonhoffmanphotography.com) — the click-through proof of "ships."

## 6. Mobile (decided: HYBRID)
Literal side-by-side is impossible <880px. So: **open mobile with one full-bleed "both halves" hero** (dark-top / light-bottom split by a short **horizontal** gold seam; the splash zooms into that horizontal seam) to *teach* the concept, **then let project sections stack as dark/light bands** once the metaphor has landed. Each project spread on mobile = dark block then light block, in source order. Astro makes this responsive divergence cheap.

## 7. Design tokens (summary — full set in prototype README §Design Tokens)
- **Portfolio shell — dark column:** bg `#0d0f15`, panel `#14171f`, ink `#f5f3ee`, accent **gold `#e8b14c`**. **Light column:** bg `#f7f4ee`, panel `#fff`, ink `#1a1714`, accent **terracotta `#b4552f`**.
- **Project palettes (used inside each project's cards):** Concierge gold `#e0c882`/near-black `#0f0f0f`; Ledger emerald `#02221E`/brass `#c79a3f`/parchment `#efe5cf`.
- Type: Spectral 200/300 display · Hanken 400/500/600 body · JetBrains Mono labels. Radii: cards 14 / steps 9 / chips 6 / pills 99. Motion: reveal `.85s cubic-bezier(.22,.61,.36,1)`; splash `scale(13)`; parallax factor `.045`.

## 8. Open items / assets to produce
- [ ] **Real screenshots** — conciergeapp.vip, ledger.vote, jonhoffmanphotography.com (replace all invented UI "studies").
- [ ] Photography carousel image set (have 6 in bundle; confirm final selection/order).
- [ ] App Store link for Concierge; confirm exact live URLs for CTAs.
- [ ] Final copy pass on headlines (current ones are direction, not final).
- Logos available in `assets/` (cloud marks, Ledger chevron, Concierge marks).
