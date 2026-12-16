import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

/** Crop box in source image pixels (before rotation/flip are applied to the output). */
export interface CropArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CropResult {
  area: CropArea;
  rotate: number;
  flipX: boolean;
  flipY: boolean;
}

export interface ImageCropperProps {
  src: string;
  /** width / height, or undefined for free cropping. */
  aspect?: number;
  /** Aspect choices shown in the toolbar. Pass [] to hide. */
  aspects?: { label: string; value?: number }[];
  /** Round mask (for avatars). Forces 1:1. */
  round?: boolean;
  /** Smallest crop in image pixels. Default 32. */
  minSize?: number;
  /** Called whenever the crop changes. */
  onChange?: (result: CropResult) => void;
  /** Height of the work area. Default 360. */
  height?: number;
  className?: string;
}

export const DEFAULT_ASPECTS = [
  { label: 'Free', value: undefined },
  { label: '1:1', value: 1 },
  { label: '4:3', value: 4 / 3 },
  { label: '16:9', value: 16 / 9 },
  { label: '3:4', value: 3 / 4 },
];

type Handle = 'move' | 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw';

/** Draws the crop to a canvas and returns a Blob (PNG by default). */
export async function cropImage(src: string, { area, rotate, flipX, flipY }: CropResult, { type = 'image/png', quality = 0.92, maxSize }: { type?: string; quality?: number; maxSize?: number } = {}) {
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.crossOrigin = 'anonymous';
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = src;
  });
  const turned = rotate % 180 !== 0;
  let outW = turned ? area.height : area.width;
  let outH = turned ? area.width : area.height;
  const scale = maxSize ? Math.min(1, maxSize / Math.max(outW, outH)) : 1;
  outW = Math.round(outW * scale);
  outH = Math.round(outH * scale);
  const canvas = Object.assign(document.createElement('canvas'), { width: outW, height: outH });
  const ctx = canvas.getContext('2d')!;
  ctx.translate(outW / 2, outH / 2);
  ctx.rotate((rotate * Math.PI) / 180);
  ctx.scale(flipX ? -scale : scale, flipY ? -scale : scale);
  ctx.drawImage(img, area.x, area.y, area.width, area.height, -area.width / 2, -area.height / 2, area.width, area.height);
  return new Promise<Blob>((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not export'))), type, quality));
}

/**
 * Image cropper: drag to move, drag handles to resize, aspect presets,
 * rotate and flip, keyboard nudging. The crop is chosen on the original
 * picture; rotation and flips are applied to the output by `cropImage()`.
 */
export function ImageCropper({ src, aspect: aspectProp, aspects = DEFAULT_ASPECTS, round, minSize = 32, onChange, height = 360, className }: ImageCropperProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [view, setView] = useState({ w: 0, h: 0 });
  const [aspect, setAspect] = useState<number | undefined>(round ? 1 : aspectProp);
  const [crop, setCrop] = useState<CropArea | null>(null);
  const [rotate, setRotate] = useState(0);
  const [flipX, setFlipX] = useState(false);
  const [flipY, setFlipY] = useState(false);
  const drag = useRef<{ handle: Handle; sx: number; sy: number; start: CropArea } | null>(null);

  useEffect(() => setAspect(round ? 1 : aspectProp), [aspectProp, round]);

  const fit = useCallback(
    (a: number | undefined, n = nat) => {
      if (!n) return;
      let w = n.w * 0.8;
      let h = n.h * 0.8;
      if (a) {
        if (w / h > a) w = h * a;
        else h = w / a;
      }
      setCrop({ x: (n.w - w) / 2, y: (n.h - h) / 2, width: w, height: h });
    },
    [nat],
  );

  useEffect(() => {
    const el = boxRef.current;
    if (!el || !nat) return;
    const measure = () => {
      const maxW = el.clientWidth;
      const s = Math.min(maxW / nat.w, height / nat.h);
      setView({ w: nat.w * s, h: nat.h * s });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [nat, height]);

  useEffect(() => {
    if (crop) onChange?.({ area: { x: Math.round(crop.x), y: Math.round(crop.y), width: Math.round(crop.width), height: Math.round(crop.height) }, rotate: ((rotate % 360) + 360) % 360, flipX, flipY });
  }, [crop, rotate, flipX, flipY]); // eslint-disable-line react-hooks/exhaustive-deps

  const scale = nat && view.w ? view.w / nat.w : 1;

  const clampCrop = (c: CropArea): CropArea => {
    if (!nat) return c;
    const width = Math.min(Math.max(minSize, c.width), nat.w);
    const height2 = Math.min(Math.max(minSize, c.height), nat.h);
    return { width, height: height2, x: Math.min(Math.max(0, c.x), nat.w - width), y: Math.min(Math.max(0, c.y), nat.h - height2) };
  };

  const onDown = (handle: Handle) => (e: ReactPointerEvent) => {
    if (!crop) return;
    e.stopPropagation();
    e.preventDefault();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { handle, sx: e.clientX, sy: e.clientY, start: crop };
  };
  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d || !nat) return;
    const dx = (e.clientX - d.sx) / scale;
    const dy = (e.clientY - d.sy) / scale;
    const s = d.start;
    if (d.handle === 'move') return setCrop(clampCrop({ ...s, x: s.x + dx, y: s.y + dy }));
    let { x, y, width, height: h } = s;
    if (d.handle.includes('e')) width = Math.min(s.width + dx, nat.w - s.x);
    if (d.handle.includes('s')) h = Math.min(s.height + dy, nat.h - s.y);
    if (d.handle.includes('w')) {
      width = Math.min(s.width - dx, s.x + s.width);
      x = s.x + s.width - width;
    }
    if (d.handle.includes('n')) {
      h = Math.min(s.height - dy, s.y + s.height);
      y = s.y + s.height - h;
    }
    width = Math.max(minSize, width);
    h = Math.max(minSize, h);
    if (aspect) {
      // Keep the ratio, driven by the axis the handle moves most.
      if (d.handle === 'n' || d.handle === 's') width = h * aspect;
      else h = width / aspect;
      if (x + width > nat.w) {
        width = nat.w - x;
        h = width / aspect;
      }
      if (y + h > nat.h) {
        h = nat.h - y;
        width = h * aspect;
      }
      if (d.handle.includes('w')) x = s.x + s.width - width;
      if (d.handle.includes('n')) y = s.y + s.height - h;
    }
    setCrop(clampCrop({ x, y, width, height: h }));
  };
  const onUp = () => {
    drag.current = null;
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (!crop || !nat) return;
    const step = (e.shiftKey ? 10 : 1) / scale;
    const k: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] };
    const v = k[e.key];
    if (!v) return;
    e.preventDefault();
    if (e.altKey) {
      // Alt+arrows resize from the bottom-right corner.
      let width = crop.width + v[0];
      let h = crop.height + v[1];
      if (aspect) h = width / aspect;
      if (aspect && v[1]) width = (h = crop.height + v[1]) * aspect;
      setCrop(clampCrop({ ...crop, width, height: h }));
    } else setCrop(clampCrop({ ...crop, x: crop.x + v[0], y: crop.y + v[1] }));
  };

  const handles: Handle[] = aspect ? ['nw', 'ne', 'sw', 'se'] : ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
  const pos: Record<Exclude<Handle, 'move'>, string> = {
    nw: 'left-0 top-0 cursor-nwse-resize',
    n: 'left-1/2 top-0 cursor-ns-resize',
    ne: 'left-full top-0 cursor-nesw-resize',
    e: 'left-full top-1/2 cursor-ew-resize',
    se: 'left-full top-full cursor-nwse-resize',
    s: 'left-1/2 top-full cursor-ns-resize',
    sw: 'left-0 top-full cursor-nesw-resize',
    w: 'left-0 top-1/2 cursor-ew-resize',
  };
  const tbtn = 'inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-xs font-medium text-fg-muted hover:bg-surface-muted hover:text-fg';

  return (
    <div className={cn('overflow-hidden rounded-card border border-border bg-surface', className)}>
      <div className="flex flex-wrap items-center gap-1 border-b border-border p-1.5" role="toolbar" aria-label="Crop tools">
        {!round &&
          aspects.map((a) => (
            <button
              key={a.label}
              type="button"
              aria-pressed={aspect === a.value}
              onClick={() => {
                setAspect(a.value);
                fit(a.value);
              }}
              className={cn(tbtn, aspect === a.value && 'bg-primary-soft text-primary-soft-fg')}
            >
              {a.label}
            </button>
          ))}
        <span className="mx-1 h-5 w-px bg-border" />
        <button type="button" className={tbtn} onClick={() => setRotate((r) => r - 90)} aria-label="Rotate left">
          <Icon name="rotate-ccw" size={16} />
        </button>
        <button type="button" className={tbtn} onClick={() => setRotate((r) => r + 90)} aria-label="Rotate right">
          <Icon name="rotate-cw" size={16} />
        </button>
        <button type="button" className={cn(tbtn, flipX && 'bg-primary-soft text-primary-soft-fg')} aria-pressed={flipX} onClick={() => setFlipX((f) => !f)} aria-label="Flip horizontally">
          <Icon name="flip-horizontal" size={16} />
        </button>
        <button type="button" className={cn(tbtn, flipY && 'bg-primary-soft text-primary-soft-fg')} aria-pressed={flipY} onClick={() => setFlipY((f) => !f)} aria-label="Flip vertically">
          <Icon name="flip-vertical" size={16} />
        </button>
        <button
          type="button"
          className={tbtn}
          onClick={() => {
            setRotate(0);
            setFlipX(false);
            setFlipY(false);
            fit(aspect);
          }}
        >
          <Icon name="refresh" size={16} /> Reset
        </button>
        {crop && (
          <span className="ms-auto pe-2 text-xs tabular-nums text-fg-subtle">
            {Math.round(crop.width)} × {Math.round(crop.height)} px
          </span>
        )}
      </div>
      <div
        ref={boxRef}
        className="grid place-items-center bg-[repeating-conic-gradient(var(--color-surface-muted)_0%_25%,var(--color-surface)_0%_50%)] bg-[length:16px_16px] p-3"
        style={{ minHeight: height + 24 }}
      >
        <div className="relative touch-none select-none" style={{ width: view.w || undefined, height: view.h || undefined }} onPointerMove={onMove} onPointerUp={onUp}>
          <img
            src={src}
            alt=""
            draggable={false}
            onLoad={(e) => {
              const n = { w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight };
              setNat(n);
              fit(aspect, n);
            }}
            className="block size-full"
            style={{ maxHeight: height }}
          />
          {crop && view.w > 0 && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                className={cn('absolute', round && 'rounded-full')}
                style={{ left: crop.x * scale, top: crop.y * scale, width: crop.width * scale, height: crop.height * scale, boxShadow: '0 0 0 9999px rgb(0 0 0 / 0.55)' }}
              />
            </div>
          )}
          {crop && view.w > 0 && (
            <div
              role="slider"
              tabIndex={0}
              aria-label="Crop area. Arrow keys move it; Alt plus arrow keys resize it."
              aria-valuetext={`${Math.round(crop.width)} by ${Math.round(crop.height)} pixels at ${Math.round(crop.x)}, ${Math.round(crop.y)}`}
              aria-valuenow={Math.round(crop.x)}
              onKeyDown={onKeyDown}
              onPointerDown={onDown('move')}
              className={cn('absolute cursor-move outline-none focus-visible:ring-3 focus-visible:ring-ring/60', round && 'rounded-full')}
              style={{
                left: crop.x * scale,
                top: crop.y * scale,
                width: crop.width * scale,
                height: crop.height * scale,
                outline: '1px solid rgb(255 255 255 / 0.9)',
              }}
            >
              <span className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">
                {Array.from({ length: 9 }, (_, i) => (
                  <span key={i} className="border-[0.5px] border-white/30" />
                ))}
              </span>
              {handles.map((h) => (
                <span
                  key={h}
                  onPointerDown={onDown(h as Handle)}
                  className={cn('absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-sm border border-primary bg-white shadow', pos[h as Exclude<Handle, 'move'>])}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {rotate % 360 ? `Rotated ${((rotate % 360) + 360) % 360} degrees.` : ''}
      </p>
    </div>
  );
}
