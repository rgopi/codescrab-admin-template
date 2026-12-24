import { useMemo, useState, type MouseEvent, type ReactNode } from 'react';
import { cn } from '@/utilities/cn';
import {
  ChartFrame,
  ChartTooltip,
  Legend,
  arcPath,
  chartColor,
  defaultFormat,
  linePath,
  linear,
  niceTicks,
  polar,
  smoothPath,
  type Series,
  type TooltipState,
} from './core';

export type { Series } from './core';

interface CommonProps {
  /** Read by screen readers; also used for the hidden data table. */
  title: string;
  description?: string;
  height?: number;
  showLegend?: boolean;
  className?: string;
  /** Formats values in axes and tooltips. */
  format?: (v: number) => string;
}

const AXIS_TEXT = 'fill-fg-subtle text-[11px]';
const GRID = 'stroke-border';

function useToggles(n: number) {
  const [hidden, setHidden] = useState<boolean[]>(() => Array(n).fill(false));
  const toggle = (i: number) => setHidden((h) => h.map((v, j) => (j === i ? !v : v)));
  return [hidden, toggle] as const;
}

/* ------------------------------------------------------------------ */
/* Line and area                                                       */
/* ------------------------------------------------------------------ */

export interface LineChartProps extends CommonProps {
  labels: string[];
  series: Series[];
  /** Fill under each line. */
  area?: boolean;
  /** Stack areas on top of each other. */
  stacked?: boolean;
  smooth?: boolean;
  showDots?: boolean;
  /** Start the y axis at zero (default true). */
  zeroBased?: boolean;
}

export function LineChart({
  title,
  description,
  labels,
  series,
  height = 280,
  area,
  stacked,
  smooth = true,
  showDots,
  zeroBased = true,
  showLegend = true,
  format = defaultFormat,
  className,
}: LineChartProps) {
  const [hidden, toggle] = useToggles(series.length);
  const [hover, setHover] = useState<number | null>(null);
  const visible = series.map((s, i) => ({ ...s, i, color: s.color ?? chartColor(i) })).filter((s) => !hidden[s.i]);

  // Cumulative values when stacked.
  const stackedData = useMemo(() => {
    const acc = labels.map(() => 0);
    return visible.map((s) => s.data.map((v, j) => (stacked ? (acc[j] = acc[j]! + v) : v)));
  }, [visible, labels, stacked]);

  const all = stackedData.flat();
  const ticks = niceTicks(zeroBased ? Math.min(0, ...all) : Math.min(...all), Math.max(1, ...all));
  const yMin = ticks[0]!;
  const yMax = ticks[ticks.length - 1]!;
  const padL = Math.max(...ticks.map((t) => format(t).length)) * 6.5 + 14;
  const padB = 26;
  const padT = 10;

  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['Label', ...series.map((s) => s.name)], rows: labels.map((l, j) => [l, ...series.map((s) => s.data[j] ?? '')]) }}
      legend={showLegend && series.length > 1 && <Legend items={series.map((s, i) => ({ label: s.name, color: s.color ?? chartColor(i), hidden: hidden[i] }))} onToggle={toggle} />}
    >
      {(width) => {
        const x = linear([0, Math.max(1, labels.length - 1)], [padL, width - 12]);
        const y = linear([yMin, yMax], [height - padB, padT]);
        const step = Math.ceil(labels.length / Math.max(2, Math.floor((width - padL) / 70)));
        const onMove = (e: MouseEvent<SVGRectElement>) => {
          const r = e.currentTarget.getBoundingClientRect();
          const j = Math.round(((e.clientX - r.left) / r.width) * (labels.length - 1));
          setHover(Math.min(labels.length - 1, Math.max(0, j)));
        };
        const tip: TooltipState | null =
          hover === null
            ? null
            : {
                x: x(hover),
                y: y(Math.max(...stackedData.map((d) => d[hover] ?? yMin))),
                title: labels[hover],
                rows: visible.map((s) => ({ label: s.name, value: format(s.data[hover] ?? 0), color: s.color })),
              };
        return (
          <>
            <svg width={width} height={height} role="img" aria-label={title} className="overflow-visible">
              {ticks.map((t) => (
                <g key={t}>
                  <line x1={padL} x2={width - 12} y1={y(t)} y2={y(t)} className={GRID} strokeDasharray={t === 0 ? undefined : '3 3'} />
                  <text x={padL - 8} y={y(t)} dy="0.32em" textAnchor="end" className={AXIS_TEXT}>
                    {format(t)}
                  </text>
                </g>
              ))}
              {labels.map((l, j) =>
                j % step === 0 ? (
                  <text key={l + j} x={x(j)} y={height - 8} textAnchor="middle" className={AXIS_TEXT}>
                    {l}
                  </text>
                ) : null,
              )}
              {[...visible].reverse().map((s) => {
                const k = visible.indexOf(s);
                const pts = stackedData[k]!.map((v, j) => [x(j), y(v)] as [number, number]);
                const base = stacked && k > 0 ? stackedData[k - 1]!.map((v, j) => [x(j), y(v)] as [number, number]) : pts.map(([px]) => [px, y(Math.max(yMin, 0))] as [number, number]);
                const d = smooth ? smoothPath(pts) : linePath(pts);
                const back = smooth ? smoothPath([...base].reverse()) : linePath([...base].reverse());
                return (
                  <g key={s.name}>
                    {area && <path d={`${d}L${back.slice(1)}Z`} fill={s.color} fillOpacity={stacked ? 0.35 : 0.15} />}
                    <path d={d} fill="none" stroke={s.color} strokeWidth={2.25} strokeLinejoin="round" strokeLinecap="round" />
                    {(showDots || hover !== null) &&
                      pts.map(([px, py], j) =>
                        showDots || j === hover ? <circle key={j} cx={px} cy={py} r={j === hover ? 4.5 : 3} fill="var(--color-surface)" stroke={s.color} strokeWidth={2} /> : null,
                      )}
                  </g>
                );
              })}
              {hover !== null && <line x1={x(hover)} x2={x(hover)} y1={padT} y2={height - padB} className="stroke-border-strong" strokeDasharray="4 3" />}
              <rect x={padL} y={0} width={Math.max(0, width - padL - 12)} height={height - padB} fill="transparent" onMouseMove={onMove} onMouseLeave={() => setHover(null)} />
            </svg>
            <ChartTooltip tip={tip} width={width} />
          </>
        );
      }}
    </ChartFrame>
  );
}

export const AreaChart = (props: Omit<LineChartProps, 'area'>) => <LineChart {...props} area />;

/* ------------------------------------------------------------------ */
/* Bars                                                                */
/* ------------------------------------------------------------------ */

export interface BarChartProps extends CommonProps {
  labels: string[];
  series: Series[];
  horizontal?: boolean;
  stacked?: boolean;
  /** Corner radius of bars. */
  radius?: number;
}

export function BarChart({ title, description, labels, series, height = 280, horizontal, stacked, radius = 4, showLegend = true, format = defaultFormat, className }: BarChartProps) {
  const [hidden, toggle] = useToggles(series.length);
  const [hover, setHover] = useState<number | null>(null);
  const visible = series.map((s, i) => ({ ...s, i, color: s.color ?? chartColor(i) })).filter((s) => !hidden[s.i]);
  const totals = labels.map((_, j) => visible.reduce((a, s) => a + Math.max(0, s.data[j] ?? 0), 0));
  const maxV = stacked ? Math.max(1, ...totals) : Math.max(1, ...visible.flatMap((s) => s.data));
  const ticks = niceTicks(0, maxV);
  const top = ticks[ticks.length - 1]!;
  const labelW = horizontal ? Math.min(120, Math.max(...labels.map((l) => l.length)) * 6.5 + 12) : Math.max(...ticks.map((t) => format(t).length)) * 6.5 + 14;
  const padB = 26;

  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['Label', ...series.map((s) => s.name)], rows: labels.map((l, j) => [l, ...series.map((s) => s.data[j] ?? '')]) }}
      legend={showLegend && series.length > 1 && <Legend items={series.map((s, i) => ({ label: s.name, color: s.color ?? chartColor(i), hidden: hidden[i] }))} onToggle={toggle} />}
    >
      {(width) => {
        const plotL = labelW;
        const plotR = width - 12;
        const plotT = 8;
        const plotB = height - padB;
        const band = ((horizontal ? plotB - plotT : plotR - plotL) / Math.max(1, labels.length));
        const inner = band * 0.7;
        /** Leaves out labels that would overlap. The tooltip and the table keep them all. */
        const every = horizontal ? 1 : Math.max(1, Math.ceil((Math.max(...labels.map((l) => l.length)) * 5.5 + 4) / band));
        const barW = stacked ? inner : inner / Math.max(1, visible.length);
        const v = horizontal ? linear([0, top], [plotL, plotR]) : linear([0, top], [plotB, plotT]);
        const tip: TooltipState | null =
          hover === null
            ? null
            : {
                x: horizontal ? v(stacked ? totals[hover]! : Math.max(...visible.map((s) => s.data[hover] ?? 0))) : plotL + band * hover + band / 2,
                y: horizontal ? plotT + band * hover + band / 2 : v(stacked ? totals[hover]! : Math.max(...visible.map((s) => s.data[hover] ?? 0))),
                title: labels[hover],
                rows: visible.map((s) => ({ label: s.name, value: format(s.data[hover] ?? 0), color: s.color })),
              };
        return (
          <>
            <svg width={width} height={height} role="img" aria-label={title}>
              {ticks.map((t) =>
                horizontal ? (
                  <g key={t}>
                    <line x1={v(t)} x2={v(t)} y1={plotT} y2={plotB} className={GRID} strokeDasharray={t ? '3 3' : undefined} />
                    <text x={v(t)} y={height - 8} textAnchor="middle" className={AXIS_TEXT}>
                      {format(t)}
                    </text>
                  </g>
                ) : (
                  <g key={t}>
                    <line x1={plotL} x2={plotR} y1={v(t)} y2={v(t)} className={GRID} strokeDasharray={t ? '3 3' : undefined} />
                    <text x={plotL - 8} y={v(t)} dy="0.32em" textAnchor="end" className={AXIS_TEXT}>
                      {format(t)}
                    </text>
                  </g>
                ),
              )}
              {labels.map((l, j) => {
                const start = (horizontal ? plotT : plotL) + band * j + (band - inner) / 2;
                let acc = 0;
                return (
                  <g key={l + j} onMouseEnter={() => setHover(j)} onMouseLeave={() => setHover(null)}>
                    <rect
                      x={horizontal ? plotL : plotL + band * j}
                      y={horizontal ? plotT + band * j : plotT}
                      width={horizontal ? plotR - plotL : band}
                      height={horizontal ? band : plotB - plotT}
                      className={cn('fill-transparent', hover === j && 'fill-surface-muted')}
                    />
                    {visible.map((s, k) => {
                      const val = Math.max(0, s.data[j] ?? 0);
                      const from = stacked ? acc : 0;
                      acc += val;
                      const pos = stacked ? start : start + barW * k;
                      const a = v(from);
                      const b = v(from + val);
                      const r = Math.min(radius, barW / 2);
                      return horizontal ? (
                        <rect key={s.name} x={a} y={pos} width={Math.max(0, b - a)} height={Math.max(1, barW - (stacked ? 0 : 2))} rx={stacked ? 0 : r} fill={s.color} />
                      ) : (
                        <rect key={s.name} x={pos} y={b} width={Math.max(1, barW - (stacked ? 0 : 2))} height={Math.max(0, a - b)} rx={stacked ? 0 : r} fill={s.color} />
                      );
                    })}
                    <text
                      x={horizontal ? plotL - 8 : plotL + band * j + band / 2}
                      y={horizontal ? plotT + band * j + band / 2 : height - 8}
                      dy={horizontal ? '0.32em' : undefined}
                      textAnchor={horizontal ? 'end' : 'middle'}
                      className={AXIS_TEXT}
                    >
                      {j % every ? '' : horizontal && l.length > 16 ? `${l.slice(0, 15)}…` : l}
                    </text>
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

export const HorizontalBarChart = (props: Omit<BarChartProps, 'horizontal'>) => <BarChart {...props} horizontal />;

/* ------------------------------------------------------------------ */
/* Pie and doughnut                                                    */
/* ------------------------------------------------------------------ */

export interface Slice {
  label: string;
  value: number;
  color?: string;
}

export interface PieChartProps extends CommonProps {
  data: Slice[];
  /** Inner radius as a share of the outer radius (0 = pie, 0.6 = doughnut). */
  innerRatio?: number;
  /** Text in the middle of a doughnut. Defaults to the total. */
  center?: ReactNode;
  centerLabel?: string;
}

export function PieChart({ title, description, data, height = 260, innerRatio = 0, center, centerLabel = 'Total', showLegend = true, format = defaultFormat, className }: PieChartProps) {
  const [hidden, toggle] = useToggles(data.length);
  const [hover, setHover] = useState<number | null>(null);
  const items = data.map((d, i) => ({ ...d, i, color: d.color ?? chartColor(i) }));
  const shown = items.filter((d) => !hidden[d.i] && d.value > 0);
  const total = shown.reduce((a, d) => a + d.value, 0);
  const pct = (v: number) => `${((v / (total || 1)) * 100).toFixed(1)}%`;

  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['Label', 'Value', 'Share'], rows: data.map((d) => [d.label, d.value, pct(d.value)]) }}
      legend={showLegend && <Legend items={items.map((d) => ({ label: d.label, color: d.color, hidden: hidden[d.i], value: format(d.value) }))} onToggle={toggle} />}
    >
      {(width) => {
        const r = Math.min(width, height) / 2 - 6;
        const cx = width / 2;
        const cy = height / 2;
        let angle = 0;
        const slices = shown.map((d) => {
          const from = angle;
          angle += (d.value / (total || 1)) * 360;
          return { ...d, from, to: angle };
        });
        const h = hover !== null ? slices.find((s) => s.i === hover) : undefined;
        const tip: TooltipState | null = h
          ? (() => {
              const [tx, ty] = polar(cx, cy, r * (innerRatio ? (1 + innerRatio) / 2 : 0.6), (h.from + h.to) / 2);
              return { x: tx, y: ty, rows: [{ label: h.label, value: `${format(h.value)} (${pct(h.value)})`, color: h.color }] };
            })()
          : null;
        return (
          <>
            <svg width={width} height={height} role="img" aria-label={title}>
              {slices.map((s) => {
                const [ox, oy] = polar(0, 0, hover === s.i ? 5 : 0, (s.from + s.to) / 2);
                return (
                  <path
                    key={s.label}
                    d={arcPath(cx, cy, r, r * innerRatio, s.from, s.to)}
                    fill={s.color}
                    stroke="var(--color-surface)"
                    strokeWidth={2}
                    transform={`translate(${ox} ${oy})`}
                    className="transition-transform duration-150"
                    onMouseEnter={() => setHover(s.i)}
                    onMouseLeave={() => setHover(null)}
                  />
                );
              })}
              {innerRatio > 0 && (
                <>
                  <text x={cx} y={cy - 4} textAnchor="middle" className="fill-fg text-xl font-semibold">
                    {typeof center === 'string' || typeof center === 'number' ? center : center ? '' : format(total)}
                  </text>
                  <text x={cx} y={cy + 16} textAnchor="middle" className={AXIS_TEXT}>
                    {centerLabel}
                  </text>
                </>
              )}
            </svg>
            <ChartTooltip tip={tip} width={width} />
          </>
        );
      }}
    </ChartFrame>
  );
}

export const DoughnutChart = (props: Omit<PieChartProps, 'innerRatio'> & { innerRatio?: number }) => <PieChart innerRatio={0.62} {...props} />;

/* ------------------------------------------------------------------ */
/* Polar area                                                          */
/* ------------------------------------------------------------------ */

export function PolarAreaChart({ title, description, data, height = 280, showLegend = true, format = defaultFormat, className }: CommonProps & { data: Slice[] }) {
  const [hover, setHover] = useState<number | null>(null);
  const maxV = Math.max(1, ...data.map((d) => d.value));
  const rings = niceTicks(0, maxV, 4);
  const top = rings[rings.length - 1]!;
  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['Label', 'Value'], rows: data.map((d) => [d.label, d.value]) }}
      legend={showLegend && <Legend items={data.map((d, i) => ({ label: d.label, color: d.color ?? chartColor(i), value: format(d.value) }))} />}
    >
      {(width) => {
        const R = Math.min(width, height) / 2 - 8;
        const cx = width / 2;
        const cy = height / 2;
        const seg = 360 / data.length;
        const h = hover !== null ? data[hover] : undefined;
        const tip: TooltipState | null =
          h && hover !== null
            ? (() => {
                const [tx, ty] = polar(cx, cy, (h.value / top) * R * 0.7, seg * hover + seg / 2);
                return { x: tx, y: ty, rows: [{ label: h.label, value: format(h.value), color: h.color ?? chartColor(hover) }] };
              })()
            : null;
        return (
          <>
            <svg width={width} height={height} role="img" aria-label={title}>
              {rings.slice(1).map((t) => (
                <circle key={t} cx={cx} cy={cy} r={(t / top) * R} fill="none" className={GRID} />
              ))}
              {data.map((d, i) => (
                <path
                  key={d.label}
                  d={arcPath(cx, cy, Math.max(2, (d.value / top) * R), 0, seg * i, seg * (i + 1))}
                  fill={d.color ?? chartColor(i)}
                  fillOpacity={hover === null || hover === i ? 0.75 : 0.35}
                  stroke="var(--color-surface)"
                  strokeWidth={2}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                />
              ))}
            </svg>
            <ChartTooltip tip={tip} width={width} />
          </>
        );
      }}
    </ChartFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Radar                                                               */
/* ------------------------------------------------------------------ */

export function RadarChart({ title, description, labels, series, height = 300, max, showLegend = true, format = defaultFormat, className }: CommonProps & { labels: string[]; series: Series[]; max?: number }) {
  const [hidden, toggle] = useToggles(series.length);
  const top = max ?? niceTicks(0, Math.max(1, ...series.flatMap((s) => s.data)), 4).at(-1)!;
  const levels = [0.25, 0.5, 0.75, 1];
  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['Axis', ...series.map((s) => s.name)], rows: labels.map((l, j) => [l, ...series.map((s) => s.data[j] ?? '')]) }}
      legend={showLegend && <Legend items={series.map((s, i) => ({ label: s.name, color: s.color ?? chartColor(i), hidden: hidden[i] }))} onToggle={toggle} />}
    >
      {(width) => {
        const R = Math.min(width, height) / 2 - 30;
        const cx = width / 2;
        const cy = height / 2;
        const ang = (j: number) => (360 / labels.length) * j;
        const ring = (f: number) => labels.map((_, j) => polar(cx, cy, R * f, ang(j)));
        return (
          <svg width={width} height={height} role="img" aria-label={title}>
            {levels.map((f) => (
              <path key={f} d={`${linePath(ring(f))}Z`} fill="none" className={GRID} />
            ))}
            {labels.map((l, j) => {
              const [x2, y2] = polar(cx, cy, R, ang(j));
              const [lx, ly] = polar(cx, cy, R + 16, ang(j));
              return (
                <g key={l}>
                  <line x1={cx} y1={cy} x2={x2} y2={y2} className={GRID} />
                  <text x={lx} y={ly} dy="0.32em" textAnchor={Math.abs(lx - cx) < 4 ? 'middle' : lx > cx ? 'start' : 'end'} className={AXIS_TEXT}>
                    {l}
                  </text>
                </g>
              );
            })}
            <text x={cx + 3} y={cy - R} dy="-0.2em" className={AXIS_TEXT}>
              {format(top)}
            </text>
            {series.map((s, i) =>
              hidden[i] ? null : (
                <g key={s.name}>
                  <path
                    d={`${linePath(s.data.map((v, j) => polar(cx, cy, (Math.max(0, v) / top) * R, ang(j))))}Z`}
                    fill={s.color ?? chartColor(i)}
                    fillOpacity={0.18}
                    stroke={s.color ?? chartColor(i)}
                    strokeWidth={2}
                  />
                  {s.data.map((v, j) => {
                    const [px, py] = polar(cx, cy, (Math.max(0, v) / top) * R, ang(j));
                    return (
                      <circle key={j} cx={px} cy={py} r={3} fill={s.color ?? chartColor(i)}>
                        <title>{`${s.name}, ${labels[j]}: ${format(v)}`}</title>
                      </circle>
                    );
                  })}
                </g>
              ),
            )}
          </svg>
        );
      }}
    </ChartFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Scatter and bubble                                                  */
/* ------------------------------------------------------------------ */

export interface ScatterSeries {
  name: string;
  points: { x: number; y: number; r?: number; label?: string }[];
  color?: string;
}

export function ScatterChart({
  title,
  description,
  series,
  height = 300,
  bubble,
  xLabel,
  yLabel,
  showLegend = true,
  format = defaultFormat,
  className,
}: CommonProps & { series: ScatterSeries[]; bubble?: boolean; xLabel?: string; yLabel?: string }) {
  const [hidden, toggle] = useToggles(series.length);
  const [tip, setTip] = useState<TooltipState | null>(null);
  const pts = series.flatMap((s) => s.points);
  const xt = niceTicks(Math.min(...pts.map((p) => p.x)), Math.max(...pts.map((p) => p.x)));
  const yt = niceTicks(Math.min(0, ...pts.map((p) => p.y)), Math.max(...pts.map((p) => p.y)));
  const maxR = Math.max(1, ...pts.map((p) => p.r ?? 1));
  const padL = Math.max(...yt.map((t) => format(t).length)) * 6.5 + 14 + (yLabel ? 14 : 0);
  const padB = 28 + (xLabel ? 14 : 0);
  return (
    <ChartFrame
      title={title}
      description={description}
      height={height}
      className={className}
      table={{ headers: ['Series', 'X', 'Y', ...(bubble ? ['Size'] : [])], rows: series.flatMap((s) => s.points.map((p) => [s.name, p.x, p.y, ...(bubble ? [p.r ?? ''] : [])])) }}
      legend={showLegend && series.length > 1 && <Legend items={series.map((s, i) => ({ label: s.name, color: s.color ?? chartColor(i), hidden: hidden[i] }))} onToggle={toggle} />}
    >
      {(width) => {
        // Keep the largest bubbles inside the plot.
        const inset = bubble ? 26 : 6;
        const x = linear([xt[0]!, xt.at(-1)!], [padL + inset, width - 14 - inset]);
        const y = linear([yt[0]!, yt.at(-1)!], [height - padB - inset, 10 + inset]);
        return (
          <>
            <svg width={width} height={height} role="img" aria-label={title} className="overflow-visible">
              {yt.map((t) => (
                <g key={t}>
                  <line x1={padL} x2={width - 14} y1={y(t)} y2={y(t)} className={GRID} strokeDasharray="3 3" />
                  <text x={padL - 8} y={y(t)} dy="0.32em" textAnchor="end" className={AXIS_TEXT}>
                    {format(t)}
                  </text>
                </g>
              ))}
              {xt.map((t) => (
                <text key={t} x={x(t)} y={height - padB + 18} textAnchor="middle" className={AXIS_TEXT}>
                  {format(t)}
                </text>
              ))}
              {xLabel && (
                <text x={(padL + width) / 2} y={height - 4} textAnchor="middle" className={AXIS_TEXT}>
                  {xLabel}
                </text>
              )}
              {yLabel && (
                <text transform={`translate(10 ${height / 2}) rotate(-90)`} textAnchor="middle" className={AXIS_TEXT}>
                  {yLabel}
                </text>
              )}
              {series.map((s, i) =>
                hidden[i] ? null : (
                  <g key={s.name}>
                    {s.points.map((p, j) => {
                      const color = s.color ?? chartColor(i);
                      const r = bubble ? 4 + Math.sqrt((p.r ?? 1) / maxR) * 22 : 5;
                      return (
                        <circle
                          key={j}
                          cx={x(p.x)}
                          cy={y(p.y)}
                          r={r}
                          fill={color}
                          fillOpacity={bubble ? 0.45 : 0.8}
                          stroke={color}
                          strokeWidth={1.5}
                          onMouseEnter={() =>
                            setTip({
                              x: x(p.x),
                              y: y(p.y) - r,
                              title: p.label ?? s.name,
                              rows: [
                                { label: xLabel ?? 'X', value: format(p.x), color },
                                { label: yLabel ?? 'Y', value: format(p.y), color },
                                ...(bubble && p.r !== undefined ? [{ label: 'Size', value: format(p.r), color }] : []),
                              ],
                            })
                          }
                          onMouseLeave={() => setTip(null)}
                        />
                      );
                    })}
                  </g>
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

export const BubbleChart = (props: Omit<Parameters<typeof ScatterChart>[0], 'bubble'>) => <ScatterChart {...props} bubble />;

/* ------------------------------------------------------------------ */
/* Funnel                                                              */
/* ------------------------------------------------------------------ */

export function FunnelChart({ title, description, data, height = 280, format = defaultFormat, className }: CommonProps & { data: Slice[] }) {
  const first = data[0]?.value || 1;
  return (
    <ChartFrame title={title} description={description} height={height} className={className} table={{ headers: ['Stage', 'Value', 'Of first stage'], rows: data.map((d) => [d.label, d.value, `${((d.value / first) * 100).toFixed(1)}%`]) }}>
      {(width) => {
        const rowH = height / data.length;
        const maxW = width * 0.62;
        const w = (v: number) => Math.max(8, (v / first) * maxW);
        const cx = maxW / 2 + 4;
        return (
          <svg width={width} height={height} role="img" aria-label={title}>
            {data.map((d, i) => {
              const top = w(d.value) / 2;
              const bottom = w(data[i + 1]?.value ?? d.value * 0.8) / 2;
              const y0 = i * rowH + 2;
              const y1 = (i + 1) * rowH - 2;
              return (
                <g key={d.label}>
                  <path d={`M${cx - top},${y0}L${cx + top},${y0}L${cx + bottom},${y1}L${cx - bottom},${y1}Z`} fill={d.color ?? chartColor(i)} />
                  <text x={maxW + 20} y={(y0 + y1) / 2 - 7} className="fill-fg text-xs font-medium">
                    {d.label}
                  </text>
                  <text x={maxW + 20} y={(y0 + y1) / 2 + 9} className={AXIS_TEXT}>
                    {format(d.value)} · {((d.value / first) * 100).toFixed(1)}%
                  </text>
                </g>
              );
            })}
          </svg>
        );
      }}
    </ChartFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Gauge                                                               */
/* ------------------------------------------------------------------ */

export interface GaugeBand {
  /** Upper bound of this band. */
  to: number;
  color: string;
}

export function GaugeChart({
  title,
  value,
  min = 0,
  max = 100,
  label,
  bands,
  height = 180,
  format = (v) => `${Math.round(v)}`,
  className,
}: { title: string; value: number; min?: number; max?: number; label?: string; bands?: GaugeBand[]; height?: number; format?: (v: number) => string; className?: string }) {
  const clamped = Math.min(max, Math.max(min, value));
  const toDeg = linear([min, max], [-120, 120]);
  return (
    <ChartFrame title={`${title}: ${format(value)}`} height={height} className={className}>
      {(width) => {
        const r = Math.min(width / 2, height * 0.62) - 10;
        const cx = width / 2;
        const cy = r + 12;
        const stroke = Math.max(10, r * 0.16);
        const ring = (from: number, to: number) => arcPath(cx, cy, r, r - stroke, toDeg(from) + 360, toDeg(to) + 360).replace(/NaN/g, '0');
        const [nx, ny] = polar(cx, cy, r - stroke - 8, toDeg(clamped));
        let last = min;
        return (
          <svg width={width} height={height} role="img" aria-label={`${title}: ${format(value)} of ${format(max)}`}>
            <path d={ring(min, max)} className="fill-surface-muted" />
            {bands
              ? bands.map((b) => {
                  const d = ring(last, Math.min(b.to, max));
                  last = b.to;
                  return <path key={b.to} d={d} fill={b.color} fillOpacity={0.85} />;
                })
              : clamped > min && <path d={ring(min, clamped)} fill={chartColor(0)} />}
            <line x1={cx} y1={cy} x2={nx} y2={ny} className="stroke-fg" strokeWidth={3} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={6} className="fill-fg" />
            <text x={cx} y={cy + 30} textAnchor="middle" className="fill-fg text-2xl font-semibold">
              {format(value)}
            </text>
            {label && (
              <text x={cx} y={cy + 48} textAnchor="middle" className={AXIS_TEXT}>
                {label}
              </text>
            )}
            <text x={polar(cx, cy, r - stroke / 2, -120)[0]} y={cy + r * 0.62} textAnchor="middle" className={AXIS_TEXT}>
              {format(min)}
            </text>
            <text x={polar(cx, cy, r - stroke / 2, 120)[0]} y={cy + r * 0.62} textAnchor="middle" className={AXIS_TEXT}>
              {format(max)}
            </text>
          </svg>
        );
      }}
    </ChartFrame>
  );
}

/* ------------------------------------------------------------------ */
/* Sparkline                                                           */
/* ------------------------------------------------------------------ */

/** Tiny inline trend line or bar strip for tables and stat cards. */
export function Sparkline({
  data,
  width = 120,
  height = 32,
  type = 'line',
  area = true,
  color = chartColor(0),
  label,
  className,
}: {
  data: number[];
  width?: number;
  height?: number;
  type?: 'line' | 'bar';
  area?: boolean;
  color?: string;
  /** Accessible description, e.g. "Revenue, last 12 weeks, rising". */
  label?: string;
  className?: string;
}) {
  const lo = Math.min(...data);
  const hi = Math.max(...data);
  const x = linear([0, Math.max(1, data.length - 1)], [2, width - 2]);
  const y = linear([lo, hi === lo ? lo + 1 : hi], [height - 2, 2]);
  const pts = data.map((v, i) => [x(i), y(v)] as [number, number]);
  const d = smoothPath(pts);
  const bw = (width - 4) / data.length;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" role="img" aria-label={label ?? `Trend from ${lo} to ${hi}`} className={cn('overflow-visible', className)}>
      {type === 'bar' ? (
        data.map((v, i) => {
          const h = Math.max(1.5, ((v - Math.min(0, lo)) / ((hi - Math.min(0, lo)) || 1)) * (height - 2));
          return <rect key={i} x={2 + i * bw + 0.75} y={height - h} width={Math.max(1, bw - 1.5)} height={h} rx={1} fill={color} />;
        })
      ) : (
        <>
          {area && <path d={`${d}L${width - 2},${height}L2,${height}Z`} fill={color} fillOpacity={0.15} />}
          <path d={d} fill="none" stroke={color} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={pts.at(-1)?.[0]} cy={pts.at(-1)?.[1]} r={2.5} fill={color} />
        </>
      )}
    </svg>
  );
}
