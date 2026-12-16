/**
 * Tiny drawing helpers for icon authors. They only build SVG strings, so
 * icon bodies stay static data. All coordinates are on the 24×24 grid.
 */

const n = (v: number) => +v.toFixed(2);

export const circle = (cx: number, cy: number, r: number) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/>`;
export const rect = (x: number, y: number, w: number, h: number, rx = 0) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''}/>`;
export const line = (x1: number, y1: number, x2: number, y2: number) => `<path d="M${n(x1)} ${n(y1)} ${n(x2)} ${n(y2)}"/>`;
export const path = (d: string) => `<path d="${d}"/>`;
export const polyline = (pts: [number, number][]) => `<path d="M${pts.map(([x, y]) => `${n(x)} ${n(y)}`).join(' ')}"/>`;
/** Small solid dot (for eyes, bullets, pins). */
export const dot = (cx: number, cy: number, r = 1.2) => `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="currentColor" stroke="none"/>`;
/** Solid shape inside a stroke icon. */
export const solid = (d: string) => `<path d="${d}" fill="currentColor" stroke="none"/>`;
export const g = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;

/** Regular polygon (or star when `inner` is given) centered at cx, cy. */
export function polygon(cx: number, cy: number, r: number, sides: number, rotation = -90, inner?: number) {
  const pts: string[] = [];
  const count = inner ? sides * 2 : sides;
  for (let i = 0; i < count; i++) {
    const rad = inner && i % 2 ? inner : r;
    const a = ((rotation + (360 / count) * i) * Math.PI) / 180;
    pts.push(`${n(cx + rad * Math.cos(a))} ${n(cy + rad * Math.sin(a))}`);
  }
  return `<path d="M${pts.join(' ')}Z"/>`;
}

/** Points along an arc, for gauges and dials. */
export function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const pt = (deg: number) => {
    const a = (deg * Math.PI) / 180;
    return `${n(cx + r * Math.cos(a))} ${n(cy + r * Math.sin(a))}`;
  };
  const large = Math.abs(to - from) > 180 ? 1 : 0;
  return `<path d="M${pt(from)} A${r} ${r} 0 ${large} 1 ${pt(to)}"/>`;
}

/** Small modifier glyphs drawn in the bottom-right corner (x 15–22, y 15–22). */
export const corner = {
  plus: line(18.5, 15, 18.5, 22) + line(15, 18.5, 22, 18.5),
  minus: line(15, 18.5, 22, 18.5),
  check: polyline([[15, 18.5], [17.5, 21], [22, 16]]),
  x: line(15.5, 15.5, 21.5, 21.5) + line(21.5, 15.5, 15.5, 21.5),
  clock: circle(18.5, 18.5, 3.5) + polyline([[18.5, 16.8], [18.5, 18.5], [19.7, 19.4]]),
  alert: line(18.5, 15, 18.5, 19) + dot(18.5, 21.5, 0.9),
  search: circle(17.8, 17.8, 2.8) + line(19.8, 19.8, 22, 22),
  lock: rect(15, 18, 7, 4.5, 1) + path('M16.5 18v-1.5a2 2 0 0 1 4 0V18'),
  star: polygon(18.5, 18.5, 3.6, 5, -90, 1.6),
  heart: path('M18.5 22s-3.5-2.1-3.5-4.4a1.7 1.7 0 0 1 3.5-.8 1.7 1.7 0 0 1 3.5.8c0 2.3-3.5 4.4-3.5 4.4Z'),
  arrowUp: line(18.5, 22, 18.5, 15) + polyline([[15.8, 17.6], [18.5, 15], [21.2, 17.6]]),
  arrowDown: line(18.5, 15, 18.5, 22) + polyline([[15.8, 19.4], [18.5, 22], [21.2, 19.4]]),
  settings: circle(18.5, 18.5, 1.4) + polygon(18.5, 18.5, 3.6, 8, -90, 2.7),
  slash: line(3, 3, 21, 21),
};

/** Rotates a body around the grid center, for direction families. */
export const rotate = (deg: number, body: string) => (deg ? g(`rotate(${deg} 12 12)`, body) : body);
