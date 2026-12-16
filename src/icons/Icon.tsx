import type { SVGProps } from 'react';
import { getIcon } from './registry';

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, 'name'> {
  /** Registered icon name, e.g. "home". */
  name: string;
  /** Width and height in px (number) or any CSS length. Default 20. */
  size?: number | string;
  /** Accessible label. Without one the icon is decorative (aria-hidden). */
  label?: string;
}

/**
 * Renders an icon from the central registry inline, in currentColor.
 * Icon bodies are static strings authored in this repository.
 */
export function Icon({ name, size = 20, label, strokeWidth = 1.75, ...rest }: IconProps) {
  const icon = getIcon(name);
  if (!icon) {
    if (import.meta.env.DEV) console.warn(`[icons] unknown icon "${name}"`);
    return null;
  }
  const fill = icon.style === 'fill';
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? 'none' : 'currentColor'}
      strokeWidth={fill ? undefined : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      {...rest}
      dangerouslySetInnerHTML={{ __html: (label ? `<title>${escapeXml(label)}</title>` : '') + icon.body }}
    />
  );
}

function escapeXml(s: string): string {
  return s.replace(/[<>&"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' })[c]!);
}

/** Full standalone SVG markup for copy/export. */
export function iconToSvg(name: string, size = 24, strokeWidth = 1.75): string {
  const icon = getIcon(name);
  if (!icon) return '';
  const paint =
    icon.style === 'fill'
      ? 'fill="currentColor"'
      : `fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" ${paint}>${icon.body}</svg>`;
}
