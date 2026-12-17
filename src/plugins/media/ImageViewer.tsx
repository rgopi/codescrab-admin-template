import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type WheelEvent } from 'react';
import { Portal } from '@/components/overlays/Portal';
import { useFocusTrap, useScrollLock } from '@/hooks/useFocusTrap';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import type { MediaItem } from './sampleImages';

export interface ImageViewerProps {
  items: MediaItem[];
  /** Index of the open image; null when closed. */
  index: number | null;
  onIndexChange: (index: number | null) => void;
  /** Show the thumbnail strip. Default true. */
  thumbnails?: boolean;
  /** Loop from last to first. Default true. */
  loop?: boolean;
  /** Show a download button. Default true. */
  download?: boolean;
  /** Show an info button that opens a details panel (category, size, description, tags). Default false. */
  details?: boolean;
  /** Show a button that switches the viewer to browser full screen. Default true. */
  fullscreen?: boolean;
}

const MIN = 1;
const MAX = 6;

/** Full-screen lightbox: zoom (wheel, buttons, double-click, keys), pan, rotate, previous/next, thumbnails, swipe, download, details and full screen. */
export function ImageViewer({ items, index, onIndexChange, thumbnails = true, loop = true, download = true, details = false, fullscreen = true }: ImageViewerProps) {
  const open = index !== null && !!items[index];
  const ref = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [rotate, setRotate] = useState(0);
  const [info, setInfo] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const drag = useRef<{ x: number; y: number; px: number; py: number; moved: boolean } | null>(null);
  const restore = useRef<HTMLElement | null>(null);
  useFocusTrap(ref, open);
  useScrollLock(open);

  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setRotate(0);
  }, [index]);

  useEffect(() => {
    if (open) {
      restore.current = document.activeElement as HTMLElement;
      requestAnimationFrame(() => ref.current?.focus());
    } else {
      if (document.fullscreenElement) void document.exitFullscreen();
      restore.current?.focus?.();
    }
  }, [open]);

  // Keep the current thumbnail in view in long strips.
  useEffect(() => {
    if (open) ref.current?.querySelector('[aria-current="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [open, index]);

  useEffect(() => {
    const sync = () => setIsFull(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void ref.current?.requestFullscreen?.();
  };

  const go = (d: number) => {
    if (index === null) return;
    let n = index + d;
    if (n < 0) n = loop ? items.length - 1 : 0;
    if (n >= items.length) n = loop ? 0 : items.length - 1;
    onIndexChange(n);
  };
  const setZ = (z: number) => {
    const c = Math.min(MAX, Math.max(MIN, Math.round(z * 100) / 100));
    setZoom(c);
    if (c === 1) setPan({ x: 0, y: 0 });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const rtl = document.documentElement.dir === 'rtl';
      if (e.key === 'Escape') {
        if (document.fullscreenElement) return; // the browser leaves full screen first
        onIndexChange(null);
      }
      else if (e.key === 'ArrowRight') go(rtl ? -1 : 1);
      else if (e.key === 'ArrowLeft') go(rtl ? 1 : -1);
      else if (e.key === '+' || e.key === '=') setZ(zoom + 0.5);
      else if (e.key === '-') setZ(zoom - 0.5);
      else if (e.key === '0') setZ(1);
      else if (e.key.toLowerCase() === 'r') setRotate((r) => r + 90);
      else if (details && e.key.toLowerCase() === 'i') setInfo((v) => !v);
      else if (fullscreen && e.key.toLowerCase() === 'f') toggleFull();
      else return;
      e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  if (!open) return null;
  const item = items[index]!;

  const onWheel = (e: WheelEvent) => setZ(zoom * (e.deltaY < 0 ? 1.15 : 1 / 1.15));
  const onDown = (e: ReactPointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
  };
  const onMove = (e: ReactPointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true;
    if (zoom > 1) setPan({ x: d.px + dx / zoom, y: d.py + dy / zoom });
  };
  const onUp = (e: ReactPointerEvent) => {
    const d = drag.current;
    drag.current = null;
    // Swipe to change image when not zoomed.
    if (d && zoom === 1 && Math.abs(e.clientX - d.x) > 60 && Math.abs(e.clientY - d.y) < 80) go(e.clientX < d.x ? 1 : -1);
  };

  const tool = 'grid size-10 place-items-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white disabled:opacity-40';

  return (
    <Portal>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={`Image viewer: ${item.title ?? item.alt}`}
        tabIndex={-1}
        className="fixed inset-0 z-[90] flex animate-fade-in flex-col bg-black text-white outline-none"
      >
        <div className="flex items-center gap-2 px-3 py-2">
          <p className="flex min-w-0 flex-1 items-baseline text-sm">
            <span className="truncate font-medium">{item.title ?? item.alt}</span>
            <span className="ms-2 shrink-0 text-white/60 tabular-nums" aria-live="polite">
              {index + 1} / {items.length}
            </span>
          </p>
          <button type="button" className={cn(tool, 'max-sm:hidden')} aria-label="Zoom out" disabled={zoom <= MIN} onClick={() => setZ(zoom - 0.5)}>
            <Icon name="zoom-out" size={20} />
          </button>
          <span className="w-12 text-center text-xs tabular-nums text-white/70 max-sm:hidden">{Math.round(zoom * 100)}%</span>
          <button type="button" className={cn(tool, 'max-sm:hidden')} aria-label="Zoom in" disabled={zoom >= MAX} onClick={() => setZ(zoom + 0.5)}>
            <Icon name="zoom-in" size={20} />
          </button>
          <button type="button" className={cn(tool, 'max-sm:hidden')} aria-label="Rotate" onClick={() => setRotate((r) => r + 90)}>
            <Icon name="rotate-cw" size={20} />
          </button>
          {details && (
            <button type="button" className={cn(tool, info && 'bg-white/15 text-white')} aria-label="Image details" aria-pressed={info} onClick={() => setInfo((v) => !v)}>
              <Icon name="info" size={20} />
            </button>
          )}
          {fullscreen && (
            <button type="button" className={tool} aria-label={isFull ? 'Exit full screen' : 'Full screen'} onClick={toggleFull}>
              <Icon name={isFull ? 'minimize' : 'maximize'} size={20} />
            </button>
          )}
          {download && (
            <a className={tool} aria-label="Download" href={item.src} download={`${item.id}`}>
              <Icon name="download" size={20} />
            </a>
          )}
          <button type="button" className={tool} aria-label="Close viewer" onClick={() => onIndexChange(null)}>
            <Icon name="close" size={22} />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1">
        <div
          className={cn('relative min-h-0 min-w-0 flex-1 touch-none overflow-hidden select-none', zoom > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in')}
          onWheel={onWheel}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onDoubleClick={() => setZ(zoom > 1 ? 1 : 2.5)}
        >
          <img
            src={item.src}
            alt={item.alt}
            draggable={false}
            className="absolute inset-0 m-auto max-h-full max-w-full object-contain transition-transform duration-150"
            style={{ transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px) rotate(${rotate}deg)` }}
          />
          {items.length > 1 && (
            <>
              <button type="button" aria-label="Previous image" onClick={() => go(-1)} onPointerDown={(e) => e.stopPropagation()} className={cn(tool, 'absolute start-3 top-1/2 size-12 -translate-y-1/2 bg-black/40')}>
                <Icon name="chevron-left" size={26} className="rtl:rotate-180" />
              </button>
              <button type="button" aria-label="Next image" onClick={() => go(1)} onPointerDown={(e) => e.stopPropagation()} className={cn(tool, 'absolute end-3 top-1/2 size-12 -translate-y-1/2 bg-black/40')}>
                <Icon name="chevron-right" size={26} className="rtl:rotate-180" />
              </button>
            </>
          )}
        </div>
        {details && info && (
          <aside aria-label="Image details" className="absolute inset-y-0 end-0 z-10 w-72 max-w-[85%] shrink-0 animate-fade-in overflow-y-auto border-s border-white/10 bg-black p-4 text-sm sm:static">
            <h2 className="text-base font-semibold">{item.title ?? item.alt}</h2>
            {item.description && <p className="mt-2 text-white/75">{item.description}</p>}
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
              {item.category && (
                <>
                  <dt className="text-white/60">Category</dt>
                  <dd>{item.category}</dd>
                </>
              )}
              <dt className="text-white/60">Size</dt>
              <dd className="tabular-nums">
                {item.width} × {item.height} px
              </dd>
              <dt className="text-white/60">Shape</dt>
              <dd>{item.width === item.height ? 'Square' : item.width > item.height ? 'Landscape' : 'Portrait'}</dd>
              <dt className="text-white/60">Position</dt>
              <dd className="tabular-nums">
                {index + 1} of {items.length}
              </dd>
            </dl>
            {item.tags && item.tags.length > 0 && (
              <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Tags">
                {item.tags.map((t) => (
                  <li key={t} className="rounded-full bg-white/10 px-2 py-0.5 text-xs">
                    {t}
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-4 text-xs text-white/60">Alt text: {item.alt}</p>
          </aside>
        )}
        </div>

        {(item.description ?? item.caption) && <p className="px-4 pt-2 text-center text-sm text-white/75">{item.description ?? item.caption}</p>}
        {thumbnails && items.length > 1 && (
          <div className="flex gap-2 overflow-x-auto px-3 py-3" role="group" aria-label="Thumbnails">
            {items.map((it, i) => (
              <button
                key={it.id}
                type="button"
                aria-label={`Show ${it.title ?? it.alt}`}
                aria-current={i === index ? 'true' : undefined}
                onClick={() => onIndexChange(i)}
                className={cn('h-14 w-20 shrink-0 overflow-hidden rounded-md border-2 transition first:ms-auto last:me-auto', i === index ? 'border-white' : 'border-transparent opacity-60 hover:opacity-100')}
              >
                <img src={it.thumb ?? it.src} alt="" className="size-full object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>
    </Portal>
  );
}
