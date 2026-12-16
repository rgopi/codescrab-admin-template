/**
 * Framework-agnostic theme runtime: reads and writes the stored preference,
 * resolves "system" mode, and applies `data-theme` / `data-mode` to <html>.
 * The React ThemeProvider is a thin wrapper around these functions, so the
 * same logic can drive a server-rendered Laravel/Yii page.
 */
import {
  DEFAULT_MODE,
  DEFAULT_THEME,
  THEME_STORAGE_KEYS,
  THEMES,
  type ColorMode,
  type ResolvedMode,
  type ThemeId,
} from '@/configuration/theme.config';

export interface ThemePreference {
  theme: ThemeId;
  mode: ColorMode;
  /** Optional user accent (#rrggbb). Null keeps the theme's own primary. */
  accent: string | null;
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEMES.some((t) => t.id === value);
}

export function isColorMode(value: unknown): value is ColorMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

export function isHexColor(value: unknown): value is string {
  return typeof value === 'string' && HEX_COLOR.test(value);
}

function safeGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage disabled (private mode, sandboxed iframe)
  }
}

function safeSet(key: string, value: string | null): void {
  try {
    if (value === null) window.localStorage.removeItem(key);
    else window.localStorage.setItem(key, value);
  } catch {
    /* ignore: the preference simply will not persist */
  }
}

/** Reads the stored preference, falling back to Ocean Blue / system mode. */
export function readPreference(): ThemePreference {
  const theme = safeGet(THEME_STORAGE_KEYS.theme);
  const mode = safeGet(THEME_STORAGE_KEYS.mode);
  const accent = safeGet(THEME_STORAGE_KEYS.accent);
  return {
    theme: isThemeId(theme) ? theme : DEFAULT_THEME,
    mode: isColorMode(mode) ? mode : DEFAULT_MODE,
    accent: isHexColor(accent) ? accent : null,
  };
}

export function writePreference(pref: ThemePreference): void {
  safeSet(THEME_STORAGE_KEYS.theme, pref.theme);
  safeSet(THEME_STORAGE_KEYS.mode, pref.mode);
  safeSet(THEME_STORAGE_KEYS.accent, pref.accent);
}

const darkQuery = (): MediaQueryList | null =>
  typeof window !== 'undefined' && window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

export function systemMode(): ResolvedMode {
  return darkQuery()?.matches ? 'dark' : 'light';
}

export function resolveMode(mode: ColorMode): ResolvedMode {
  return mode === 'system' ? systemMode() : mode;
}

/** Calls `onChange` when the OS color scheme changes. Returns an unsubscribe. */
export function watchSystemMode(onChange: (mode: ResolvedMode) => void): () => void {
  const query = darkQuery();
  if (!query) return () => {};
  const handler = (e: MediaQueryListEvent) => onChange(e.matches ? 'dark' : 'light');
  query.addEventListener('change', handler);
  return () => query.removeEventListener('change', handler);
}

/** Relative luminance (WCAG) of a #rrggbb color. */
export function luminance(hex: string): number {
  const channel = (i: number) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
}

export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Tokens overridden when a custom accent is active. */
export const ACCENT_TOKENS = [
  '--color-primary',
  '--color-primary-hover',
  '--color-primary-active',
  '--color-primary-soft',
  '--color-primary-soft-fg',
  '--color-on-primary',
  '--color-link',
  '--color-link-hover',
  '--color-ring',
  '--color-sidebar-active',
  '--color-sidebar-active-fg',
] as const;

/** Derives the full primary token set from one accent color. */
export function accentTokens(accent: string, mode: ResolvedMode): Record<(typeof ACCENT_TOKENS)[number], string> {
  const onPrimary = contrastRatio(accent, '#ffffff') >= contrastRatio(accent, '#111111') ? '#ffffff' : '#111111';
  const mix = (target: string, pct: number) => `color-mix(in oklab, ${accent} ${pct}%, ${target})`;
  const dark = mode === 'dark';
  const soft = dark ? `color-mix(in oklab, ${accent} 18%, transparent)` : mix('#ffffff', 14);
  const softFg = dark ? mix('#ffffff', 55) : mix('#000000', 70);
  return {
    '--color-primary': accent,
    '--color-primary-hover': dark ? mix('#ffffff', 85) : mix('#000000', 85),
    '--color-primary-active': dark ? mix('#ffffff', 70) : mix('#000000', 72),
    '--color-primary-soft': soft,
    '--color-primary-soft-fg': softFg,
    '--color-on-primary': onPrimary,
    '--color-link': softFg,
    '--color-link-hover': dark ? mix('#ffffff', 40) : mix('#000000', 55),
    '--color-ring': accent,
    '--color-sidebar-active': soft,
    '--color-sidebar-active-fg': softFg,
  };
}

/** Applies a preference to an element (defaults to <html>). */
export function applyPreference(pref: ThemePreference, root: HTMLElement = document.documentElement): ResolvedMode {
  const resolved = resolveMode(pref.mode);
  root.dataset.theme = pref.theme;
  root.dataset.mode = resolved;
  root.dataset.modePreference = pref.mode;

  if (pref.accent) {
    const tokens = accentTokens(pref.accent, resolved);
    for (const [name, value] of Object.entries(tokens)) root.style.setProperty(name, value);
  } else {
    for (const name of ACCENT_TOKENS) root.style.removeProperty(name);
  }
  return resolved;
}
