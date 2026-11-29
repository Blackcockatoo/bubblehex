/**
 * Shared helpers for the M8 sprite restyle (painted, glossy, glowing look).
 *
 * Gradients are built once per canvas context and cached, so the restyle adds
 * no per-frame allocations: gradient coordinates are in each sprite's own local
 * space and are re-interpreted under whatever transform is active at fill time.
 * Colour mixes are memoised per palette.
 */
export type GradStore = WeakMap<object, Map<string, CanvasGradient>>;
export const newStore = (): GradStore => new WeakMap();

function slot(store: GradStore, c: object): Map<string, CanvasGradient> {
  let m = store.get(c);
  if (!m) { m = new Map(); store.set(c, m); }
  return m;
}

/** Linear gradient with up to three evenly spaced stops, cached by key. */
export function lin(store: GradStore, c: CanvasRenderingContext2D, key: string, x0: number, y0: number, x1: number, y1: number, s0: string, s1: string, s2?: string): CanvasGradient {
  const m = slot(store, c);
  let g = m.get(key);
  if (!g) {
    g = c.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, s0);
    if (s2 !== undefined) { g.addColorStop(.5, s1); g.addColorStop(1, s2); } else g.addColorStop(1, s1);
    m.set(key, g);
  }
  return g;
}
/** Radial gradient with up to three evenly spaced stops, cached by key. */
export function rad(store: GradStore, c: CanvasRenderingContext2D, key: string, x0: number, y0: number, r0: number, x1: number, y1: number, r1: number, s0: string, s1: string, s2?: string): CanvasGradient {
  const m = slot(store, c);
  let g = m.get(key);
  if (!g) {
    g = c.createRadialGradient(x0, y0, r0, x1, y1, r1);
    g.addColorStop(0, s0);
    if (s2 !== undefined) { g.addColorStop(.5, s1); g.addColorStop(1, s2); } else g.addColorStop(1, s1);
    m.set(key, g);
  }
  return g;
}

const hex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
/** Mix two #rrggbb colours. t = 0 → a, t = 1 → b. */
export function mix(a: string, b: string, t: number): string {
  const p = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  if (a.length !== 7 || b.length !== 7) return a;
  return `#${hex(p(a, 0) + (p(b, 0) - p(a, 0)) * t)}${hex(p(a, 1) + (p(b, 1) - p(a, 1)) * t)}${hex(p(a, 2) + (p(b, 2) - p(a, 2)) * t)}`;
}

export type Tones = { base: string; hi: string; lo: string; deep: string };
const toneMemo = new Map<string, Tones>();
/** Highlight / shadow / deep-shadow tones for a base colour, memoised. */
export function tones(base: string): Tones {
  let t = toneMemo.get(base);
  if (!t) { t = { base, hi: mix(base, "#FFFFFF", .42), lo: mix(base, "#000000", .38), deep: mix(base, "#000000", .7) }; toneMemo.set(base, t); }
  return t;
}

/** Five-point star path centred on (x, y). */
export function starPath(c: CanvasRenderingContext2D, x: number, y: number, outer: number, inner: number) {
  c.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? inner : outer;
    if (i === 0) c.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); else c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
  }
  c.closePath();
}

/** Heart outline path (same bezier as the original heart sprites). */
export function heartPath(c: CanvasRenderingContext2D, x: number, y: number, s: number) {
  c.beginPath(); c.moveTo(x, y + s * .8);
  c.bezierCurveTo(x - s * 1.2, y, x - s * .7, y - s * .8, x, y - s * .25);
  c.bezierCurveTo(x + s * .7, y - s * .8, x + s * 1.2, y, x, y + s * .8);
  c.closePath();
}
