# Design Portfolio — Handoff for Claude Design

**Prepared:** 2026-06-24
**For:** Jon Hoffman (`jonhoffmanbusiness@gmail.com`)
**Purpose:** Everything needed to begin the *visual/UX design* of a personal web-design portfolio. This brief captures the decisions already made and clearly marks what is still open for design. You should not need to re-interview the client to start.

---

## 1. One-line brief

Design a personal portfolio website for **Jon Hoffman**, a **designer who ships** — someone who both designs *and* builds real, live products end-to-end. The site features **three** projects as case studies. The portfolio site is itself the single strongest portfolio piece, so its craft (type, spacing, motion, performance, responsiveness, accessibility) is part of the deliverable, not just a frame around the work.

---

## 2. Decided — do not relitigate

These were settled with the client. Treat them as fixed constraints.

| Decision | Value |
|---|---|
| **Audience** | Both potential **clients** (skim, want to trust fast) and **employers/peers** (read closely, want to see thinking). "Credibility-first." |
| **Positioning** | **"Designer who ships."** Within ~5 seconds a visitor should conclude: *this person designs AND builds real, working products.* Show UI craft **and** proof-of-shipping (live links, real usage). Some build/system detail is welcome — not just pretty screens. |
| **Content depth** | **Layered.** A fast, confident summary up top (problem → solution → outcome + hero visual) with deeper process/system detail below for those who scroll. This is how we serve both audiences at once. |
| **Project weighting** | **Concierge & Co ≈ 50%**, **Ledger ≈ 35%**, **Photography ≈ 15%** of presence/real estate. Concierge is the flagship; Photography gets the tightest, most curated treatment. |
| **Number of projects** | Three. Curation over volume. Do not pad. |

---

## 3. The three projects (content backbone)

> Each is a **real, shipped product the client designed *and* built**. That end-to-end reality is the whole point of the portfolio — lean into it.

### 3.1 Concierge & Co — FLAGSHIP (~50%)
- **What it is:** A venue/event discovery product with "vibe tags," search, reservations, and a paid **Pro tier**. Cross-platform: **web + mobile**.
- **Stack (for "designer who ships" proof):** React web (Vite), React Native / Expo mobile, Node backend, deployed on Railway, PostHog analytics. Has a logo ("tie logo").
- **Why it leads:** It's the most complete demonstration of the positioning — designed and shipped a **monetized, cross-platform** product with a real backend and analytics.
- **Live status:** Live and visible. **Web URL:** `https://conciergeapp.vip`. **`[CONFIRM]` mobile** — App Store / Google Play / TestFlight link or status: ____.
- **Emphasize:** breadth (web + mobile + backend), the product-thinking behind vibe tags, the Pro/monetization layer, real analytics.
- **Source on disk:** `C:\Users\Shott\Concierge`

### 3.2 Ledger — STRONG SECOND (~35%)
- **What it is:** A civic-tech app — personalized federal **ballot research**, an **adaptive political-values quiz**, and **AI-assisted issue explanation**. Non-partisan by design.
- **Stack:** Next.js 16, React 19, Supabase, Anthropic (chat/explain), FEC election data, Mapbox. A real **design system** (green "civic" UI, **gold reserved for actions**, red/blue restricted to spectrum framing and never implying endorsement). **Accessibility tested in CI.** A native iOS companion exists.
- **Why it's strong:** The most **systems-driven, design-system-mature** project. Great for showing rigor, constraints (neutrality), and accessibility discipline.
- **Live status:** **Web is LIVE at `ledger.vote`.** The **native iOS app is still in development (not shipped)** — frame it as in-progress, not as a live link.
- **Emphasize:** the design system and its rules, the neutrality/constraint problem, accessibility posture, AI-assisted explanations.
- **Source on disk:** `C:\Users\Shott\Ledger` (web) and `C:\Users\Shott\ledger-ios` (iOS, in progress)

### 3.3 Photography — TIGHT SHOWCASE (~15%)
- **What it is:** "Jon Hoffman Photography" — a React/TS print-selling site: Stripe checkout, curated collections, dark/light theme, PWA, cart.
- **Known weak spot (client's words):** the *weakest link* — but note it's a **complete e-commerce build**; the weakness is as a *design showcase*, not as a product. Design's job here is to make a tight, confident, visual-led treatment that doesn't expose thinness. Let the **photography itself** carry the visuals; keep copy minimal.
- **Live status:** **Live** (Netlify). **URL:** `https://jonhoffmanphotography.com`.
- **Emphasize:** clean commerce UX, the imagery, the personal/maker angle. Keep it short — one strong hero, a few screens, a sentence or two.
- **Source on disk:** `C:\Users\Shott\Photography-main`

---

## 4. Proposed information architecture (baseline — refine freely)

This is a sensible starting structure, not a mandate. Adjust to serve the design.

- **Home / work index** — positioning line + curated entry to the three case studies. The home page may *be* the work index. Concierge gets the most prominent slot; Photography the smallest.
- **Case study pages** (×3) — the layered anatomy below.
- **About** — short. Background, approach, that he designs *and* builds. Builds trust.
- **Contact** — email + obvious "hire / reach me" path.

**Case-study anatomy (the layered pattern):**
1. **Hook** — what it is + his role, in 1–2 sentences, with a hero visual and a **live link**.
2. **Context** — problem, who it's for, role, timeline, tools.
3. **Process** *(the depth layer)* — research, wireframes, iterations, **directions rejected** (showing the messy middle is what separates strong from generic).
4. **Solution** — key screens, the design system (type/color/components), notable interactions.
5. **Outcome** — results/metrics if any; what shipped; what he learned.

Scale each case study to its weighting (§2): Concierge full depth, Ledger strong, Photography compressed.

---

## 5. Brand & visual direction (mostly OPEN — your call)

The portfolio needs **its own neutral identity** that lets three very different project aesthetics coexist without clashing. Each project already has a distinct look:
- **Concierge** — its own brand + "tie logo."
- **Ledger** — green civic system, gold-for-actions, restrained.
- **Photography** — photographic, dark/light, image-forward.

The portfolio shell should be a calm, confident container (likely a restrained type-and-space-led system) that frames these without competing. **Specific art direction, type system, color, motion, and layout are yours to define.** Eat-our-own-dog-food on **accessibility** (the client ships a11y-tested civic software — the portfolio should match that standard).

---

## 6. Technical direction (recommendation — open)

Given the "designer who ships" positioning, a **custom-coded build is on-brand and recommended** (the site itself becomes proof of skill) over a no-code tool. A static-first stack (e.g. Astro, or Next.js — he already works in Next) hosted on Vercel/Netlify fits. Final stack is open; confirm with client before building.

---

## 7. Assets

**Available now:**
- Three **live sites** to screenshot/record — Concierge (`https://conciergeapp.vip`), Ledger (`https://ledger.vote`), Photography (`https://jonhoffmanphotography.com`).
- Source repos on disk for any system/detail captures (see each project's path).
- Existing logos (Concierge "tie logo"; Ledger civic mark; Photography wordmark).

**Likely needs producing:**
- Polished, **in-context device mockups** (browser/phone frames, real usage shots).
- **Case-study narrative copy** (the repos have product detail but not portfolio-voice writeups).
- A short **About** bio and a personal photo (optional).

---

## 8. Open questions for Claude Design to resolve

1. Overall art direction & mood for the portfolio shell (and how it coexists with three project brands).
2. Type system, color, spacing scale, motion language.
3. Home layout: single-scroll index vs. distinct pages; how the 50/35/15 weighting reads visually.
4. How to frame Photography so its lighter treatment feels intentional, not thin.
5. Light/dark support for the portfolio itself.
6. How much build/system detail to surface (architecture notes, live links, "view source") to sell "designer who ships" without turning it into an engineering doc.
7. Contact/conversion treatment (form vs. mailto vs. booking).

---

## 9. Confirm-before-build checklist

- [x] Concierge live web URL — `https://conciergeapp.vip`
- [ ] Concierge **mobile** store/TestFlight status (still needed)
- [x] Photography live URL — `https://jonhoffmanphotography.com`
- [ ] Confirm Ledger iOS = in development (web live at ledger.vote)
- [ ] Preferred domain for the portfolio (e.g. `jonhoffman.design`?)
- [x] Final build stack — **Astro** (static-first; ~zero JS + vanilla JS for splash/parallax/reveals; deploy static to Vercel/Netlify; rebuild the prototype's visuals/motion natively, do NOT ship the dc-runtime)
- [ ] Any existing personal brand/logo/colors for "Jon Hoffman" the designer (vs. the individual products)
