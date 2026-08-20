# Concierge screenshots — shot list

Drop high-res exports into this folder using these exact filenames, then run `npm run shots`
to build the `.webp` the components actually load. Capture in **dark mode** (the signature
look), at **2× / retina**, with real content, nothing hidden.

The raw `.png`/`.jpg` export is gitignored — commit only the generated `.webp`. Phone-frame
screens render at 272 CSS px, so `npm run shots` caps them at 816 (3×); a full-size export
behind that frame is ~30× the bytes for no visible gain.

## Web (high-res exports — Jon)
| Filename | Screen | Why it's in |
|---|---|---|
| `map-chicago.png`      | `/trips` → the **Chicago trip card** (gold SVG street map, "Day 3 of 3" foil pill) | Hero of the **map** beat — the custom vector map decision |
| `boards-index.png`     | `/boards` → the **boards grid** (collage tiles, "✦ Ready to compose →", HALF MOON foil card) | Hero of the **boards** beat — saving-as-curating |
| `board-detail.png`     | Open a board → **Cards** view (venue photo collage, Gallery/List/Cards tabs, Share) | Supporting — a board up close |
| `trip-itinerary.png`   | `/trips/158` → the **itinerary** (Calm/Balanced/Full pace, "Up next · in 23 min" countdown, per-day narrative) | Supporting — the concierge-voice planning |

## Mobile (Jon provides)
| Filename | Screen |
|---|---|
| `map-chicago-mobile.png`    | The trip card / map on mobile |
| `boards-index-mobile.png`   | Boards grid on mobile |
| `trip-itinerary-mobile.png` | Itinerary on mobile |

(Add more if a particular state shows the design off better — just note the filename here.)

## In use
| Filename | Screen | Where |
|---|---|---|
| `welcome-mobile.webp` / `welcome-mobile.mp4` | Welcome/auth screen (gold tie mark over the hand-drawn street-map texture) | Flagship spread, "Vibe, made tangible" — looping video, pulled from a screen recording; the `.webp` is its poster frame |
| `map-chicago-mobile.webp` | Native app screenshot — the "Chicago, composed" AI trip-planning screen over the gold street-grid map, captured at 1179×2379 | Map beat, "A map I drew, not embedded" — genuine mobile-app capture (Jon's own screenshot, not a browser session) |
| `boards-index-mobile.webp` | Native app screenshot — a board's Cards view, real photo-collage tiles (TARY, Girl & The Goat, Aba, etc.), captured at 1179×2379 | Boards beat, "Saving as curating" — genuine mobile-app capture |

Earlier `map-chicago.png` attempt (a trip-summary page capture, from a browser session) was rejected — it was a route/connection diagram, not a street map. Also tried pulling the map art directly from the web app's city-cover API (`conciergeapp.vip/api/cities/cover?city=...`) — real and dense enough, but Jon's own native-app screenshot (above) is better: same map, plus real app chrome, and it's genuinely mobile-sourced rather than a desktop browser session.

## Work index queue (spec §9)

**Amended 2026-08-20.** The three `composer-*` case-study figures are struck from
this queue: they are live recreations now, not captures (spec §7.2). The trip id
here was `/trips/135`, which 404s — the live Chicago trip is `/trips/158`.

Note that `trip-itinerary.png` is blocked on the same problem that killed the
case-study captures: no venue on this trip carries a photo, so the screen renders
its no-photo fallback and a capture is grey tiles. Either drop photos onto the
venues first, or recreate the pacing dial the way the ceremony beats were done —
`packages/web/src/components/trip/PacingDial.jsx` is 73 lines. Do not click the
dial on a live trip to stage a shot: it POSTs to `/api/trips/:id/days/:dayId/repace`
and rewrites the day.

The rest render as styled hatched placeholders until captured — the site is
complete and shippable without them.

| Filename | Screen | Feeds |
|---|---|---|
| `vibe-tagger.png` | tag chips + evidence popover | Work index, entry 04 |
| `curation-diff.png` | before/after ranked list | Work index, entry 05 |
| `trip-itinerary.png` | Calm / Balanced / Full pacing (already listed above) | Work index, entry 06 |
