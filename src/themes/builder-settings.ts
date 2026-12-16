/**
 * Extra look-and-feel settings from the theme builder: corner radius, font
 * and density. Stored in localStorage and applied as CSS variables on <html>,
 * on top of the active theme. Colour themes, mode and accent stay in the
 * theme manager; sidebar and navbar colours stay in the layout settings.
 */

export type RadiusScale = 'sharp' | 'default' | 'rounded' | 'soft';
export type FontChoice = 'inter' | 'system' | 'serif' | 'mono';
export type Density = 'compact' | 'default' | 'comfortable';

export interface BuilderSettings {
  radius: RadiusScale;
  font: FontChoice;
  density: Density;
}

export const DEFAULT_BUILDER: BuilderSettings = { radius: 'default', font: 'inter', density: 'default' };
const KEY = 'codescrab:builder';

export const RADIUS: Record<RadiusScale, { label: string; card: string; control: string }> = {
  sharp: { label: 'Sharp', card: '0.125rem', control: '0.125rem' },
  default: { label: 'Default', card: '0.75rem', control: '0.5rem' },
  rounded: { label: 'Rounded', card: '1.125rem', control: '0.75rem' },
  soft: { label: 'Extra round', card: '1.5rem', control: '9999px' },
};

export const FONTS: Record<FontChoice, { label: string; stack: string | null }> = {
  inter: { label: 'Inter (default)', stack: null },
  system: { label: 'System UI', stack: "system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif" },
  serif: { label: 'Serif', stack: "Georgia, Cambria, 'Times New Roman', Times, serif" },
  mono: { label: 'Monospace', stack: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Consolas, monospace" },
};

/** Root font size: every rem-based size and spacing scales with it. */
export const DENSITY: Record<Density, { label: string; size: string | null }> = {
  compact: { label: 'Compact', size: '15px' },
  default: { label: 'Default', size: null },
  comfortable: { label: 'Comfortable', size: '17px' },
};

const oneOf = <T extends string>(v: unknown, options: Record<T, unknown>, fallback: T): T =>
  typeof v === 'string' && v in options ? (v as T) : fallback;

/** Validates untrusted input (storage or an imported JSON file). */
export function parseBuilder(value: unknown): BuilderSettings {
  const v = (value && typeof value === 'object' ? value : {}) as Record<string, unknown>;
  return {
    radius: oneOf(v.radius, RADIUS, DEFAULT_BUILDER.radius),
    font: oneOf(v.font, FONTS, DEFAULT_BUILDER.font),
    density: oneOf(v.density, DENSITY, DEFAULT_BUILDER.density),
  };
}

export function readBuilder(): BuilderSettings {
  try {
    return parseBuilder(JSON.parse(window.localStorage.getItem(KEY) ?? '{}'));
  } catch {
    return DEFAULT_BUILDER;
  }
}

export function applyBuilder(s: BuilderSettings, root: HTMLElement = document.documentElement): void {
  const set = (name: string, value: string | null) => (value === null ? root.style.removeProperty(name) : root.style.setProperty(name, value));
  const r = s.radius === 'default' ? null : RADIUS[s.radius];
  set('--radius-card', r?.card ?? null);
  set('--radius-control', r?.control ?? null);
  set('--font-sans', FONTS[s.font].stack);
  set('font-size', DENSITY[s.density].size);
}

export function saveBuilder(s: BuilderSettings): void {
  applyBuilder(s);
  try {
    if (JSON.stringify(s) === JSON.stringify(DEFAULT_BUILDER)) window.localStorage.removeItem(KEY);
    else window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* storage disabled: the change lasts for this visit only */
  }
}
