// The composing ceremony's source data — the real Chicago trip, read from
// conciergeapp.vip/trips/158 on 2026-08-20. Day labels, concierge notes, venue
// names and times are verbatim from the live trip; nothing here is invented
// copy. Shape mirrors the product's own `day` object (day_number, label,
// concierge_note, anchor, orbits) so the recreated beats read the same fields
// their real counterparts do.
//
// COORDINATES ARE APPROXIMATE. The app stores a lat/lng per stop and the route
// is drawn from those; that endpoint is not readable from here, so these are
// real published positions for the landmarks and best-known block positions for
// the restaurants. The route's *shape* — the orthogonal H-then-V hops between
// Mercator-projected stops — is the mechanism being shown, and it survives a
// hundred metres of drift. Swap in the stored values if they ever come to hand.

export type Stop = {
  venue: string;
  time: string;   // 24h, as the product stores it
  lat: number;
  lng: number;
};

export type CeremonyDay = {
  n: number;
  label: string;
  /** The AI's per-day note. ≤25 words or the product falls back to a template. */
  note: string;
  neighborhood: string;
  stops: Stop[];
};

export const trip = {
  name: 'Chicago — Deep Dish & Architecture',
  city: 'Chicago',
  dates: 'Mon, Jul 13 – Thu, Jul 16',
  /** Longhand, as `formatLonghandDate` renders it in the real ceremony. */
  drafted: 'the thirteenth of July',
  saveCount: 19,
};

export const days: CeremonyDay[] = [
  {
    n: 1,
    label: 'Arrive & Head North — Lincoln Park Morning',
    note: 'Built around Lincoln Park — your saves cluster naturally this far north',
    neighborhood: 'Lincoln Park',
    stops: [
      { venue: 'Brü Chicago',     time: '08:00', lat: 41.9280, lng: -87.6440 },
      { venue: 'Lincoln Park Zoo', time: '10:00', lat: 41.9217, lng: -87.6337 },
    ],
  },
  {
    n: 2,
    label: 'Fulton River District — Riverside Lunch & Evening Dining',
    note: 'Kept to a tight half-mile Fulton River corridor — all three saves cluster here',
    neighborhood: 'Fulton River District',
    stops: [
      { venue: 'Porter Kitchen & Deck', time: '12:00', lat: 41.8869, lng: -87.6395 },
      { venue: 'Alla Vita',             time: '16:30', lat: 41.8843, lng: -87.6470 },
      { venue: 'La Serre',              time: '20:00', lat: 41.8845, lng: -87.6485 },
    ],
  },
  {
    n: 3,
    label: 'Museum Campus Morning, Girl & the Goat Evening',
    note: 'Anchored on Museum Campus in the morning, dinner pulls you back to Fulton Market',
    neighborhood: 'Museum Campus',
    stops: [
      { venue: 'Shedd Aquarium',  time: '09:00', lat: 41.8676, lng: -87.6140 },
      { venue: 'Girl & The Goat', time: '19:00', lat: 41.8843, lng: -87.6519 },
    ],
  },
  {
    n: 4,
    label: 'Loop, Architecture & Near North Side — Full Send',
    note: 'Packed the Loop and Near North tight — late departure means you keep the whole night',
    neighborhood: 'the Loop',
    stops: [
      { venue: 'Holy Bagels CO',                time: '07:30', lat: 41.8905, lng: -87.6300 },
      { venue: 'Millennium Park (The Bean)',    time: '09:00', lat: 41.8827, lng: -87.6233 },
      { venue: 'Art Institute of Chicago',      time: '11:00', lat: 41.8796, lng: -87.6237 },
      { venue: "Pizano's Pizza & Pasta",        time: '12:30', lat: 41.8940, lng: -87.6283 },
      { venue: 'Chicago Architecture Center',   time: '14:00', lat: 41.8879, lng: -87.6231 },
      { venue: 'Navy Pier',                     time: '16:30', lat: 41.8917, lng: -87.6086 },
      { venue: 'Il Porcellino',                 time: '19:00', lat: 41.8901, lng: -87.6300 },
    ],
  },
];

/** Every stop in day/time order — the closing route's input. 14 real venues;
 *  the trip's other 5 "stops" are unfilled meal suggestions with no coordinate,
 *  which is why the trip card reads 19 and the route draws 14. */
export const allStops: Stop[] = days.flatMap((d) => d.stops);

export const dayCount = days.length;
export const venueCount = allStops.length;
/** Reservable venues, excluding the two civic stops that take no booking. */
export const reservationCount = 12;

export function formatTime(hhmm: string): string {
  const [hh, mm] = hhmm.split(':');
  const h24 = Number(hh);
  const suffix = h24 >= 12 ? 'PM' : 'AM';
  return `${h24 % 12 || 12}:${mm} ${suffix}`;
}

// ---- Projection, ported from packages/shared/utils/geoProject.js ------------
// Both axes are projected in the same radian space — x is longitude in radians,
// y is the Mercator latitude term — so a degree east and a degree north carry
// equal magnitude and the grid keeps its true proportions before framing. The
// product's comment records that a naive mix of raw longitude and Mercator
// latitude squashed the map; this is the fix, carried over unchanged.
const DEG2RAD = Math.PI / 180;

function projectMercator(p: { lat: number; lng: number }) {
  return {
    x: p.lng * DEG2RAD,
    y: Math.log(Math.tan(Math.PI / 4 + (p.lat * DEG2RAD) / 2)),
  };
}

/** Contain-fit the stops to the viewport, centred, then multiply by `zoom` so
 *  the route bleeds off the edges. Y is flipped so north is up. */
export function frameToPoints(
  points: { lat: number; lng: number }[],
  { width, height, zoom = 1 }: { width: number; height: number; zoom?: number },
) {
  const projected = points.map(projectMercator);
  const xs = projected.map((p) => p.x);
  const ys = projected.map((p) => p.y);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const bw = maxX - minX;
  const bh = maxY - minY;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;

  const fit = bw <= 0 && bh <= 0 ? 1 : Math.min(bw > 0 ? width / bw : Infinity, bh > 0 ? height / bh : Infinity);
  const scale = fit * zoom;

  return projected.map((p) => ({
    x: width / 2 + (p.x - cx) * scale,
    y: height / 2 - (p.y - cy) * scale, // flip: north is up
  }));
}

// ---- Orthogonal route, ported from packages/shared/utils/orthogonalRoute.js -
// Each hop draws horizontal-then-vertical, so every bend is 90° and echoes the
// street grid. Zero-length segments are dropped so the path carries no
// redundant commands.
function n(v: number): string {
  return String(Number(v.toFixed(2)));
}

export function orthogonalPath(points: { x: number; y: number }[]) {
  if (!points.length) return { d: '', nodes: [] as { x: number; y: number }[] };
  let prev = points[0];
  let d = `M ${n(prev.x)} ${n(prev.y)}`;
  for (let i = 1; i < points.length; i++) {
    const cur = points[i];
    if (n(cur.x) !== n(prev.x)) d += ` H ${n(cur.x)}`;
    if (n(cur.y) !== n(prev.y)) d += ` V ${n(cur.y)}`;
    prev = cur;
  }
  return { d, nodes: points };
}
