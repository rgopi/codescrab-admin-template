/**
 * Centralized layout configuration: the options a user can change in the
 * layout settings page / customizer, with defaults and validation.
 */

export type LayoutKind = 'vertical' | 'horizontal';
export type BarColor = 'default' | 'light' | 'dark' | 'brand';
export type ContentWidth = 'fluid' | 'boxed';
export type Direction = 'ltr' | 'rtl';

export interface LayoutSettings {
  layout: LayoutKind;
  sidebarColor: BarColor;
  navbarColor: BarColor;
  /** Icon-only sidebar on desktop. */
  sidebarCompact: boolean;
  /** Fixed: the sidebar stays in view and scrolls on its own. Static: it scrolls with the page. */
  sidebarFixed: boolean;
  navbarFixed: boolean;
  footerFixed: boolean;
  width: ContentWidth;
  direction: Direction;
}

export const DEFAULT_LAYOUT: LayoutSettings = {
  layout: 'vertical',
  sidebarColor: 'default',
  navbarColor: 'default',
  sidebarCompact: false,
  sidebarFixed: true,
  navbarFixed: true,
  footerFixed: false,
  width: 'fluid',
  direction: 'ltr',
};

export const LAYOUT_STORAGE_KEY = 'codescrab:layout';

export const BAR_COLORS: { id: BarColor; label: string }[] = [
  { id: 'default', label: 'Theme default' },
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'brand', label: 'Brand' },
];

const oneOf = <T extends string>(value: unknown, options: readonly T[], fallback: T): T =>
  options.includes(value as T) ? (value as T) : fallback;
const bool = (value: unknown, fallback: boolean) => (typeof value === 'boolean' ? value : fallback);

/** Validates untrusted (stored or imported) settings, filling gaps with defaults. */
export function normalizeLayout(input: unknown): LayoutSettings {
  const v = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>;
  const colors = ['default', 'light', 'dark', 'brand'] as const;
  return {
    layout: oneOf(v.layout, ['vertical', 'horizontal'] as const, DEFAULT_LAYOUT.layout),
    sidebarColor: oneOf(v.sidebarColor, colors, DEFAULT_LAYOUT.sidebarColor),
    navbarColor: oneOf(v.navbarColor, colors, DEFAULT_LAYOUT.navbarColor),
    sidebarCompact: bool(v.sidebarCompact, DEFAULT_LAYOUT.sidebarCompact),
    sidebarFixed: bool(v.sidebarFixed, DEFAULT_LAYOUT.sidebarFixed),
    navbarFixed: bool(v.navbarFixed, DEFAULT_LAYOUT.navbarFixed),
    footerFixed: bool(v.footerFixed, DEFAULT_LAYOUT.footerFixed),
    width: oneOf(v.width, ['fluid', 'boxed'] as const, DEFAULT_LAYOUT.width),
    direction: oneOf(v.direction, ['ltr', 'rtl'] as const, DEFAULT_LAYOUT.direction),
  };
}
