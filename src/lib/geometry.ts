/**
 * Right-angled connector paths. Arrowheads are polygons because an SVG marker
 * can't take a hovered line's color.
 */
export type Pt = [number, number];
export type Route = 'h' | 'v' | 'hv' | 'vh' | 'hvh' | 'vhv';
export type Heads = 'end' | 'start' | 'both' | 'none';

export function routePoints(from: Pt, to: Pt, route?: Route, mid?: number): Pt[] {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const r: Route = route ?? (y1 === y2 ? 'h' : x1 === x2 ? 'v' : 'hvh');
  switch (r) {
    case 'h':
      if (y1 !== y2) throw new Error(`Wire route "h" needs equal y (got ${y1} and ${y2})`);
      return [from, to];
    case 'v':
      if (x1 !== x2) throw new Error(`Wire route "v" needs equal x (got ${x1} and ${x2})`);
      return [from, to];
    case 'hv':
      return [from, [x2, y1], to];
    case 'vh':
      return [from, [x1, y2], to];
    case 'hvh': {
      const m = mid ?? Math.round((x1 + x2) / 2);
      return [from, [m, y1], [m, y2], to];
    }
    case 'vhv': {
      const m = mid ?? Math.round((y1 + y2) / 2);
      return [from, [x1, m], [x2, m], to];
    }
  }
}

/** Drop repeated and collinear points; throw on diagonals. */
export function normalize(points: Pt[]): Pt[] {
  const pts: Pt[] = [];
  for (const p of points) {
    const last = pts[pts.length - 1];
    if (last && last[0] === p[0] && last[1] === p[1]) continue;
    pts.push(p);
  }
  for (let i = 1; i < pts.length; i++) {
    const [a, b] = [pts[i - 1], pts[i]];
    if (a[0] !== b[0] && a[1] !== b[1]) {
      throw new Error(
        `Diagonal wire segment ${JSON.stringify(a)} -> ${JSON.stringify(b)}. ` +
          `Diagrams use orthogonal connectors only; add a waypoint or use route="hv"/"vh"/"hvh"/"vhv".`,
      );
    }
  }
  const out: Pt[] = [pts[0]];
  for (let i = 1; i < pts.length - 1; i++) {
    const [a, b, c] = [out[out.length - 1], pts[i], pts[i + 1]];
    const collinear = (a[0] === b[0] && b[0] === c[0]) || (a[1] === b[1] && b[1] === c[1]);
    if (!collinear) out.push(b);
  }
  if (pts.length > 1) out.push(pts[pts.length - 1]);
  return out;
}

const dir = (a: Pt, b: Pt): Pt => [Math.sign(b[0] - a[0]), Math.sign(b[1] - a[1])];
const len = (a: Pt, b: Pt) => Math.abs(b[0] - a[0]) + Math.abs(b[1] - a[1]);

function head(tip: Pt, d: Pt, L: number, W: number): string {
  const base: Pt = [tip[0] - d[0] * L, tip[1] - d[1] * L];
  const perp: Pt = [-d[1], d[0]];
  const p1: Pt = [base[0] + perp[0] * W, base[1] + perp[1] * W];
  const p2: Pt = [base[0] - perp[0] * W, base[1] - perp[1] * W];
  return [tip, p1, p2].map((p) => `${round(p[0])},${round(p[1])}`).join(' ');
}

const round = (n: number) => Math.round(n * 100) / 100;

export interface WireGeometry {
  d: string;
  heads: string[];
  /** Path including the head tips; used for motion (packets) along the wire */
  full: string;
  points: Pt[];
}

export function wireGeometry(points: Pt[], heads: Heads = 'end', L = 10, W = 5.5): WireGeometry {
  const pts = normalize(points);
  if (pts.length < 2) throw new Error('A wire needs at least two distinct points');
  const shaft = pts.map((p) => [...p] as Pt);
  const polys: string[] = [];

  if (heads === 'end' || heads === 'both') {
    const n = shaft.length;
    const d = dir(shaft[n - 2], shaft[n - 1]);
    if (len(shaft[n - 2], shaft[n - 1]) <= L) throw new Error(`Last wire segment is shorter than the arrowhead (${L}px)`);
    polys.push(head(pts[n - 1], d, L, W));
    shaft[n - 1] = [shaft[n - 1][0] - d[0] * (L - 0.5), shaft[n - 1][1] - d[1] * (L - 0.5)];
  }
  if (heads === 'start' || heads === 'both') {
    const d = dir(shaft[1], shaft[0]);
    if (len(shaft[0], shaft[1]) <= L) throw new Error(`First wire segment is shorter than the arrowhead (${L}px)`);
    polys.push(head(pts[0], d, L, W));
    shaft[0] = [shaft[0][0] - d[0] * (L - 0.5), shaft[0][1] - d[1] * (L - 0.5)];
  }
  const toD = (ps: Pt[]) => ps.map((p, i) => `${i ? 'L' : 'M'}${round(p[0])} ${round(p[1])}`).join(' ');
  return { d: toD(shaft), heads: polys, full: toD(pts), points: pts };
}

/** Midpoint of the longest segment, a decent default label position. */
export function labelPoint(points: Pt[]): { at: Pt; horizontal: boolean } {
  const pts = normalize(points);
  let best = 0;
  let bi = 1;
  for (let i = 1; i < pts.length; i++) {
    const l = len(pts[i - 1], pts[i]);
    if (l > best) { best = l; bi = i; }
  }
  const [a, b] = [pts[bi - 1], pts[bi]];
  return { at: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], horizontal: a[1] === b[1] };
}
