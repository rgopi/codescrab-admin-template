/**
 * Centralized theme configuration.
 * The CSS for each theme lives in src/themes/<id>.css; this file describes
 * the themes for the UI (names, descriptions, preview swatches).
 */

export interface ThemeDefinition {
  id: string;
  name: string;
  description: string;
  /** Preview swatches: primary, supporting, accent, neutral. */
  swatches: readonly [string, string, string, string];
}

export const THEMES = [
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Clean, trusted, modern SaaS and business interface.',
    swatches: ['#2563EB', '#1D4ED8', '#0EA5E9', '#64748B'],
  },
  {
    id: 'emerald-grove',
    name: 'Emerald Grove',
    description: 'Calm, balanced, finance and operations.',
    swatches: ['#059669', '#047857', '#0D9488', '#78716C'],
  },
  {
    id: 'violet-nova',
    name: 'Violet Nova',
    description: 'Creative, premium, analytics and productivity.',
    swatches: ['#7C3AED', '#6D28D9', '#4F46E5', '#6B7280'],
  },
  {
    id: 'amber-sunset',
    name: 'Amber Sunset',
    description: 'Energetic, approachable, commerce and content.',
    swatches: ['#D97706', '#B45309', '#EA580C', '#807667'],
  },
  {
    id: 'golden-horizon',
    name: 'Golden Horizon',
    description: 'Premium, warm, elegant business dashboards.',
    swatches: ['#EAB308', '#A16207', '#D97706', '#7C786B'],
  },
  {
    id: 'crimson-pulse',
    name: 'Crimson Pulse',
    description: 'Strong, confident, modern business dashboards.',
    swatches: ['#DC2626', '#991B1B', '#E11D48', '#64748B'],
  },
] as const satisfies readonly ThemeDefinition[];

export type ThemeId = (typeof THEMES)[number]['id'];

export const DEFAULT_THEME: ThemeId = 'ocean-blue';

export type ColorMode = 'light' | 'dark' | 'system';
export type ResolvedMode = 'light' | 'dark';

export const COLOR_MODES: readonly { id: ColorMode; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'System' },
];

export const DEFAULT_MODE: ColorMode = 'system';

/** localStorage keys. index.html reads the same keys before first paint. */
export const THEME_STORAGE_KEYS = {
  theme: 'codescrab:theme',
  mode: 'codescrab:mode',
  accent: 'codescrab:accent',
} as const;
