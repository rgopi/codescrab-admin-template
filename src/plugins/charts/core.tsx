/**
 * Shared pieces for the SVG chart plugins: sizing, scales, ticks, colors,
 * legend and tooltip. Charts draw with theme tokens (--color-chart-1..8), so
 * they follow the active theme and dark mode.
 */
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/utilities/cn';
import { formatCompact } from '@/utilities/format';

export const chartColor = (i: number) => `var(--color-chart-${(i % 8) + 1})`;

export interface Series {
  name: string;
  data: number[];
  /** CSS color; defaults to the theme's chart palette. */
  color?: string;
}

/** Width of an element, kept current with a ResizeObserver. */
export function useWidth<T extends HTMLElement>(fallback = 600) {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(el.clientWidth || fallback);
    const ro = new ResizeObserver(([entry]) => entry && setWidth(Math.max(120, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, [fallback]);
  return [ref, width] as const;
}

/** Linear scale from a domain to a range. */
export function linear([d0, d1]: [number, number], [r0, r1]: [number, number]) {
  const k = d1 === d0 ? 0 : (r1 - r0) / (d1 - d0);
  return (v: number) => r0 + (v - d0) * k;
}

/** "Nice" tick values covering [min, max]. */
export function niceTicks(min: number, max: number, count = 5): number[] {
  if (min === max) {
    max = min + 1;
    min = min === 0 ? 0 : min - 1;
  }
  const raw = (max - min) / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw) ?? raw;
  const start = Math.floor(min / step) * step;
  const end = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) ticks.push(+v.toFixed(10));
  return ticks;
}

/** Smooth path through points (monotone-ish cubic, no overshoot on flat runs). */
export function smoothPath(pts: [number, number][]) {
  if (pts.length < 2) return pts.length ? `M${pts[0]![0]},${pts[0]![1]}` : '';
  let d = `M${pts[0]![0]},${pts[0]![1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]!;
    const p1 = pts[i]!;
    const p2 = pts[i + 1]!;
    const p3 = pts[i + 2] ?? p2;
    const t = 0.18;
    const c1: [number, number] = [p1[0] + (p2[0] - p0[0]) * t, p1[1] + (p2[1] - p0[1]) * t];
    const c2: [number, number] = [p2[0] - (p3[0] - p1[0]) * t, p2[1] - (p3[1] - p1[1]) * t];
    // Keep control points inside the segment's vertical span to avoid bumps.
    const lo = Math.min(p1[1], p2[1]);
    const hi = Math.max(p1[1], p2[1]);
    c1[1] = Math.min(Math.max(c1[1], lo), hi);
    c2[1] = Math.min(Math.max(c2[1], lo), hi);
    d += `C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}

export const linePath = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x},${y}`).join('');

/** Point on a circle; angle 0 is 12 o'clock, clockwise, in degrees. */
export function polar(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
}

/** Ring or pie slice between two angles. */
export function arcPath(cx: number, cy: number, r: number, inner: number, from: number, to: number) {
  const sweep = Math.min(to - from, 359.999);
  const [x1, y1] = polar(cx, cy, r, from);
  const [x2, y2] = polar(cx, cy, r, from + sweep);
  const large = sweep > 180 ? 1 : 0;
  if (inner <= 0) return `M${cx},${cy}L${x1},${y1}A${r},${r} 0 ${large} 1 ${x2},${y2}Z`;
  const [x3, y3] = polar(cx, cy, inner, from + sweep);
  const [x4, y4] = polar(cx, cy, inner, from);
  return `M${x1},${y1}A${r},${r} 0 ${large} 1 ${x2},${y2}L${x3},${y3}A${inner},${inner} 0 ${large} 0 ${x4},${y4}Z`;
}

export const defaultFormat = (v: number) => (Math.abs(v) >= 10000 ? formatCompact(v) : v.toLocaleString('en-IN'));

/* ------------------------------------------------------------------ */

export interface LegendItem {
  label: string;
  color: string;
  value?: ReactNode;
  hidden?: boolean;
}

/** Clickable legend; toggling hides a series. */
export function Legend({ items, onToggle, className }: { items: LegendItem[]; onToggle?: (i: number) => void; className?: string }) {
  return (
    <ul className={cn('flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs', className)}>
      {items.map((it, i) => (
        <li key={it.label}>
          <button
            type="button"
            disabled={!onToggle}
            aria-pressed={onToggle ? !it.hidden : undefined}
            onClick={() => onToggle?.(i)}
            className={cn('inline-flex items-center gap-1.5 rounded px-1 text-fg-muted', onToggle && 'hover:text-fg', it.hidden && 'opacity-40 line-through')}
          >
            <span className="size-2.5 shrink-0 rounded-sm" style={{ background: it.color }} />
            {it.label}
            {it.value !== undefined && <span className="font-medium text-fg">{it.value}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

export interface TooltipState {
  x: number;
  y: number;
  title?: ReactNode;
  rows: { label: string; value: ReactNode; color: string }[];
}

/** Absolutely positioned tooltip inside the chart frame. */
export function ChartTooltip({ tip, width }: { tip: TooltipState | null; width: number }) {
  if (!tip) return null;
  const flip = tip.x > width * 0.6;
  return (
    <div
      role="status"
      className="pointer-events-none absolute z-10 min-w-32 rounded-control border border-border bg-surface-raised px-3 py-2 text-xs shadow-popover"
      style={{ top: Math.max(0, tip.y - 12), left: tip.x, transform: `translate(${flip ? 'calc(-100% - 12px)' : '12px'}, -100%)` }}
    >
      {tip.title && <div className="mb-1 font-semibold text-fg">{tip.title}</div>}
      {tip.rows.map((r) => (
        <div key={r.label} className="flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-1.5 text-fg-muted">
            <span className="size-2 rounded-full" style={{ background: r.color }} />
            {r.label}
          </span>
          <span className="font-medium tabular-nums text-fg">{r.value}</span>
        </div>
      ))}
    </div>
  );
}

/** Common wrapper: title for screen readers, data table fallback, legend. */
export function ChartFrame({
  title,
  description,
  height,
  children,
  legend,
  table,
  className,
}: {
  title: string;
  description?: string;
  height: number;
  children: (width: number) => ReactNode;
  legend?: ReactNode;
  /** Hidden data table that screen readers can browse. */
  table?: { headers: string[]; rows: (string | number)[][] };
  className?: string;
}) {
  const [ref, width] = useWidth<HTMLDivElement>();
  return (
    <figure className={cn('w-full min-w-0', className)}>
      {/* The drawing is absolutely positioned so its pixel width never props up the
          surrounding grid or flex column; the observer then sees the real width. */}
      <div ref={ref} className="relative w-full" style={{ height }}>
        <div className="absolute inset-0">{children(width)}</div>
      </div>
      {legend && <div className="mt-3">{legend}</div>}
      <figcaption className="sr-only">
        {title}
        {description ? `. ${description}` : ''}
      </figcaption>
      {table && (
        // Tables do not shrink to the 1px of sr-only, so the wrapper clips it.
        <div className="sr-only">
        <table>
          <caption>{title}</caption>
          <thead>
            <tr>
              {table.headers.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (j === 0 ? <th key={j} scope="row">{c}</th> : <td key={j}>{c}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      )}
    </figure>
  );
}
