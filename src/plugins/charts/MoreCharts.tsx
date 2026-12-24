import { useState } from 'react';
import { ChartFrame, ChartTooltip, chartColor, defaultFormat, linear, niceTicks, type TooltipState } from './core';
import { squarify } from './squarify';

const AXIS_TEXT = 'fill-fg-muted text-[11px]';
const GRID = 'stroke-border';

interface BaseProps {
  /** Read by screen readers. */
  title: string;
  description?: string;
  height?: number;
  format?: (v: number) => string;
  className?: string;
}

/* ---------------------------------------------------------------- heatmap */

export interface HeatmapProps extends Omit<BaseProps, 'height'> {
  rows: string[];
  columns: string[];
  /** One list of values for each row. `null` leaves the cell empty. */
  data: (number | null)[][];
  /** Darkest colour of the scale. */
  color?: string;
  cellHeight?: number;
  /** Print the value in each cell when there is room. */
  showValues?: boolean;
  /** Noun after the value in the tooltip, such as "orders". */
  unit?: string;
}

/** Grid of values where a stronger colour means a higher value. */
export function Heatmap({ title, description, rows, columns, data, color = chartColor(0), cellHeight = 30, showValues, unit = 'Value', format = defaultFormat, className }: HeatmapProps) {
  const [tip, setTip] = useState<TooltipState | null>(null);
  const values = data.flat().filter((v): v is number => v !== null);
  const min = Math.min(0, ...values);
  const max = Math.max(1, ...values);
  const height = rows.length * cellHeight + 24;
  // Zero stays a visible tint, so an empty cell and a zero look different.
  const shade = (v: number) => `color-mix(in oklab, ${color} ${Math.round(8 + ((v - min) / (max - min)) * 92)}%, var(--color-surface))`;
  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['', ...columns], rows: rows.map((r, i) => [r, ...columns.map((_, j) => data[i]?.[j] ?? '')]) }}
      legend={
        <div className="flex items-center justify-end gap-2 text-xs text-fg-muted">
          {format(min)}
          <span className="h-2.5 w-32 rounded-sm" style={{ background: `linear-gradient(to right, ${shade(min)}, ${shade(max)})` }} dir="ltr" />
          {format(max)}
        </div>
      }
    >
      {(width) => {
        const left = Math.min(width * 0.3, Math.max(...rows.map((r) => r.length)) * 6.6 + 12);
        const w = (width - left) / columns.length;
        const every = Math.ceil((Math.max(...columns.map((c) => c.length)) * 6.6 + 8) / w);
        return (
          <>
            <svg width={width} height={height} role="img" aria-label={title} onMouseLeave={() => setTip(null)}>
              {rows.map((r, i) => (
                <g key={r}>
                  <text x={left - 8} y={i * cellHeight + cellHeight / 2} dy="0.32em" textAnchor="end" direction="ltr" className={AXIS_TEXT}>
                    {r}
                  </text>
                  {columns.map((c, j) => {
                    const v = data[i]?.[j] ?? null;
                    const strong = v !== null && (v - min) / (max - min) > 0.5;
                    return (
                      <g key={c} onMouseEnter={() => (v === null ? setTip(null) : setTip({ x: left + (j + 0.5) * w, y: i * cellHeight + 4, title: `${r}, ${c}`, rows: [{ label: unit, value: format(v), color }] }))}>
                        <rect x={left + j * w + 1} y={i * cellHeight + 1} width={Math.max(1, w - 2)} height={cellHeight - 2} rx={4} fill={v === null ? 'transparent' : shade(v)} className={v === null ? 'stroke-border' : undefined} strokeDasharray={v === null ? '2 2' : undefined} />
                        {showValues && v !== null && w > 30 && (
                          <text x={left + (j + 0.5) * w} y={i * cellHeight + cellHeight / 2} dy="0.32em" textAnchor="middle" className="pointer-events-none text-[11px] font-medium" fill={strong ? 'var(--color-on-primary)' : 'var(--color-fg)'}>
                            {format(v)}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              ))}
              {columns.map((c, j) =>
                j % every ? null : (
                  <text key={c} x={left + (j + 0.5) * w} y={height - 8} textAnchor="middle" className={AXIS_TEXT}>
                    {c}
                  </text>
                ),
              )}
            </svg>
            <ChartTooltip tip={tip} width={width} />
          </>
        );
      }}
    </ChartFrame>
  );
}

/* ---------------------------------------------------------------- treemap */

export interface TreemapItem {
  label: string;
  value: number;
  color?: string;
  /** Smaller tiles inside this one. The value is then their sum. */
  children?: { label: string; value: number }[];
}

/** Rectangles sized by value, for shares of a whole with many parts. */
export function Treemap({ title, description, data, height = 300, format = defaultFormat, className }: BaseProps & { data: TreemapItem[] }) {
  const [tip, setTip] = useState<TooltipState | null>(null);
  const groups = data
    .map((d, i) => ({ ...d, color: d.color ?? chartColor(i), value: d.children?.length ? d.children.reduce((n, c) => n + c.value, 0) : d.value }))
    .sort((a, b) => b.value - a.value);
  const total = groups.reduce((n, g) => n + g.value, 0) || 1;
  const share = (v: number) => `${((v / total) * 100).toFixed(1)}%`;
  const fits = (text: string, w: number) => (text.length * 6.8 + 14 <= w ? text : w > 44 ? `${text.slice(0, Math.floor((w - 22) / 6.8))}…` : '');
  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['Name', 'Value', 'Share'], rows: groups.flatMap((g) => [[g.label, format(g.value), share(g.value)], ...(g.children ?? []).map((c) => [`${g.label}: ${c.label}`, format(c.value), share(c.value)])]) }}
    >
      {(width) => {
        const boxes = squarify(groups.map((g) => g.value), { x: 0, y: 0, w: width, h: height });
        const tile = (key: string, label: string, value: number, color: string, r: { x: number; y: number; w: number; h: number }, strength: number, parent?: string) => {
          const text = r.h > 22 ? fits(label, r.w) : '';
          return (
            <g key={key} onMouseEnter={() => setTip({ x: r.x + r.w / 2, y: r.y + Math.min(r.h / 2, 60), title: parent ? `${parent}: ${label}` : label, rows: [{ label: 'Value', value: format(value), color }, { label: 'Share', value: share(value), color }] })}>
              <rect x={r.x + 1} y={r.y + 1} width={Math.max(0, r.w - 2)} height={Math.max(0, r.h - 2)} rx={4} fill={`color-mix(in oklab, ${color} ${strength}%, var(--color-surface))`} stroke={color} strokeOpacity={0.45} />
              {text && (
                <text x={r.x + 8} y={r.y + 18} className="pointer-events-none fill-fg text-xs font-medium">
                  {text}
                </text>
              )}
              {text && r.h > 40 && r.w > 60 && (
                <text x={r.x + 8} y={r.y + 34} className={`pointer-events-none ${AXIS_TEXT}`}>
                  {format(value)}
                </text>
              )}
            </g>
          );
        };
        return (
          <>
            <svg width={width} height={height} role="img" aria-label={title} direction="ltr" onMouseLeave={() => setTip(null)}>
              {groups.map((g, i) => {
                const b = boxes[i]!;
                const kids = [...(g.children ?? [])].sort((x, y) => y.value - x.value);
                if (!kids.length || b.w < 50 || b.h < 60) return tile(g.label, g.label, g.value, g.color, b, 24);
                const inner = squarify(kids.map((k) => k.value), { x: b.x + 4, y: b.y + 24, w: b.w - 8, h: b.h - 28 });
                return (
                  <g key={g.label}>
                    {tile(g.label, g.label, g.value, g.color, { ...b, h: Math.min(b.h, 39) }, 10)}
                    <rect x={b.x + 1} y={b.y + 1} width={Math.max(0, b.w - 2)} height={Math.max(0, b.h - 2)} rx={4} fill="none" stroke={g.color} strokeOpacity={0.45} />
                    {kids.map((k, j) => tile(`${g.label}/${k.label}`, k.label, k.value, g.color, inner[j]!, 24, g.label))}
                  </g>
                );
              })}
            </svg>
            <ChartTooltip tip={tip} width={width} />
          </>
        );
      }}
    </ChartFrame>
  );
}

/* ------------------------------------------------------------- candlestick */

export interface Candle {
  /** Shown on the axis and in the tooltip. */
  label: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
}

/** Open, high, low and close for each period, with volume when it is given. Rising candles are hollow. */
export function CandlestickChart({ title, description, data, height = 320, format = (v) => v.toLocaleString('en-IN'), className }: BaseProps & { data: Candle[] }) {
  const [at, setAt] = useState<number | null>(null);
  const ticks = niceTicks(Math.min(...data.map((d) => d.low)), Math.max(...data.map((d) => d.high)));
  const hasVolume = data.some((d) => d.volume);
  const topVolume = Math.max(1, ...data.map((d) => d.volume ?? 0));
  const up = 'var(--color-success)';
  const down = 'var(--color-danger)';
  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['Period', 'Open', 'High', 'Low', 'Close', ...(hasVolume ? ['Volume'] : [])], rows: data.map((d) => [d.label, d.open, d.high, d.low, d.close, ...(hasVolume ? [d.volume ?? ''] : [])]) }}
    >
      {(width) => {
        const left = Math.max(...ticks.map((t) => format(t).length)) * 6.6 + 14;
        const bottom = height - 26;
        const floor = hasVolume ? bottom - height * 0.2 : bottom;
        const y = linear([ticks[0]!, ticks.at(-1)!], [floor - 6, 8]);
        const step = (width - left - 8) / data.length;
        const x = (i: number) => left + (i + 0.5) * step;
        const body = Math.max(2, Math.min(16, step * 0.62));
        const every = Math.ceil(70 / step);
        const d = at === null ? undefined : data[at];
        return (
          <>
            <svg
              width={width}
              height={height}
              role="img"
              aria-label={title}
              direction="ltr"
              onMouseLeave={() => setAt(null)}
              onMouseMove={(e) => {
                const i = Math.floor((e.clientX - e.currentTarget.getBoundingClientRect().left - left) / step);
                setAt(i >= 0 && i < data.length ? i : null);
              }}
            >
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={left} x2={width - 8} y1={y(t)} y2={y(t)} className={GRID} strokeDasharray="3 3" />
                  <text x={left - 8} y={y(t)} dy="0.32em" textAnchor="end" className={AXIS_TEXT}>
                    {format(t)}
                  </text>
                </g>
              ))}
              {at !== null && <rect x={left + at * step} y={8} width={step} height={bottom - 8} className="fill-surface-muted" />}
              {data.map((c, i) => {
                const rising = c.close >= c.open;
                const color = rising ? up : down;
                const top = y(Math.max(c.open, c.close));
                const size = Math.max(1.5, Math.abs(y(c.open) - y(c.close)));
                return (
                  <g key={i}>
                    <path d={`M${x(i)} ${y(c.high)}V${top}M${x(i)} ${top + size}V${y(c.low)}`} stroke={color} strokeWidth={1.5} />
                    <rect x={x(i) - body / 2} y={top} width={body} height={size} rx={1} fill={rising ? 'var(--color-surface)' : color} stroke={color} strokeWidth={1.5} />
                    {c.volume !== undefined && <rect x={x(i) - body / 2} y={bottom - (c.volume / topVolume) * height * 0.17} width={body} height={(c.volume / topVolume) * height * 0.17} fill={color} fillOpacity={0.35} />}
                    {i % every === 0 && (
                      <text x={x(i)} y={height - 8} textAnchor="middle" className={AXIS_TEXT}>
                        {c.label}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
            <ChartTooltip
              width={width}
              tip={
                d
                  ? {
                      x: x(at!),
                      y: Math.max(130, y(d.high)),
                      title: d.label,
                      rows: [
                        ...(['open', 'high', 'low', 'close'] as const).map((k) => ({ label: k[0]!.toUpperCase() + k.slice(1), value: format(d[k]), color: d.close >= d.open ? up : down })),
                        ...(d.volume !== undefined ? [{ label: 'Volume', value: d.volume.toLocaleString('en-IN'), color: 'var(--color-fg-subtle)' }] : []),
                      ],
                    }
                  : null
              }
            />
          </>
        );
      }}
    </ChartFrame>
  );
}
