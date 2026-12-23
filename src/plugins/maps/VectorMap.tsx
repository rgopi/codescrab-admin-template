import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import type { MapRegion } from './types';

export interface MapMarker {
  id: string;
  /** Position in map units; use projectWorld / projectIndia for longitude and latitude. */
  x: number;
  y: number;
  label: string;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  /** Radius in px at zoom 1. Default 5. */
  size?: number;
  /** Opens in a popup when the marker is clicked, or focused and Enter pressed. */
  popup?: ReactNode;
  /** Rings that pulse around the marker. Default true. */
  pulse?: boolean;
}

/** A line across the map, such as a delivery route. Points are in map units, like markers. */
export interface MapRoute {
  id: string;
  label: string;
  points: [number, number][];
  tone?: MapMarker['tone'];
  dashed?: boolean;
  /** Curve between points (flights) instead of straight lines (roads). */
  curved?: boolean;
}

export interface VectorMapProps {
  regions: MapRegion[];
  viewBox: string;
  /** Accessible name for the map. */
  label: string;
  /** Values per region id for a choropleth. */
  values?: Record<string, number>;
  /** Number of colour steps. Default 5. */
  steps?: number;
  /** quantile (default) gives each colour the same number of regions; linear splits the value range evenly. */
  scale?: 'quantile' | 'linear';
  formatValue?: (v: number) => string;
  /** Selected region ids (controlled). */
  selected?: string[];
  onSelect?: (region: MapRegion) => void;
  /** Extra tooltip content. */
  renderTooltip?: (region: MapRegion, value: number | undefined) => ReactNode;
  markers?: MapMarker[];
  /** Lines drawn under the markers. */
  routes?: MapRoute[];
  /** Show the zoom buttons and allow drag to pan. Default true. */
  zoomable?: boolean;
  /** Zoom to this region id. */
  focus?: string | null;
  legend?: boolean;
  /** Draw region names at their label points (good for India). */
  showLabels?: boolean | ((r: MapRegion) => string | undefined);
  className?: string;
}

const MARKER: Record<NonNullable<MapMarker['tone']>, string> = { primary: 'fill-primary', success: 'fill-success', warning: 'fill-warning', danger: 'fill-danger', info: 'fill-info' };
const ROUTE: Record<NonNullable<MapMarker['tone']>, string> = { primary: 'stroke-primary', success: 'stroke-success', warning: 'stroke-warning', danger: 'stroke-danger', info: 'stroke-info' };
/** SVG path through the points; curved legs bulge sideways by a fifth of their length. */
export function routePath(points: [number, number][], curved?: boolean) {
  return points
    .map(([x, y], i) => {
      if (!i) return `M${x},${y}`;
      if (!curved) return `L${x},${y}`;
      const [px, py] = points[i - 1]!;
      return `Q${(px + x) / 2 + (y - py) * 0.2},${(py + y) / 2 - Math.abs(x - px) * 0.2} ${x},${y}`;
    })
    .join('');
}
const fillFor = (step: number, steps: number) => `color-mix(in oklab, var(--color-primary) ${Math.round(18 + (step / Math.max(1, steps - 1)) * 82)}%, var(--color-surface))`;

/** Interactive SVG map: choropleth colours with a legend, hover tooltip, selection, markers, zoom and pan, and keyboard navigation between regions. */
export function VectorMap({ regions, viewBox, label, values, steps = 5, scale = 'quantile', formatValue = (v) => v.toLocaleString('en-IN'), selected = [], onSelect, renderTooltip, markers, routes, zoomable = true, focus, legend = true, showLabels, className }: VectorMapProps) {
  const [vw, vh] = viewBox.split(' ').slice(2).map(Number) as [number, number];
  const [view, setView] = useState({ x: 0, y: 0, w: vw, h: vh });
  const [hover, setHover] = useState<{ id: string; cx: number; cy: number } | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [openMarker, setOpenMarker] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{ px: number; py: number; vx: number; vy: number; moved: boolean } | null>(null);

  const sorted = useMemo(() => [...regions].sort((a, b) => a.name.localeCompare(b.name)), [regions]);
  const byId = useMemo(() => new Map(regions.map((r) => [r.id, r])), [regions]);

  const sortedValues = useMemo(() => Object.values(values ?? {}).sort((a, b) => a - b), [values]);
  const min = sortedValues[0] ?? 0;
  const max = sortedValues[sortedValues.length - 1] ?? 0;
  const stepOf = (v: number) => {
    if (max === min) return steps - 1;
    if (scale === 'linear') return Math.min(steps - 1, Math.floor(((v - min) / (max - min)) * steps));
    const rank = sortedValues.findIndex((x) => x >= v);
    return Math.min(steps - 1, Math.floor((rank / sortedValues.length) * steps));
  };

  const zoomTo = (k: number, cx = view.x + view.w / 2, cy = view.y + view.h / 2) => {
    const w = Math.min(vw, Math.max(vw / 12, view.w / k));
    const h = (w / vw) * vh;
    setView({ x: Math.min(vw - w, Math.max(0, cx - w / 2)), y: Math.min(vh - h, Math.max(0, cy - h / 2)), w, h });
  };

  useEffect(() => {
    if (focus === undefined) return;
    const r = focus ? byId.get(focus) : null;
    if (!r) return setView({ x: 0, y: 0, w: vw, h: vh });
    const [x0, y0, x1, y1] = r.bbox as [number, number, number, number];
    const pad = 0.25;
    let w = Math.max(x1 - x0, ((y1 - y0) * vw) / vh) * (1 + pad * 2);
    w = Math.min(vw, Math.max(vw / 12, w));
    const h = (w / vw) * vh;
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    setView({ x: Math.min(vw - w, Math.max(0, cx - w / 2)), y: Math.min(vh - h, Math.max(0, cy - h / 2)), w, h });
  }, [focus, byId, vw, vh]);

  const zoom = vw / view.w;

  const toMap = (clientX: number, clientY: number) => {
    const rect = svg.current!.getBoundingClientRect();
    return [view.x + ((clientX - rect.left) / rect.width) * view.w, view.y + ((clientY - rect.top) / rect.height) * view.h] as const;
  };

  const onPointerDown = (e: ReactPointerEvent) => {
    if (!zoomable || zoom <= 1.001 || e.button !== 0) return;
    drag.current = { px: e.clientX, py: e.clientY, vx: view.x, vy: view.y, moved: false };
  };
  const onPointerMove = (e: ReactPointerEvent) => {
    const rectW = wrap.current?.getBoundingClientRect();
    if (rectW) setHover((h) => (h ? { ...h, cx: e.clientX - rectW.left, cy: e.clientY - rectW.top } : h));
    const d = drag.current;
    if (!d) return;
    const rect = svg.current!.getBoundingClientRect();
    const dx = ((e.clientX - d.px) / rect.width) * view.w;
    const dy = ((e.clientY - d.py) / rect.height) * view.h;
    if (Math.abs(e.clientX - d.px) + Math.abs(e.clientY - d.py) > 3) {
      d.moved = true;
      (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    }
    setView((v) => ({ ...v, x: Math.min(vw - v.w, Math.max(0, d.vx - dx)), y: Math.min(vh - v.h, Math.max(0, d.vy - dy)) }));
  };
  const onPointerUp = () => {
    setTimeout(() => (drag.current = null));
  };

  const onKey = (e: KeyboardEvent) => {
    const i = sorted.findIndex((r) => r.id === active);
    let next: MapRegion | undefined;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = sorted[(i + 1) % sorted.length];
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = sorted[(i - 1 + sorted.length) % sorted.length];
    else if (e.key === 'Home') next = sorted[0];
    else if (e.key === 'End') next = sorted[sorted.length - 1];
    else if ((e.key === 'Enter' || e.key === ' ') && active) {
      e.preventDefault();
      onSelect?.(byId.get(active)!);
      return;
    } else if (e.key === '+' || e.key === '=') return zoomTo(1.5);
    else if (e.key === '-') return zoomTo(1 / 1.5);
    else if (e.key.length === 1 && /\S/.test(e.key)) {
      const ch = e.key.toLowerCase();
      next = sorted.slice(i + 1).concat(sorted.slice(0, i + 1)).find((r) => r.name.toLowerCase().startsWith(ch));
    } else return;
    e.preventDefault();
    if (next) {
      setActive(next.id);
      document.getElementById(`map-${label}-${next.id}`.replace(/\W/g, '_'))?.focus();
    }
  };

  const popup = markers?.find((m) => m.id === openMarker && m.popup);
  // Position inside the map box, in percent, so the popup follows zoom and pan.
  const popupAt = popup && { left: ((popup.x - view.x) / view.w) * 100, top: ((popup.y - view.y) / view.h) * 100 };
  const popupVisible = popupAt && popupAt.left >= 0 && popupAt.left <= 100 && popupAt.top >= 0 && popupAt.top <= 100;

  const hovered = hover ? byId.get(hover.id) : undefined;
  const focusedId = active ?? sorted[0]?.id;
  const sw = 0.6 / zoom;
  const labelFor = (r: MapRegion) => (typeof showLabels === 'function' ? showLabels(r) : showLabels ? r.id.replace(/^IN-/, '') : undefined);

  return (
    <div
      ref={wrap}
      className={cn('relative', className)}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || !openMarker) return;
        e.stopPropagation();
        wrap.current?.querySelector<SVGGElement>(`[data-marker="${CSS.escape(openMarker)}"]`)?.focus();
        setOpenMarker(null);
      }}
    >
      <div className="relative">
      <svg
        ref={svg}
        viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
        role="group"
        aria-label={`${label}. Use the arrow keys to move between ${regions.length} regions and Enter to select.`}
        className={cn('block h-auto w-full touch-none select-none', zoom > 1.001 && zoomable && 'cursor-grab active:cursor-grabbing')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={() => setHover(null)}
        onKeyDown={onKey}
        onDoubleClick={(e) => {
          if (!zoomable) return;
          const [x, y] = toMap(e.clientX, e.clientY);
          zoomTo(e.shiftKey ? 1 / 2 : 2, x, y);
        }}
        onWheel={(e) => {
          if (!zoomable || !e.ctrlKey) return;
          e.preventDefault();
          const [x, y] = toMap(e.clientX, e.clientY);
          zoomTo(e.deltaY < 0 ? 1.25 : 0.8, x, y);
        }}
      >
        {[...sorted.filter((r) => !selected.includes(r.id)), ...sorted.filter((r) => selected.includes(r.id))].map((r) => {
          const v = values?.[r.id];
          const isSel = selected.includes(r.id);
          const isHover = hover?.id === r.id;
          return (
            <path
              key={r.id}
              id={`map-${label}-${r.id}`.replace(/\W/g, '_')}
              d={r.d}
              role="button"
              tabIndex={r.id === focusedId ? 0 : -1}
              aria-pressed={onSelect ? isSel : undefined}
              aria-label={`${r.name}${v !== undefined ? `, ${formatValue(v)}` : ''}`}
              fillRule="evenodd"
              style={{ fill: isSel ? 'var(--color-primary-hover)' : v !== undefined ? fillFor(stepOf(v), steps) : undefined, strokeWidth: isSel ? sw * 3 : isHover ? sw * 2.2 : sw }}
              className={cn(
                'cursor-pointer outline-none transition-[fill,opacity] duration-150 focus-visible:stroke-fg',
                isSel ? 'stroke-fg' : 'stroke-surface',
                v === undefined && !isSel && 'fill-border-strong/60',
                isHover && !isSel && 'opacity-80',
              )}
              onPointerEnter={(e) => {
                const rect = wrap.current!.getBoundingClientRect();
                setHover({ id: r.id, cx: e.clientX - rect.left, cy: e.clientY - rect.top });
              }}
              onFocus={() => setActive(r.id)}
              onClick={() => {
                if (drag.current?.moved) return;
                setActive(r.id);
                onSelect?.(r);
              }}
            >
              <title>{r.name}</title>
            </path>
          );
        })}
        {showLabels &&
          sorted.map((r) => {
            const t = labelFor(r);
            return t ? (
              <text key={r.id} x={r.label[0]} y={r.label[1]} textAnchor="middle" dominantBaseline="central" aria-hidden="true" className="pointer-events-none fill-fg font-semibold" style={{ fontSize: 9 / zoom, paintOrder: 'stroke', stroke: 'var(--color-surface)', strokeWidth: 2.5 / zoom }}>
                {t}
              </text>
            ) : null;
          })}
        {routes?.map((rt) => (
          <path
            key={rt.id}
            role="img"
            aria-label={rt.label}
            d={routePath(rt.points, rt.curved)}
            className={cn(ROUTE[rt.tone ?? 'primary'], 'fill-none')}
            style={{ strokeWidth: 2.2 / zoom, strokeDasharray: rt.dashed ? `${6 / zoom} ${4 / zoom}` : undefined, strokeLinecap: 'round', strokeLinejoin: 'round' }}
          >
            <title>{rt.label}</title>
          </path>
        ))}
        {markers?.map((m) => (
          <g
            key={m.id}
            data-marker={m.id}
            role={m.popup ? 'button' : 'img'}
            aria-label={m.label}
            aria-expanded={m.popup ? openMarker === m.id : undefined}
            tabIndex={m.popup ? 0 : undefined}
            className={cn(m.popup && 'cursor-pointer outline-none [&:focus-visible>circle:last-of-type]:stroke-fg')}
            onClick={m.popup ? () => !drag.current?.moved && setOpenMarker((o) => (o === m.id ? null : m.id)) : undefined}
            onKeyDown={
              m.popup
                ? (e) => {
                    if (e.key !== 'Enter' && e.key !== ' ') return;
                    e.preventDefault();
                    e.stopPropagation();
                    setOpenMarker((o) => (o === m.id ? null : m.id));
                  }
                : undefined
            }
          >
            {m.pulse !== false && <circle cx={m.x} cy={m.y} r={((m.size ?? 5) * 2.2) / zoom} className={cn(MARKER[m.tone ?? 'danger'], 'animate-ping opacity-30')} style={{ transformOrigin: `${m.x}px ${m.y}px` }} />}
            <circle cx={m.x} cy={m.y} r={(m.size ?? 5) / zoom} className={cn(MARKER[m.tone ?? 'danger'], 'stroke-surface')} style={{ strokeWidth: 1.5 / zoom }}>
              <title>{m.label}</title>
            </circle>
          </g>
        ))}
      </svg>
      {popup && popupVisible && (
        <div
          role="dialog"
          aria-label={popup.label}
          className={cn(
            'absolute z-20 w-max max-w-[min(14rem,70vw)] rounded-card border border-border bg-surface-raised p-3 pe-9 text-sm text-fg shadow-popover',
            popupAt.top > 50 ? '-translate-y-[calc(100%+0.75rem)]' : 'translate-y-3',
            popupAt.left > 66 ? '-translate-x-full' : popupAt.left > 33 && '-translate-x-1/2',
          )}
          style={{ left: `${popupAt.left}%`, top: `${popupAt.top}%` }}
        >
          {popup.popup}
          <button type="button" aria-label="Close" onClick={() => setOpenMarker(null)} className="absolute end-1.5 top-1.5 grid size-6 place-items-center rounded-md text-fg-subtle hover:bg-surface-muted hover:text-fg">
            <Icon name="close" size={14} />
          </button>
        </div>
      )}
      </div>

      {hovered && hover && (
        <div
          role="presentation"
          className="pointer-events-none absolute z-10 max-w-56 rounded-md border border-border bg-surface-raised px-2.5 py-1.5 text-xs shadow-popover"
          style={{ left: Math.min(hover.cx + 14, (wrap.current?.clientWidth ?? 0) - 160), top: hover.cy + 14 }}
        >
          <p className="font-semibold text-fg">{hovered.name}</p>
          {values?.[hovered.id] !== undefined && <p className="text-fg-muted">{formatValue(values[hovered.id]!)}</p>}
          {renderTooltip?.(hovered, values?.[hovered.id])}
        </div>
      )}

      {zoomable && (
        <div className="absolute end-2 top-2 flex flex-col overflow-hidden rounded-control border border-border bg-surface-raised shadow-xs">
          {[
            { icon: 'zoom-in', label: 'Zoom in', fn: () => zoomTo(1.5), off: zoom >= 11.9 },
            { icon: 'zoom-out', label: 'Zoom out', fn: () => zoomTo(1 / 1.5), off: zoom <= 1.001 },
            { icon: 'maximize', label: 'Reset view', fn: () => setView({ x: 0, y: 0, w: vw, h: vh }), off: zoom <= 1.001 },
          ].map((b) => (
            <button key={b.icon} type="button" aria-label={b.label} title={b.label} disabled={b.off} onClick={b.fn} className="grid size-8 place-items-center border-b border-border text-fg-muted last:border-b-0 hover:bg-surface-muted hover:text-fg disabled:opacity-40">
              <Icon name={b.icon} size={16} />
            </button>
          ))}
        </div>
      )}

      {legend && values && Object.keys(values).length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-fg-muted" aria-label="Legend">
          <span>{formatValue(min)}</span>
          <div className="flex overflow-hidden rounded-sm">
            {Array.from({ length: steps }, (_, i) => (
              <span key={i} className="h-2.5 w-8" style={{ background: fillFor(i, steps) }} />
            ))}
          </div>
          <span>{formatValue(max)}</span>
          <span className="ms-2 inline-flex items-center gap-1">
            <span className="size-2.5 rounded-sm bg-border-strong/60" /> No data
          </span>
        </div>
      )}
    </div>
  );
}
