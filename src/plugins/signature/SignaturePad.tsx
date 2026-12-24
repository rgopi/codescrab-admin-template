import { useImperativeHandle, useRef, useState, type PointerEvent, type Ref } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Input } from '@/components/forms/Input';
import { cn } from '@/utilities/cn';
import { escapeXml, svgToPng } from '@/utilities/svg';

/** Drawing area. Strokes keep these units, so the size on screen does not matter. */
const W = 600;
const H = 200;
type Point = [x: number, y: number];

/** Smooth line through the points; a tap becomes a dot. */
export function strokePath(points: Point[]): string {
  const [first, ...rest] = points;
  if (!first) return '';
  if (!rest.length) return `M${first[0]} ${first[1]}h0.1`;
  let d = `M${first[0]} ${first[1]}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!;
    const [nx, ny] = points[i + 1]!;
    d += `Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const last = points[points.length - 1]!;
  return `${d}L${last[0]} ${last[1]}`;
}

export interface SignatureHandle {
  clear: () => void;
  /** SVG file content, or '' when nothing is signed. */
  toSvg: () => string;
  /** PNG bytes with a transparent background. */
  toPng: () => Promise<Uint8Array<ArrayBuffer>>;
}

export interface SignaturePadProps {
  /** Called with the SVG after every change; '' when it is empty. */
  onChange?: (svg: string) => void;
  /** Accessible name. Default "Signature". */
  label?: string;
  ref?: Ref<SignatureHandle>;
  className?: string;
}

const INK = '#1a2b4c';

/** Draw a signature with a mouse, pen or finger, or type a name instead. */
export function SignaturePad({ onChange, label = 'Signature', ref, className }: SignaturePadProps) {
  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [name, setName] = useState('');
  const svg = useRef<SVGSVGElement>(null);
  const drawing = useRef<number | null>(null);

  const build = (m: typeof mode, s: Point[][], n: string) => {
    const typed = n.trim();
    const body =
      m === 'draw'
        ? s.length && `<path d="${s.map(strokePath).join('')}" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
        : typed && `<text x="${W / 2}" y="${H / 2 + 20}" text-anchor="middle" font-family="cursive" font-size="${Math.min(64, (W * 1.6) / typed.length)}" fill="${INK}">${escapeXml(typed)}</text>`;
    return body ? `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${body}</svg>` : '';
  };
  const change = (m: typeof mode, s: Point[][], n: string) => {
    setMode(m);
    setStrokes(s);
    setName(n);
    onChange?.(build(m, s, n));
  };
  useImperativeHandle(ref, () => ({
    clear: () => change(mode, [], ''),
    toSvg: () => build(mode, strokes, name),
    toPng: () => svgToPng(build(mode, strokes, name) || `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"/>`, W * 2, H * 2),
  }));

  const at = (e: { clientX: number; clientY: number }): Point => {
    const r = svg.current!.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W * 10) / 10, Math.round(((e.clientY - r.top) / r.height) * H * 10) / 10];
  };
  const down = (e: PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 || drawing.current !== null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = e.pointerId;
    const start = at(e);
    setStrokes((s) => [...s, [start]]);
  };
  const move = (e: PointerEvent<SVGSVGElement>) => {
    if (drawing.current !== e.pointerId) return;
    // Fast pens report several points in one event.
    const all = e.nativeEvent.getCoalescedEvents?.() ?? [];
    const points = (all.length ? all : [e.nativeEvent]).map(at);
    setStrokes((s) => [...s.slice(0, -1), [...s[s.length - 1]!, ...points]]);
  };
  const up = (e: PointerEvent<SVGSVGElement>) => {
    if (drawing.current !== e.pointerId) return;
    drawing.current = null;
    onChange?.(build(mode, strokes, name));
  };
  const empty = mode === 'draw' ? !strokes.length : !name;

  return (
    <div role="group" aria-label={label} className={cn('grid gap-3', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SegmentedControl label="Way to sign" value={mode} onChange={(m) => change(m, strokes, name)} options={[{ value: 'draw', label: 'Draw', icon: 'signature' }, { value: 'type', label: 'Type', icon: 'type' }]} />
        <div className="flex gap-1">
          {mode === 'draw' && (
            <Button size="sm" variant="ghost" tone="secondary" icon="undo" disabled={empty} onClick={() => change(mode, strokes.slice(0, -1), name)}>
              Undo
            </Button>
          )}
          <Button size="sm" variant="ghost" tone="secondary" icon="trash" disabled={empty} onClick={() => change(mode, [], '')}>
            Clear
          </Button>
        </div>
      </div>
      {/* Paper stays white in dark mode, so the ink looks the same as in the saved file. */}
      <div className="relative overflow-hidden rounded-card border border-border-strong bg-white">
        <svg
          ref={svg}
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={empty ? `${label}, empty` : `${label}, signed`}
          className={cn('block aspect-[3/1] w-full', mode === 'draw' && 'cursor-crosshair touch-none')}
          {...(mode === 'draw' && { onPointerDown: down, onPointerMove: move, onPointerUp: up, onPointerCancel: up })}
        >
          <path d={`M40 ${H - 40}H${W - 40}`} stroke="#c3cad6" strokeDasharray="5 5" />
          {empty && (
            <text x={W / 2} y={H / 2} textAnchor="middle" fontSize={24} fill="#5b6575">
              {mode === 'draw' ? 'Sign here' : 'Your name appears here'}
            </text>
          )}
          {mode === 'draw' ? (
            <path d={strokes.map(strokePath).join('')} fill="none" stroke={INK} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <text x={W / 2} y={H / 2 + 20} textAnchor="middle" fontFamily="cursive" fontSize={Math.min(64, (W * 1.6) / Math.max(1, name.trim().length))} fill={INK}>
              {name}
            </text>
          )}
        </svg>
      </div>
      {mode === 'type' && <Input aria-label="Full name" placeholder="Full name" maxLength={60} value={name} onChange={(e) => change(mode, strokes, e.target.value)} />}
    </div>
  );
}
