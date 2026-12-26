/**
 * Shapes for the illustrated scenes, computed at build time. Everything is
 * deterministic (seeded), so builds are reproducible and no JS ships for it.
 */
export function rng(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
const n = (v: number) => Math.round(v * 10) / 10;

/** A line of rounded tree crowns from x0 to x1, closed down to `floor`. */
export function treeline(seed: number, x0: number, x1: number, base: number, floor: number, min: number, max: number) {
  const r = rng(seed);
  let x = x0;
  let y = base - min;
  let d = `M${x0} ${floor}V${n(y)}`;
  while (x < x1) {
    // crowns of uneven height that meet above the ground, so the wood reads as one mass
    const w = 34 + r() * 70;
    const top = base - (min + r() * (max - min)) - 10;
    const next = base - min * (0.5 + r() * 0.7);
    d += `C${n(x + w * 0.05)} ${n(top)} ${n(x + w * 0.9)} ${n(top - 6)} ${n(x + w)} ${n(next)}`;
    x += w;
    y = next;
  }
  return `${d}V${floor}z`;
}

/** Blades of grass as one path, leaning with the wind. */
export function grass(seed: number, x0: number, x1: number, base: number, count: number, min: number, max: number) {
  const r = rng(seed);
  let d = '';
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * (i + r() * 0.8)) / count;
    const h = min + r() * (max - min);
    const lean = 6 + r() * h * 0.35;
    d += `M${n(x)} ${base}q${n(lean * 0.1)} ${n(-h * 0.6)} ${n(lean)} ${n(-h)}q${n(-lean * 0.35)} ${n(h * 0.45)} ${n(-lean + 5)} ${n(h)}z`;
  }
  return d;
}

/** Coconut-palm crown centred on 0,0: arching fronds with hanging leaflets. */
export function palmCrown(seed: number, size: number) {
  const r = rng(seed);
  let d = '';
  const fronds = [-172, -150, -122, -96, -70, -42, -16, 8, 188];
  for (const deg of fronds) {
    const a = ((deg + (r() - 0.5) * 10) * Math.PI) / 180;
    const len = size * (0.82 + r() * 0.3);
    const ex = Math.cos(a) * len;
    const ey = Math.sin(a) * len * 0.62 + size * 0.34;
    const cx = Math.cos(a) * len * 0.55;
    const cy = Math.sin(a) * len * 0.95 - size * 0.16;
    d += `M0 0Q${n(cx)} ${n(cy)} ${n(ex)} ${n(ey)}`;
    for (let i = 2; i <= 13; i++) {
      const t = i / 13.5;
      const px = 2 * (1 - t) * t * cx + t * t * ex;
      const py = 2 * (1 - t) * t * cy + t * t * ey;
      const l = size * 0.34 * Math.sin(Math.PI * Math.min(1, t * 0.82 + 0.16));
      d += `M${n(px)} ${n(py)}l${n(Math.cos(a) * l * 0.42)} ${n(l * 0.9)}`;
    }
  }
  return d;
}

export interface Leaf {
  x: number;
  y: number;
  r: number;
  a: number;
  tone: number;
}
/** Leaves scattered around a bough tip. */
export function leaves(seed: number, cx: number, cy: number, rx: number, ry: number, count: number): Leaf[] {
  const r = rng(seed);
  return Array.from({ length: count }, () => {
    const a = r() * Math.PI * 2;
    const q = Math.sqrt(r());
    return { x: n(cx + Math.cos(a) * rx * q), y: n(cy + Math.sin(a) * ry * q), r: n(11 + r() * 10), a: Math.round(r() * 180), tone: Math.floor(r() * 10) };
  });
}
/** Many leaves as a single path (almond shapes). */
export function leafPath(list: Leaf[]) {
  return list
    .map(({ x, y, r, a }) => {
      const c = Math.cos((a * Math.PI) / 180);
      const s = Math.sin((a * Math.PI) / 180);
      const p = (u: number, v: number) => `${n(x + u * c - v * s)} ${n(y + u * s + v * c)}`;
      return `M${p(-r, 0)}Q${p(0, -r * 0.8)} ${p(r, 0)}Q${p(0, r * 0.8)} ${p(-r, 0)}z`;
    })
    .join('');
}

export interface Fly {
  left: number;
  top: number;
  delay: number;
  dur: number;
  size: number;
}
export function fireflies(seed: number, count: number): Fly[] {
  const r = rng(seed);
  return Array.from({ length: count }, () => ({
    left: Math.round(3 + r() * 94),
    top: Math.round(8 + r() * 80),
    delay: -n(r() * 12),
    dur: n(7 + r() * 8),
    size: n(3 + r() * 3.5),
  }));
}
