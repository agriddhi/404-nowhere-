/**
 * Deterministic seed derived from the visitor's broken path.
 * Same URL -> same journey. Different URL -> visibly different details.
 * FNV-1a 32-bit hash + mulberry32 PRNG. Pure, no side effects.
 */

export function normalizePath(raw: string): string {
  let p = raw;
  try {
    p = decodeURIComponent(p);
  } catch {
    /* malformed percent-encoding: keep raw */
  }
  p = p.split("?")[0].split("#")[0].toLowerCase();
  p = p.replace(/^\/+|\/+$/g, "");
  return p.length > 80 ? p.slice(0, 80) : p;
}

export function hash32(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function next(): number {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const TRAIN_PREFIXES = ["404", "040", "400", "004"];
const PLATFORMS = ["PLATFORM NIL", "PLATFORM 0", "PLATFORM —", "PLATFORM ∅"];
const CONDUCTOR_LINES = [
  "First time on the line? How refreshing.",
  "You again. The tunnel remembers you.",
  "Welcome back, passenger. Your seat has been kept warm. We do not know by what.",
];
const KEY_SPOTS = [
  "seat cushion",
  "luggage rack",
  "window ledge",
  "gas lamp",
  "ticket rack",
  "floor boards",
] as const;

export type PathSeed = {
  path: string;
  /** last 1–2 path segments, uppercased — destination board text */
  destination: string;
  trainNumber: string;
  platform: string;
  coach: string;
  seat: string;
  keySpot: (typeof KEY_SPOTS)[number];
  conductorLine: string;
  rng: () => number;
};

export function seedFromPath(rawPath: string): PathSeed {
  const path = normalizePath(rawPath);
  const seed = hash32(path || "this-line");
  const rng = mulberry32(seed);

  const segments = path.split("/").filter(Boolean);
  const tail = segments.slice(-2).join(" ");
  const destination = (tail || "THIS LINE")
    .replace(/[^a-z0-9\s-]/gi, "")
    .toUpperCase()
    .trim()
    .slice(0, 18) || "THIS LINE";

  const trainNumber =
    TRAIN_PREFIXES[seed % TRAIN_PREFIXES.length] +
    String(seed % 10000).padStart(4, "0");
  const platform = PLATFORMS[(seed >>> 3) % PLATFORMS.length];
  const coach = String.fromCharCode(65 + ((seed >>> 5) % 6));
  const seat = String(((seed >>> 7) % 64) + 1);
  const keySpot = KEY_SPOTS[(seed >>> 9) % KEY_SPOTS.length];

  return {
    path,
    destination,
    trainNumber,
    platform,
    coach,
    seat,
    keySpot,
    conductorLine: CONDUCTOR_LINES[0],
    rng,
  };
}
