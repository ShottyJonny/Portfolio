# Ledger screenshots — shot list

Drop high-res exports into this folder using these exact filenames, then run `npm run shots`
to build the `.webp` the components actually load. Capture in **dark mode** (the signature
look), at **2× / retina**, with real content, nothing hidden.

The raw `.png`/`.jpg` export is gitignored — commit only the generated `.webp`. Phone-frame
screens render at 272 CSS px, so `npm run shots` caps them at 816 (3×); a full-size export
behind that frame is ~30× the bytes for no visible gain.

## Open
| Filename | Screen | Why it's in | Status |
|---|---|---|---|
| `floor.png` | The Floor dashboard — "Your Lens" compass strip, "What's On The Ballot", "What's Going On" live polls | The Floor beat — one home base for values + ballot + polls | **Hold** — Jon is reworking this page; do not capture until it's settled |

## Candidates found while exploring (not yet built)
- The quiz-results "ceremony" — a 7-step full-screen reveal overlay at `/quiz/results` (click "Rewatch ceremony"): identity reveal → split-screen "what this means" → animated 4-axis diamond building itself → axis sliders → core-beliefs charter → notable historical figures → modern-context + "Ask Vera". Genuinely excellent, worth its own showcase beat.
- "Your Lens" 4-axis compass (Economic / National Identity / Authority & Freedom / Social & Cultural), diamond visualization with gradient-colored points — appears on both the dashboard and quiz results.
- Ask Vera (AI issue-explainer chat) — not yet explored in depth.
- Live Polls page — not yet explored in depth.

## Not needed for the current site

- `floor.png` — still **Hold** (Jon is reworking the page). `ledger-capture.mp4`
  stays committed but unreferenced; the live compass recreation won the entry-12
  slot instead (spec §6.4). Both are held for a future Ledger case study.
- `ios-companion.png` — the Ledger iOS home card ships a placeholder **by
  design** until the app exists. The card's subject is that the work is
  unfinished; do not substitute a mockup.
