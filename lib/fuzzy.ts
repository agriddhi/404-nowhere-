/**
 * Side quest 02 — "It knows the way back".
 * Fuzzy suggestion for near-miss URLs. Never auto-redirects: we only
 * ever *offer* a link. Suggests real routes only.
 */

type Route = { path: string; words: string[] };

const ROUTES: Route[] = [
  {
    path: "/",
    words: ["home", "index", "main", "start", "root", "station", "booking"],
  },
  {
    path: "/guestbook",
    words: [
      "guestbook",
      "guest",
      "book",
      "notes",
      "note",
      "wall",
      "messages",
      "comments",
      "sign",
      "signed",
    ],
  },
  {
    path: "/credits",
    words: ["credits", "credit", "about", "thanks", "colophon", "license", "licence", "attribution"],
  },
];

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = new Array<number>(n + 1);
  let curr = new Array<number>(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    [prev, curr] = [curr, prev];
  }
  return prev[n];
}

/** Returns a real route path when the broken one looks like a near-miss. */
export function didYouMean(rawPath: string): Route | null {
  let p = rawPath.toLowerCase();
  try {
    p = decodeURIComponent(p);
  } catch {
    /* keep raw */
  }
  const segments = p.split("/").filter(Boolean);
  if (!segments.length) return null;
  const target = segments[segments.length - 1].replace(/\.[a-z]{2,5}$/, "");
  if (target.length < 3) return null;

  const threshold = Math.max(2, Math.floor(target.length / 3));
  let best: Route | null = null;
  let bestScore = Infinity;

  for (const route of ROUTES) {
    for (const word of [...route.words, route.path.replace(/^\//, "")]) {
      if (!word) continue;
      const d = levenshtein(target, word);
      const score = d <= threshold ? d - (target === word ? 1 : 0) : Infinity;
      if (score < bestScore) {
        bestScore = score;
        best = route;
      }
    }
  }
  return bestScore === Infinity ? null : best;
}
