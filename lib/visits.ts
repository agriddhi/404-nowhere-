/** Visit memory for the conductor. Local only, never sent anywhere. */

export function readVisitCount(): number {
  try {
    if (typeof window === "undefined") return 0;
    const raw = window.localStorage.getItem("t404.visits");
    const n = raw ? parseInt(raw, 10) : 0;
    const next = (Number.isFinite(n) ? n : 0) + 1;
    window.localStorage.setItem("t404.visits", String(next));
    return next;
  } catch {
    return 1;
  }
}

export function greetingFor(count: number): string {
  if (count <= 0) return "First time on the line? How refreshing.";
  if (count === 1) return "You again. The tunnel remembers you.";
  return "Welcome back, passenger. Your seat has been kept warm. We do not know by what.";
}
