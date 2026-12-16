/** Reads theme CSS files and resolves custom properties, for contrast tests. */
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export const THEMES_DIR = join(import.meta.dirname, '../../src/themes');

type Vars = Record<string, string>;

/** Custom properties declared in every block whose selector matches. */
export function declarations(css: string, match: (selector: string) => boolean): Vars {
  const out: Vars = {};
  const clean = css.replace(/\/\*[\s\S]*?\*\//g, '');
  for (const m of clean.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (!match(m[1]!.trim())) continue;
    for (const d of m[2]!.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[d[1]!] = d[2]!.trim();
  }
  return out;
}

export function themeIds(): string[] {
  return readdirSync(THEMES_DIR)
    .filter((f) => f.endsWith('.css') && !['tokens.css', 'bar-variants.css'].includes(f))
    .map((f) => f.replace('.css', ''));
}

/** All tokens for one theme and mode, with var() references resolved. */
export function themeTokens(theme: string, mode: 'light' | 'dark'): Vars {
  const tokens = readFileSync(join(THEMES_DIR, 'tokens.css'), 'utf8');
  const own = readFileSync(join(THEMES_DIR, `${theme}.css`), 'utf8');
  const vars: Vars = {
    ...declarations(tokens, (s) => s === '@theme' || s.endsWith('@theme')),
    ...declarations(tokens, (s) => s === `[data-mode='${mode}']`),
    ...declarations(own, (s) => s === `[data-theme='${theme}']`),
    ...(mode === 'dark' ? declarations(own, (s) => s === `[data-theme='${theme}'][data-mode='dark']`) : {}),
  };
  const resolve = (v: string, depth = 0): string =>
    depth > 10 ? v : v.replace(/var\((--[\w-]+)\)/g, (_, n: string) => (vars[n] ? resolve(vars[n]!, depth + 1) : `var(${n})`));
  return Object.fromEntries(Object.entries(vars).map(([k, v]) => [k, resolve(v)]));
}

type RGBA = [number, number, number, number];
export function parseColor(v: string): RGBA | null {
  const hex = v.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1]!;
    if (h.length <= 4) h = [...h].map((c) => c + c).join('');
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return [n(0), n(2), n(4), h.length === 8 ? n(6) / 255 : 1];
  }
  const rgb = v.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:\s*[/,]\s*([\d.]+%?))?\s*\)$/i);
  if (rgb) {
    const a = rgb[4] ? (rgb[4].endsWith('%') ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4])) : 1;
    return [+rgb[1]!, +rgb[2]!, +rgb[3]!, a];
  }
  return null;
}

/** Puts a translucent color over an opaque one. */
export function over(top: RGBA, bottom: RGBA): RGBA {
  const a = top[3];
  return [0, 1, 2].map((i) => top[i]! * a + bottom[i]! * (1 - a)).concat(1) as RGBA;
}

const lum = ([r, g, b]: RGBA) => {
  const c = [r, g, b].map((x) => {
    const s = x / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0]! + 0.7152 * c[1]! + 0.0722 * c[2]!;
};

/** WCAG contrast ratio. */
export function contrast(a: RGBA, b: RGBA): number {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x! + 0.05) / (y! + 0.05);
}
