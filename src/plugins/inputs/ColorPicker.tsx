import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { controlClass, type ControlSize } from '@/components/forms/Input';
import { useFieldControl } from '@/components/forms/Field';
import { Portal } from '@/components/overlays/Portal';
import { useDismiss } from '@/hooks/useDismiss';
import { useFloating } from '@/hooks/useFloating';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { contrast, formatColor, parseColor, type ColorFormat, type Hsva } from './color';

export const DEFAULT_SWATCHES = ['#1d4ed8', '#0891b2', '#059669', '#65a30d', '#ca8a04', '#ea580c', '#dc2626', '#db2777', '#7c3aed', '#475569', '#0f172a', '#ffffff'];

const CHECKER = 'repeating-conic-gradient(#cbd5e1 0% 25%, #fff 0% 50%) 50% / 8px 8px';

/** Drag handler for a 2D or 1D area; returns 0–1 positions. */
function usePointerDrag(onMove: (x: number, y: number) => void) {
  return (e: ReactPointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const rect = el.getBoundingClientRect();
    const rtl = getComputedStyle(el).direction === 'rtl';
    const move = (ev: PointerEvent | ReactPointerEvent) => {
      let x = Math.min(1, Math.max(0, (ev.clientX - rect.left) / rect.width));
      if (rtl) x = 1 - x;
      onMove(x, Math.min(1, Math.max(0, (ev.clientY - rect.top) / rect.height)));
    };
    move(e);
    const up = () => {
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up);
    el.focus();
  };
}

function keyStep(e: KeyboardEvent, horizontal = true) {
  const big = e.shiftKey ? 10 : 1;
  const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
  const map: Record<string, [number, number]> = {
    ArrowRight: [rtl ? -big : big, 0],
    ArrowLeft: [rtl ? big : -big, 0],
    ArrowUp: horizontal ? [big, 0] : [0, big],
    ArrowDown: horizontal ? [-big, 0] : [0, -big],
    PageUp: [10, 0],
    PageDown: [-10, 0],
  };
  return map[e.key];
}

export interface ColorPanelProps {
  value: Hsva;
  onChange: (c: Hsva) => void;
  alpha?: boolean;
  swatches?: string[];
  format: ColorFormat;
  onFormatChange: (f: ColorFormat) => void;
  className?: string;
}

/** The picker body: saturation/brightness area, hue and alpha sliders, value input, swatches and eyedropper. */
export function ColorPanel({ value, onChange, alpha = true, swatches = DEFAULT_SWATCHES, format, onFormatChange, className }: ColorPanelProps) {
  const [text, setText] = useState(() => formatColor(value, format, alpha));
  const [bad, setBad] = useState(false);
  const editing = useRef(false);
  useEffect(() => {
    if (!editing.current) setText(formatColor(value, format, alpha));
  }, [value, format, alpha]);

  const set = (patch: Partial<Hsva>) => onChange({ ...value, ...patch });
  const svDrag = usePointerDrag((x, y) => set({ s: x * 100, v: (1 - y) * 100 }));
  const hueDrag = usePointerDrag((x) => set({ h: x * 360 }));
  const alphaDrag = usePointerDrag((x) => set({ a: Math.round(x * 100) / 100 }));
  const hueColor = `hsl(${value.h} 100% 50%)`;
  const solid = formatColor({ ...value, a: 1 }, 'hex', false);
  const ratio = contrast(value);
  const hasEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

  const commitText = () => {
    editing.current = false;
    const parsed = parseColor(text);
    if (parsed) {
      setBad(false);
      onChange(alpha ? parsed : { ...parsed, a: 1 });
    } else setBad(true);
  };

  const pick = async () => {
    try {
      const ED = (window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } }).EyeDropper;
      const res = await new ED().open();
      const c = parseColor(res.sRGBHex);
      if (c) onChange({ ...c, a: value.a });
    } catch {
      /* cancelled */
    }
  };

  const thumb = 'pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.3)] rtl:translate-x-1/2';
  const track = 'relative h-3 cursor-pointer rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/40';

  return (
    <div className={cn('w-64 space-y-3', className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuetext={`Saturation ${Math.round(value.s)}%, brightness ${Math.round(value.v)}%`}
        aria-valuenow={Math.round(value.s)}
        onPointerDown={svDrag}
        onKeyDown={(e) => {
          const big = e.shiftKey ? 10 : 1;
          const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
          const d: Record<string, Partial<Hsva>> = {
            ArrowRight: { s: Math.min(100, Math.max(0, value.s + (rtl ? -big : big))) },
            ArrowLeft: { s: Math.min(100, Math.max(0, value.s - (rtl ? -big : big))) },
            ArrowUp: { v: Math.min(100, value.v + big) },
            ArrowDown: { v: Math.max(0, value.v - big) },
          };
          if (d[e.key]) {
            e.preventDefault();
            set(d[e.key]!);
          }
        }}
        className="relative h-40 cursor-crosshair touch-none rounded-control outline-none focus-visible:ring-3 focus-visible:ring-ring/40"
        style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), ${hueColor}` }}
      >
        <span className={cn(thumb, 'ltr:block')} style={{ insetInlineStart: `${value.s}%`, top: `${100 - value.v}%`, background: solid }} />
      </div>

      <div className="flex items-center gap-3">
        <div className="flex-1 space-y-3">
          <div
            role="slider"
            tabIndex={0}
            aria-label="Hue"
            aria-valuemin={0}
            aria-valuemax={360}
            aria-valuenow={Math.round(value.h)}
            onPointerDown={hueDrag}
            onKeyDown={(e) => {
              const s = keyStep(e);
              if (s) {
                e.preventDefault();
                set({ h: (value.h + s[0] + 360) % 360 });
              }
            }}
            className={cn(track, 'touch-none')}
            style={{ background: 'linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)' }}
          >
            <span className={cn(thumb, 'top-1/2')} style={{ insetInlineStart: `${(value.h / 360) * 100}%`, background: hueColor }} />
          </div>
          {alpha && (
            <div
              role="slider"
              tabIndex={0}
              aria-label="Opacity"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(value.a * 100)}
              aria-valuetext={`${Math.round(value.a * 100)}%`}
              onPointerDown={alphaDrag}
              onKeyDown={(e) => {
                const s = keyStep(e);
                if (s) {
                  e.preventDefault();
                  set({ a: Math.min(1, Math.max(0, Math.round((value.a + s[0] / 100) * 100) / 100)) });
                }
              }}
              className={cn(track, 'touch-none')}
              style={{ background: `linear-gradient(to right, transparent, ${solid}), ${CHECKER}` }}
            >
              <span className={cn(thumb, 'top-1/2')} style={{ insetInlineStart: `${value.a * 100}%`, background: formatColor(value, 'rgb') }} />
            </div>
          )}
        </div>
        <span className="relative size-9 shrink-0 overflow-hidden rounded-control border border-border" style={{ background: CHECKER }}>
          <span className="absolute inset-0" style={{ background: formatColor(value, 'rgb') }} />
        </span>
      </div>

      <div className="flex gap-1.5">
        <select
          aria-label="Colour format"
          value={format}
          onChange={(e) => onFormatChange(e.target.value as ColorFormat)}
          style={{ width: '4.75rem' }}
          className={cn(controlClass(), 'h-8 shrink-0 px-1.5 text-xs')}
        >
          <option value="hex">Hex</option>
          <option value="rgb">RGB</option>
          <option value="hsl">HSL</option>
        </select>
        <input
          aria-label="Colour value"
          aria-invalid={bad || undefined}
          value={text}
          spellCheck={false}
          onFocus={() => (editing.current = true)}
          onChange={(e) => {
            setText(e.target.value);
            const p = parseColor(e.target.value);
            if (p) {
              setBad(false);
              onChange(alpha ? p : { ...p, a: 1 });
            }
          }}
          onBlur={commitText}
          onKeyDown={(e) => e.key === 'Enter' && commitText()}
          className={cn(controlClass(bad), 'h-8 min-w-0 flex-1 px-2 font-mono text-xs')}
        />
        {hasEyeDropper && (
          <button type="button" onClick={pick} aria-label="Pick a colour from the screen" className="grid size-8 shrink-0 place-items-center rounded-control border border-border-strong text-fg-muted hover:bg-surface-muted hover:text-fg">
            <Icon name="pipette" size={16} />
          </button>
        )}
      </div>

      {swatches.length > 0 && (
        <div className="grid grid-cols-8 gap-1.5" role="group" aria-label="Swatches">
          {swatches.map((s) => {
            const c = parseColor(s);
            const active = c && formatColor(c, 'hex') === formatColor(value, 'hex');
            return (
              <button
                key={s}
                type="button"
                aria-label={s}
                aria-pressed={!!active}
                onClick={() => c && onChange(alpha ? c : { ...c, a: 1 })}
                className={cn('aspect-square rounded-md border border-black/10 transition hover:scale-110', active && 'ring-2 ring-primary ring-offset-2 ring-offset-surface')}
                style={{ background: s }}
              />
            );
          })}
        </div>
      )}

      <p className="flex justify-between text-xs text-fg-muted">
        <span>
          Contrast on white <b className={ratio.white >= 4.5 ? 'text-success' : 'text-fg'}>{ratio.white}:1</b>
        </span>
        <span>
          on black <b className={ratio.black >= 4.5 ? 'text-success' : 'text-fg'}>{ratio.black}:1</b>
        </span>
      </p>
    </div>
  );
}

export interface ColorPickerProps {
  /** Any CSS colour string the parser understands (hex, rgb, hsl). */
  value: string;
  onChange: (value: string) => void;
  /** Output format. Default 'hex'. */
  format?: ColorFormat;
  /** Let the user switch the output format. Default true. */
  allowFormatChange?: boolean;
  alpha?: boolean;
  swatches?: string[];
  /** Render the panel inline instead of in a popover. */
  inline?: boolean;
  size?: ControlSize;
  disabled?: boolean;
  invalid?: boolean;
  id?: string;
  className?: string;
  'aria-label'?: string;
}

/** Colour field with a popover picker. Value is a CSS colour string in the chosen format. */
export function ColorPicker({ value, onChange, format: formatProp = 'hex', allowFormatChange = true, alpha = true, swatches, inline, size = 'md', disabled, invalid, id, className, ...rest }: ColorPickerProps) {
  const [format, setFormat] = useState(formatProp);
  const [hsva, setHsva] = useState<Hsva>(() => parseColor(value) ?? { h: 220, s: 80, v: 80, a: 1 });
  const last = useRef(value);
  // Follow outside changes without losing the hue when saturation is 0.
  useEffect(() => {
    if (value !== last.current) {
      const p = parseColor(value);
      if (p) setHsva(p.s === 0 ? { ...p, h: hsva.h } : p);
      last.current = value;
    }
  }, [value]); // eslint-disable-line react-hooks/exhaustive-deps

  const emit = (c: Hsva, f = format) => {
    setHsva(c);
    const out = formatColor(c, f, alpha);
    last.current = out;
    onChange(out);
  };
  const changeFormat = (f: ColorFormat) => {
    setFormat(f);
    emit(hsva, f);
  };

  const panel = <ColorPanel value={hsva} onChange={emit} alpha={alpha} swatches={swatches} format={format} onFormatChange={allowFormatChange ? changeFormat : () => {}} />;

  const [open, setOpen] = useState(false);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(() => [btnRef, panelRef], []);
  const pos = useFloating(btnRef, panelRef, open, 'bottom-start');
  useDismiss(refs, open, () => setOpen(false));
  const a11y = useFieldControl({ id, invalid });
  const { invalid: isInvalid, ...aria } = a11y;

  if (inline) return <div className={cn('inline-block rounded-card border border-border bg-surface p-3 shadow-card', className)}>{panel}</div>;

  const height = { sm: 'h-8 text-sm', md: 'h-10 text-sm', lg: 'h-12 text-base' }[size];
  return (
    <>
      <button
        ref={btnRef}
        type="button"
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={rest['aria-label']}
        {...aria}
        onClick={() => setOpen((o) => !o)}
        className={cn(controlClass(isInvalid), height, 'flex items-center gap-2 px-2 text-start', className)}
      >
        <span className="relative size-6 shrink-0 overflow-hidden rounded border border-border" style={{ background: CHECKER }}>
          <span className="absolute inset-0" style={{ background: formatColor(hsva, 'rgb') }} />
        </span>
        <span className="min-w-0 flex-1 truncate font-mono text-xs">{value}</span>
        <Icon name="chevron-down" size={16} className="text-fg-subtle" />
      </button>
      {open && (
        <Portal>
          <div
            ref={panelRef}
            role="dialog"
            aria-label="Choose a colour"
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setOpen(false);
                btnRef.current?.focus();
              }
            }}
            style={{ position: 'fixed', top: pos?.top ?? -9999, left: pos?.left ?? -9999 }}
            className="z-[80] animate-scale-in rounded-card border border-border bg-surface-raised p-3 shadow-popover"
          >
            {panel}
          </div>
        </Portal>
      )}
    </>
  );
}
