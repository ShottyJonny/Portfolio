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

## Work index queue (spec §9) — empty

**Amended 2026-08-20. Nothing on the work index is waiting on a capture.**

All six queued shots are struck. The three `composer-*` case-study figures and
`trip-itinerary.png`, `vibe-tagger.png` and `curation-diff.png` are live
recreations now — `ComposerCover`, `ComposerDaySpread`, `ComposerClosing`,
`TripPacing`, `VibeEvidence` and `CurationDiff` under `src/components/live/`.
See spec §7.2, §6.4.1 and §6.4.2.

Two things worth keeping, since both cost real time to find:

- **The trip id in this file was `/trips/135`, which 404s.** The live Chicago
  trip is `/trips/158`.
- **No venue on that trip carries a photo.** Any screen built on venue imagery —
  the itinerary, the ceremony's day spread — renders its no-photo fallback, so a
  capture is a column of grey tiles. Drop photos onto the venues before
  attempting any of those shots.

**Do not click the pacing dial on a live trip to stage a shot.** It POSTs to
`/api/trips/:id/days/:dayId/repace` and rewrites the day.

`ios-companion.png` still stands, and stays a placeholder by design until the
Ledger iOS app exists — that card's subject is that the work is unfinished.
