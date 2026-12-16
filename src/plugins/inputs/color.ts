/** Colour conversions for the colour picker. h 0–360, s/v/l 0–100, a 0–1. */

export interface Hsva {
  h: number;
  s: number;
  v: number;
  a: number;
}
export interface Rgba {
  r: number;
  g: number;
  b: number;
  a: number;
}

export type ColorFormat = 'hex' | 'rgb' | 'hsl';

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));
const round = (n: number, d = 0) => Math.round(n * 10 ** d) / 10 ** d;

export function hsvaToRgba({ h, s, v, a }: Hsva): Rgba {
  const sv = s / 100;
  const vv = v / 100;
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return vv - vv * sv * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return { r: Math.round(f(5) * 255), g: Math.round(f(3) * 255), b: Math.round(f(1) * 255), a };
}

export function rgbaToHsva({ r, g, b, a }: Rgba): Hsva {
  const [rr, gg, bb] = [r / 255, g / 255, b / 255];
  const max = Math.max(rr, gg, bb);
  const d = max - Math.min(rr, gg, bb);
  let h = 0;
  if (d) {
    if (max === rr) h = ((gg - bb) / d) % 6;
    else if (max === gg) h = (bb - rr) / d + 2;
    else h = (rr - gg) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? (d / max) * 100 : 0, v: max * 100, a };
}

export function hsvaToHsla({ h, s, v, a }: Hsva) {
  const l = v * (2 - s / 100) / 2;
  const sl = l === 0 || l === 100 ? 0 : ((v - l) / Math.min(l, 100 - l)) * 100;
  return { h, s: sl, l, a };
}

export function hslaToHsva(h: number, s: number, l: number, a: number): Hsva {
  const v = l + (s * Math.min(l, 100 - l)) / 100;
  return { h, s: v === 0 ? 0 : 2 * (1 - l / v) * 100, v, a };
}

const hex2 = (n: number) => n.toString(16).padStart(2, '0');

export function formatColor(c: Hsva, format: ColorFormat, alpha = true): string {
  const { r, g, b, a } = hsvaToRgba(c);
  const withA = alpha && a < 1;
  if (format === 'hex') return `#${hex2(r)}${hex2(g)}${hex2(b)}${withA ? hex2(Math.round(a * 255)) : ''}`;
  if (format === 'rgb') return withA ? `rgba(${r}, ${g}, ${b}, ${round(a, 2)})` : `rgb(${r}, ${g}, ${b})`;
  const hsl = hsvaToHsla(c);
  const body = `${Math.round(hsl.h)}, ${Math.round(hsl.s)}%, ${Math.round(hsl.l)}%`;
  return withA ? `hsla(${body}, ${round(a, 2)})` : `hsl(${body})`;
}

/** Parses #rgb, #rgba, #rrggbb, #rrggbbaa, rgb()/rgba() and hsl()/hsla(). */
export function parseColor(input: string): Hsva | null {
  const s = input.trim().toLowerCase();
  let m = s.match(/^#?([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/);
  if (m) {
    let hex = m[1]!;
    if (hex.length <= 4) hex = [...hex].map((c) => c + c).join('');
    const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
    return rgbaToHsva({ r: n(0), g: n(2), b: n(4), a: hex.length === 8 ? round(n(6) / 255, 2) : 1 });
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) {
    const a = m[4] ? (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])) : 1;
    const [r, g, b] = [m[1], m[2], m[3]].map((v) => clamp(parseFloat(v!), 0, 255));
    return rgbaToHsva({ r: r!, g: g!, b: b!, a: clamp(a, 0, 1) });
  }
  m = s.match(/^hsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%[\s,]+([\d.]+)%(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) {
    const a = m[4] ? (m[4].endsWith('%') ? parseFloat(m[4]) / 100 : parseFloat(m[4])) : 1;
    return hslaToHsva(parseFloat(m[1]!) % 360, clamp(parseFloat(m[2]!), 0, 100), clamp(parseFloat(m[3]!), 0, 100), clamp(a, 0, 1));
  }
  return null;
}

/** WCAG relative luminance and contrast ratio against white and black. */
export function contrast(c: Hsva) {
  const { r, g, b } = hsvaToRgba(c);
  const lin = (v: number) => {
    const x = v / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return { white: round(1.05 / (L + 0.05), 2), black: round((L + 0.05) / 0.05, 2) };
}
