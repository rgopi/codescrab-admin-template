import { cn } from '@/utilities/cn';
import { EXTRA_FLAGS, FLAG_COUNTRIES } from './countries';

export { EXTRA_FLAGS, FLAG_COUNTRIES };

const names = new Map<string, Intl.DisplayNames>();

/** English (or any locale) country name for an ISO 3166-1 alpha-2 code, from the browser's Intl data. */
export function countryName(code: string, locale = 'en-IN'): string {
  const lower = code.toLowerCase();
  if (EXTRA_FLAGS[lower]) return EXTRA_FLAGS[lower]!;
  let dn = names.get(locale);
  if (!dn) {
    dn = new Intl.DisplayNames([locale], { type: 'region' });
    names.set(locale, dn);
  }
  try {
    return dn.of(code.toUpperCase()) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

/** Emoji flag from regional indicator letters (falls back to letters on Windows). */
export function flagEmoji(code: string) {
  return code.length === 2 ? String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0))) : '';
}

export function flagUrl(code: string, ratio: '4x3' | '1x1' = '4x3') {
  return `${import.meta.env.BASE_URL}flags/${ratio}/${code.toLowerCase()}.svg`;
}

export interface FlagProps {
  /** ISO 3166-1 alpha-2 code ("in", "US"), or an extra flag such as "eu", "un", "gb-sct". */
  code: string;
  ratio?: '4x3' | '1x1';
  /** Height in px. Default 18. */
  size?: number;
  shape?: 'rect' | 'rounded' | 'circle';
  /** Accessible name. Defaults to the country name; pass "" when text next to the flag already names it. */
  label?: string;
  className?: string;
}

/** Country flag image (SVG, lazy loaded, cached by the browser). */
export function Flag({ code, ratio = '4x3', size = 18, shape = 'rounded', label, className }: FlagProps) {
  const r = shape === 'circle' ? '1x1' : ratio;
  const width = r === '1x1' ? size : Math.round((size * 4) / 3);
  const alt = label ?? `Flag of ${countryName(code)}`;
  return (
    <img
      src={flagUrl(code, r)}
      alt={alt}
      title={alt || undefined}
      width={width}
      height={size}
      loading="lazy"
      decoding="async"
      className={cn('inline-block shrink-0 object-cover ring-1 ring-black/10 ring-inset', shape === 'circle' ? 'rounded-full' : shape === 'rounded' ? 'rounded-[3px]' : '', className)}
      style={{ width, height: size }}
    />
  );
}
