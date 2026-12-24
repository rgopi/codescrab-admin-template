import { useId, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { cn } from '@/utilities/cn';

export interface SplitPaneProps {
  /** Exactly two panels: start (or top) and end (or bottom). */
  children: [ReactNode, ReactNode];
  direction?: 'horizontal' | 'vertical';
  /** Size of the first panel in percent. Default 40. */
  defaultSize?: number;
  /** Smallest and largest size of the first panel, in percent. Default 15 and 85. */
  min?: number;
  max?: number;
  /** Remember the size in this browser under this key. */
  storageKey?: string;
  onResize?: (size: number) => void;
  /** Name of the divider for screen readers. */
  label?: string;
  className?: string;
}

/** Two panels with a divider to drag, or to move with the arrow keys. Double-click restores the size. */
export function SplitPane({ children, direction = 'horizontal', defaultSize = 40, min = 15, max = 85, storageKey, onResize, label = 'Resize panels', className }: SplitPaneProps) {
  const [size, setSize] = useState(() => {
    try {
      const stored = Number((storageKey && window.localStorage.getItem(storageKey)) || NaN);
      return stored >= min && stored <= max ? stored : defaultSize;
    } catch {
      return defaultSize;
    }
  });
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const firstId = useId();
  const row = direction === 'horizontal';

  const change = (value: number, save: boolean) => {
    const next = Math.round(Math.min(max, Math.max(min, value)) * 10) / 10;
    setSize(next);
    onResize?.(next);
    if (save && storageKey) {
      try {
        window.localStorage.setItem(storageKey, String(next));
      } catch {
        /* storage unavailable */
      }
    }
  };
  const at = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect();
    if (!row) return ((e.clientY - r.top) / r.height) * 100;
    const x = ((e.clientX - r.left) / r.width) * 100;
    return getComputedStyle(box.current!).direction === 'rtl' ? 100 - x : x;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const rtl = row && getComputedStyle(e.currentTarget).direction === 'rtl';
    const step = e.shiftKey ? 10 : 2;
    const less = row ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp';
    const more = row ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown';
    const next = e.key === less ? size - step : e.key === more ? size + step : e.key === 'Home' ? min : e.key === 'End' ? max : null;
    if (next === null) return;
    e.preventDefault();
    change(next, true);
  };

  return (
    <div ref={box} className={cn('flex min-h-0 min-w-0', !row && 'flex-col', className)}>
      <div id={firstId} className="min-h-0 min-w-0 shrink-0 overflow-auto" style={{ flexBasis: `calc(${size}% - 4px)` }}>
        {children[0]}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-controls={firstId}
        aria-orientation={row ? 'vertical' : 'horizontal'}
        aria-valuenow={Math.round(size)}
        aria-valuemin={min}
        aria-valuemax={max}
        onKeyDown={onKeyDown}
        onDoubleClick={() => change(defaultSize, true)}
        onPointerDown={(e) => {
          if (e.button !== 0) return;
          e.preventDefault();
          e.currentTarget.focus();
          e.currentTarget.setPointerCapture(e.pointerId);
          dragging.current = true;
        }}
        onPointerMove={(e) => dragging.current && change(at(e), false)}
        onPointerUp={(e) => {
          if (!dragging.current) return;
          dragging.current = false;
          change(at(e), true);
        }}
        onPointerCancel={() => (dragging.current = false)}
        className={cn('group relative z-10 grid shrink-0 touch-none place-items-center bg-border transition-colors outline-none hover:bg-primary/40 focus-visible:bg-primary', row ? 'w-2 cursor-col-resize' : 'h-2 cursor-row-resize')}
      >
        <span aria-hidden="true" className={cn('rounded-full bg-fg-subtle group-focus-visible:bg-on-primary', row ? 'h-8 w-0.5' : 'h-0.5 w-8')} />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{children[1]}</div>
    </div>
  );
}
