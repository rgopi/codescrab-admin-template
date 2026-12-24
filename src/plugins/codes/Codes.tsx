import { useMemo, type SVGProps } from 'react';
import { escapeXml } from '@/utilities/svg';
import { cn } from '@/utilities/cn';
import { encodeBarcode, type BarcodeFormat } from './barcode';
import { qrMatrix, type QrLevel } from './qr';

/*
 * Codes are black on white by default in every theme: scanners need dark
 * modules on a light background, so these colours do not follow dark mode.
 */
const DARK = '#000000';
const LIGHT = '#ffffff';

export interface QrOptions {
  value: string;
  /** Error correction: L 7%, M 15%, Q 25%, H 30% of the code may be damaged. Default "M". */
  level?: QrLevel;
  /** Quiet zone in modules. Scanners need 4. */
  margin?: number;
  color?: string;
  background?: string;
}

function qrPath(value: string, level: QrLevel, margin: number) {
  const m = qrMatrix(value, level);
  let d = '';
  // One rectangle for each run keeps the picture small and free of hairlines.
  m.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (!row[x]) continue;
      const from = x;
      while (row[x + 1]) x++;
      d += `M${from + margin} ${y + margin}h${x - from + 1}v1h-${x - from + 1}z`;
    }
  });
  return { d, size: m.length + margin * 2 };
}

/** SVG file content. */
export function qrSvg({ value, level = 'M', margin = 4, color = DARK, background = LIGHT }: QrOptions, px = 512): string {
  const { d, size } = qrPath(value, level, margin);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><rect width="${size}" height="${size}" fill="${escapeXml(background)}"/><path d="${d}" fill="${escapeXml(color)}"/></svg>`;
}

export interface QrCodeProps extends QrOptions, Omit<SVGProps<SVGSVGElement>, 'color' | 'values'> {
  /** Text for screen readers. Default "QR code: value". */
  label?: string;
}

/** QR code as an SVG. Shows a message when the text is too long. */
export function QrCode({ value, level = 'M', margin = 4, color = DARK, background = LIGHT, label, className, ...rest }: QrCodeProps) {
  const code = useMemo(() => {
    try {
      return qrPath(value, level, margin);
    } catch (e) {
      return e instanceof Error ? e.message : 'This text does not fit in a QR code.';
    }
  }, [value, level, margin]);
  if (typeof code === 'string') return <p role="alert" className="text-sm text-danger-soft-fg">{code}</p>;
  return (
    <svg role="img" aria-label={label ?? `QR code: ${value}`} viewBox={`0 0 ${code.size} ${code.size}`} shapeRendering="crispEdges" className={cn('size-40', className)} {...rest}>
      <rect width={code.size} height={code.size} fill={background} />
      <path d={code.d} fill={color} />
    </svg>
  );
}

export interface BarcodeOptions {
  value: string;
  format?: BarcodeFormat;
  /** Height of the bars in modules. */
  height?: number;
  /** Print the value under the bars. Default true. */
  showText?: boolean;
  color?: string;
  background?: string;
}

const QUIET = 11;
function bars(value: string, format: BarcodeFormat, height: number) {
  const { modules, text } = encodeBarcode(value, format);
  let d = '';
  for (const m of modules.matchAll(/1+/g)) d += `M${m.index + QUIET} 4h${m[0].length}v${height}h-${m[0].length}z`;
  return { d, text, width: modules.length + QUIET * 2 };
}

export function barcodeSvg({ value, format = 'code128', height = 50, showText = true, color = DARK, background = LIGHT }: BarcodeOptions, scale = 4): string {
  const b = bars(value, format, height);
  const h = height + (showText ? 20 : 8);
  const label = showText ? `<text x="${b.width / 2}" y="${height + 15}" text-anchor="middle" font-family="monospace" font-size="10" fill="${escapeXml(color)}">${escapeXml(b.text)}</text>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${b.width * scale}" height="${h * scale}" viewBox="0 0 ${b.width} ${h}"><rect width="${b.width}" height="${h}" fill="${escapeXml(background)}"/><path d="${b.d}" fill="${escapeXml(color)}" shape-rendering="crispEdges"/>${label}</svg>`;
}

export interface BarcodeProps extends BarcodeOptions {
  className?: string;
}

/** Barcode as an SVG. Shows a message when the value does not fit the format. */
export function Barcode({ value, format = 'code128', height = 50, showText = true, color = DARK, background = LIGHT, className }: BarcodeProps) {
  const code = useMemo(() => {
    try {
      return bars(value, format, height);
    } catch (e) {
      return e instanceof Error ? e.message : 'This value does not fit the format.';
    }
  }, [value, format, height]);
  if (typeof code === 'string') return <p role="alert" className="text-sm text-danger-soft-fg">{code}</p>;
  const h = height + (showText ? 20 : 8);
  return (
    <svg role="img" aria-label={`Barcode: ${code.text}`} viewBox={`0 0 ${code.width} ${h}`} className={cn('w-full max-w-xs', className)}>
      <rect width={code.width} height={h} fill={background} />
      <path d={code.d} fill={color} shapeRendering="crispEdges" />
      {showText && (
        <text x={code.width / 2} y={height + 15} textAnchor="middle" fontFamily="monospace" fontSize={10} fill={color}>
          {code.text}
        </text>
      )}
    </svg>
  );
}
