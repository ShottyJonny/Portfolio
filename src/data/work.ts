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



