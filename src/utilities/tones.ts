/**
 * Semantic color tones shared by buttons, badges, alerts, progress bars...
 * Class strings are written out in full so Tailwind can find them.
 */
export type Tone = 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info' | 'light' | 'dark';
export type StatusTone = Exclude<Tone, 'light' | 'dark'>;

export const TONES: Tone[] = ['primary', 'secondary', 'success', 'danger', 'warning', 'info', 'light', 'dark'];

/** Filled background with matching foreground and hover. */
export const solidTone: Record<Tone, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-hover active:bg-primary-active',
  secondary: 'bg-secondary text-on-secondary hover:bg-secondary-hover',
  success: 'bg-success text-on-success hover:bg-success-hover',
  danger: 'bg-danger text-on-danger hover:bg-danger-hover',
  warning: 'bg-warning text-on-warning hover:bg-warning-hover',
  info: 'bg-info text-on-info hover:bg-info-hover',
  light: 'bg-light text-on-light hover:bg-light-hover',
  dark: 'bg-dark text-on-dark hover:bg-dark-hover',
};

/** Soft tinted background. */
export const softTone: Record<Tone, string> = {
  primary: 'bg-primary-soft text-primary-soft-fg hover:bg-primary/20',
  secondary: 'bg-secondary-soft text-secondary-soft-fg hover:bg-secondary/20',
  success: 'bg-success-soft text-success-soft-fg hover:bg-success/20',
  danger: 'bg-danger-soft text-danger-soft-fg hover:bg-danger/20',
  warning: 'bg-warning-soft text-warning-soft-fg hover:bg-warning/25',
  info: 'bg-info-soft text-info-soft-fg hover:bg-info/20',
  light: 'bg-light/60 text-on-light hover:bg-light',
  dark: 'bg-dark/10 text-fg hover:bg-dark/20',
};

/** Static soft tint (no hover), for badges and alerts. */
export const softStatic: Record<Tone, string> = {
  primary: 'bg-primary-soft text-primary-soft-fg',
  secondary: 'bg-secondary-soft text-secondary-soft-fg',
  success: 'bg-success-soft text-success-soft-fg',
  danger: 'bg-danger-soft text-danger-soft-fg',
  warning: 'bg-warning-soft text-warning-soft-fg',
  info: 'bg-info-soft text-info-soft-fg',
  light: 'bg-light text-on-light',
  dark: 'bg-dark text-on-dark',
};

/** Static filled (no hover). */
export const solidStatic: Record<Tone, string> = {
  primary: 'bg-primary text-on-primary',
  secondary: 'bg-secondary text-on-secondary',
  success: 'bg-success text-on-success',
  danger: 'bg-danger text-on-danger',
  warning: 'bg-warning text-on-warning',
  info: 'bg-info text-on-info',
  light: 'bg-light text-on-light',
  dark: 'bg-dark text-on-dark',
};

export const outlineTone: Record<Tone, string> = {
  primary: 'border-primary text-link hover:bg-primary-soft',
  secondary: 'border-secondary text-secondary-soft-fg hover:bg-secondary-soft',
  success: 'border-success text-success-soft-fg hover:bg-success-soft',
  danger: 'border-danger text-danger-soft-fg hover:bg-danger-soft',
  warning: 'border-warning text-warning-soft-fg hover:bg-warning-soft',
  info: 'border-info text-info-soft-fg hover:bg-info-soft',
  light: 'border-border-strong text-fg hover:bg-light',
  dark: 'border-dark text-fg hover:bg-dark hover:text-on-dark',
};

export const ghostTone: Record<Tone, string> = {
  primary: 'text-link hover:bg-primary-soft',
  secondary: 'text-fg-muted hover:bg-secondary-soft hover:text-fg',
  success: 'text-success-soft-fg hover:bg-success-soft',
  danger: 'text-danger-soft-fg hover:bg-danger-soft',
  warning: 'text-warning-soft-fg hover:bg-warning-soft',
  info: 'text-info-soft-fg hover:bg-info-soft',
  light: 'text-fg hover:bg-light',
  dark: 'text-fg hover:bg-dark/10',
};

export const linkTone: Record<Tone, string> = {
  primary: 'text-link hover:text-link-hover',
  secondary: 'text-fg-muted hover:text-fg',
  success: 'text-success-soft-fg',
  danger: 'text-danger-soft-fg',
  warning: 'text-warning-soft-fg',
  info: 'text-info-soft-fg',
  light: 'text-fg-muted',
  dark: 'text-fg',
};

/** Plain foreground color (icons, text). */
export const textTone: Record<Tone, string> = {
  primary: 'text-primary',
  secondary: 'text-secondary',
  success: 'text-success',
  danger: 'text-danger',
  warning: 'text-warning',
  info: 'text-info',
  light: 'text-fg-subtle',
  dark: 'text-fg',
};

/** Background-only fill (progress bars, dots). */
export const bgTone: Record<Tone, string> = {
  primary: 'bg-primary',
  secondary: 'bg-secondary',
  success: 'bg-success',
  danger: 'bg-danger',
  warning: 'bg-warning',
  info: 'bg-info',
  light: 'bg-light',
  dark: 'bg-dark',
};

export const borderTone: Record<Tone, string> = {
  primary: 'border-primary',
  secondary: 'border-secondary',
  success: 'border-success',
  danger: 'border-danger',
  warning: 'border-warning',
  info: 'border-info',
  light: 'border-border-strong',
  dark: 'border-dark',
};
