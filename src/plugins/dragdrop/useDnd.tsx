import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type PointerEvent as ReactPointerEvent } from 'react';

/** Where an item is: its container and index. */
export interface DndLocation {
  container: string;
  index: number;
}

export interface DndState {
  id: string;
  from: DndLocation;
  to: DndLocation;
  /** Started from the keyboard (no floating ghost). */
  keyboard: boolean;
}

export interface UseDndOptions {
  /** Called on drop when the location changed. */
  onMove: (from: DndLocation, to: DndLocation, id: string) => void;
  /** Container order for keyboard Left/Right moves (kanban columns). */
  containers?: string[];
  /** Name used in announcements, e.g. the card title. */
  itemLabel?: (id: string) => string;
  /** Name used in announcements for a container. */
  containerLabel?: (container: string) => string;
  /** Items per container, needed to clamp keyboard moves. */
  sizes: Record<string, number>;
  /** 'vertical' (default) or 'horizontal' per container. */
  orientation?: (container: string) => 'vertical' | 'horizontal';
  /** Disable dropping into a container (e.g. a full WIP limit). */
  canDrop?: (id: string, to: DndLocation) => boolean;
}

const INSTRUCTIONS = 'Press Space to pick up. Use the arrow keys to move, Space to drop, Escape to cancel.';

/**
 * Drag and drop for sortable lists and boards. Pointer (mouse, pen, touch)
 * and keyboard, with a floating ghost, auto-scroll and screen reader
 * announcements. Render items with `arrange()` so the dragged item shows
 * at its target place while dragging.
 */
export function useDnd({ onMove, containers = [], itemLabel = (id) => id, containerLabel = (c) => c, sizes, orientation = () => 'vertical', canDrop }: UseDndOptions) {
  const [state, setStateRaw] = useState<DndState | null>(null);
  const [message, setMessage] = useState('');
  const stateRef = useRef<DndState | null>(null);
  // Keep the ref in step immediately: pointer events can arrive before React re-renders.
  const setState = (next: DndState | null) => {
    stateRef.current = next;
    setStateRaw(next);
  };
  const containerEls = useRef(new Map<string, HTMLElement>());
  const ghost = useRef<{ el: HTMLElement; dx: number; dy: number } | null>(null);
  const pending = useRef<{ id: string; from: DndLocation; x: number; y: number; el: HTMLElement; pointerId: number } | null>(null);
  const focusAfter = useRef<string | null>(null);
  const descId = useRef(`dnd-desc-${Math.random().toString(36).slice(2, 8)}`).current;

  useEffect(() => {
    if (!state && focusAfter.current) {
      const id = focusAfter.current;
      focusAfter.current = null;
      requestAnimationFrame(() => (document.querySelector(`[data-dnd-id="${CSS.escape(id)}"]`) as HTMLElement | null)?.focus());
    }
  });

  const place = (loc: DndLocation) => `${containerLabel(loc.container)}, position ${loc.index + 1}`;

  const finish = useCallback(
    (drop: boolean) => {
      const s = stateRef.current;
      ghost.current?.el.remove();
      ghost.current = null;
      setState(null);
      if (!s) return;
      const changed = s.from.container !== s.to.container || s.from.index !== s.to.index;
      if (drop && changed && (!canDrop || canDrop(s.id, s.to))) {
        onMove(s.from, s.to, s.id);
        setMessage(`${itemLabel(s.id)} dropped in ${place(s.to)}.`);
      } else setMessage(drop ? `${itemLabel(s.id)} dropped. No change.` : `Move cancelled. ${itemLabel(s.id)} is back in ${place(s.from)}.`);
      if (s.keyboard) focusAfter.current = s.id;
    },
    [onMove, itemLabel, canDrop], // eslint-disable-line react-hooks/exhaustive-deps
  );

  /** Finds the container and index under a point. */
  const hitTest = (x: number, y: number, id: string): DndLocation | null => {
    for (const [name, el] of containerEls.current) {
      const r = el.getBoundingClientRect();
      if (x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      const horizontal = orientation(name) === 'horizontal';
      const items = [...el.querySelectorAll<HTMLElement>(':scope [data-dnd-id]')].filter((i) => i.dataset.dndId !== id && i.closest('[data-dnd-container]') === el);
      let index = 0;
      for (const it of items) {
        const ir = it.getBoundingClientRect();
        const mid = horizontal ? ir.left + ir.width / 2 : ir.top + ir.height / 2;
        const rtl = horizontal && getComputedStyle(el).direction === 'rtl';
        if (horizontal ? (rtl ? x < mid : x > mid) : y > mid) index++;
      }
      return { container: name, index };
    }
    return null;
  };

  useEffect(() => {
    const onMovePtr = (e: PointerEvent) => {
      const p = pending.current;
      if (p && !stateRef.current && e.pointerId === p.pointerId) {
        if (Math.hypot(e.clientX - p.x, e.clientY - p.y) < 5) return;
        const r = p.el.getBoundingClientRect();
        const el = p.el.cloneNode(true) as HTMLElement;
        el.removeAttribute('data-dnd-id');
        el.removeAttribute('id');
        Object.assign(el.style, { position: 'fixed', left: '0', top: '0', width: `${r.width}px`, height: `${r.height}px`, margin: '0', pointerEvents: 'none', zIndex: '100', opacity: '0.95', boxShadow: 'var(--shadow-popover)', transform: `translate(${r.left}px, ${r.top}px) rotate(2deg)` });
        document.body.appendChild(el);
        ghost.current = { el, dx: p.x - r.left, dy: p.y - r.top };
        setState({ id: p.id, from: p.from, to: p.from, keyboard: false });
        setMessage(`Picked up ${itemLabel(p.id)}.`);
        document.body.style.userSelect = 'none';
      }
      const s = stateRef.current;
      if (!s || s.keyboard || !ghost.current) return;
      e.preventDefault();
      ghost.current.el.style.transform = `translate(${e.clientX - ghost.current.dx}px, ${e.clientY - ghost.current.dy}px) rotate(2deg)`;
      // Auto-scroll the page near the edges.
      if (e.clientY < 60) window.scrollBy(0, -12);
      else if (e.clientY > window.innerHeight - 60) window.scrollBy(0, 12);
      const to = hitTest(e.clientX, e.clientY, s.id);
      if (to && (to.container !== s.to.container || to.index !== s.to.index) && (!canDrop || canDrop(s.id, to))) setState({ ...s, to });
    };
    const onUp = () => {
      pending.current = null;
      document.body.style.userSelect = '';
      if (stateRef.current && !stateRef.current.keyboard) finish(true);
      else if (ghost.current) {
        ghost.current.el.remove();
        ghost.current = null;
      }
    };
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && stateRef.current && !stateRef.current.keyboard) {
        pending.current = null;
        finish(false);
      }
    };
    window.addEventListener('pointermove', onMovePtr, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('pointermove', onMovePtr);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('keydown', onKey);
    };
  });

  const onKeyDown = (id: string, from: DndLocation) => (e: KeyboardEvent<HTMLElement>) => {
    const s = stateRef.current;
    if (e.target !== e.currentTarget) return;
    if (!s) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setState({ id, from, to: from, keyboard: true });
        setMessage(`Picked up ${itemLabel(id)} in ${place(from)}. ${INSTRUCTIONS}`);
      }
      return;
    }
    if (!s.keyboard || s.id !== id) return;
    const horizontal = orientation(s.to.container) === 'horizontal';
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl';
    const size = (c: string) => (sizes[c] ?? 0) - (c === s.from.container ? 1 : 0);
    let to: DndLocation | null = null;
    const along = horizontal ? ['ArrowLeft', 'ArrowRight'] : ['ArrowUp', 'ArrowDown'];
    const across = horizontal ? ['ArrowUp', 'ArrowDown'] : ['ArrowLeft', 'ArrowRight'];
    if (along.includes(e.key)) {
      let d = e.key === along[1] ? 1 : -1;
      if (horizontal && rtl) d = -d;
      to = { ...s.to, index: Math.min(size(s.to.container), Math.max(0, s.to.index + d)) };
    } else if (across.includes(e.key) && containers.length > 1) {
      let d = e.key === across[1] ? 1 : -1;
      if (!horizontal && rtl) d = -d;
      const ci = containers.indexOf(s.to.container) + d;
      if (ci >= 0 && ci < containers.length) {
        const c = containers[ci]!;
        to = { container: c, index: Math.min(size(c), s.to.index) };
      }
    } else if (e.key === 'Home') to = { ...s.to, index: 0 };
    else if (e.key === 'End') to = { ...s.to, index: size(s.to.container) };
    else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      finish(true);
      return;
    } else if (e.key === 'Escape' || e.key === 'Tab') {
      if (e.key === 'Escape') e.preventDefault();
      finish(false);
      return;
    }
    if (to) {
      e.preventDefault();
      if (canDrop && !canDrop(id, to)) {
        setMessage(`Cannot move ${itemLabel(id)} to ${containerLabel(to.container)}.`);
        return;
      }
      setState({ ...s, to });
      setMessage(`${itemLabel(id)} moved to ${place(to)}.`);
      focusAfter.current = id;
    }
  };

  return {
    state,
    /** Props for a list or column element. */
    container: (name: string) => ({
      ref: (el: HTMLElement | null) => {
        if (el) containerEls.current.set(name, el);
        else containerEls.current.delete(name);
      },
      'data-dnd-container': name,
      'data-dnd-over': state && state.to.container === name ? 'true' : undefined,
    }),
    /** Props for a draggable item. Pass `handle: true` to use itemHandle() instead of the whole item. */
    item: (id: string, loc: DndLocation, { handle = false }: { handle?: boolean } = {}) => ({
      'data-dnd-id': id,
      'data-dragging': state?.id === id ? 'true' : undefined,
      tabIndex: 0,
      role: 'listitem' as const,
      'aria-roledescription': 'draggable item',
      'aria-describedby': descId,
      'aria-grabbed': state?.id === id ? true : undefined,
      onKeyDown: onKeyDown(id, loc),
      onPointerDown: handle ? undefined : startPointer(id, loc),
    }),
    /** Props for a drag handle inside an item. */
    itemHandle: (id: string, loc: DndLocation) => ({ onPointerDown: startPointer(id, loc), 'aria-hidden': true, style: { touchAction: 'none', cursor: 'grab' } as const }),
    /**
     * Returns the containers with the dragged item moved to its target,
     * so rendering shows a live preview.
     */
    arrange<T>(cols: Record<string, T[]>, getId: (item: T) => string): Record<string, T[]> {
      if (!state) return cols;
      const out = Object.fromEntries(Object.entries(cols).map(([k, v]) => [k, [...v]]));
      const src = out[state.from.container];
      if (!src) return cols;
      const i = src.findIndex((x) => getId(x) === state.id);
      if (i < 0) return cols;
      const [moved] = src.splice(i, 1);
      (out[state.to.container] ??= []).splice(state.to.index, 0, moved!);
      return out;
    },
    /** Visually hidden instructions and live announcements. Render once. */
    Announcer: () => (
      <>
        <p id={descId} className="sr-only">
          {INSTRUCTIONS}
        </p>
        <p className="sr-only" aria-live="assertive" role="status">
          {message}
        </p>
      </>
    ),
  };

  function startPointer(id: string, loc: DndLocation) {
    return (e: ReactPointerEvent<HTMLElement>) => {
      if (e.button !== 0 || (e.target as HTMLElement).closest('button, a, input, textarea, select, [data-no-drag]')) return;
      const el = (e.currentTarget.closest('[data-dnd-id]') as HTMLElement) ?? e.currentTarget;
      pending.current = { id, from: loc, x: e.clientX, y: e.clientY, el, pointerId: e.pointerId };
    };
  }
}

/** Moves an item between arrays immutably; use it in onMove. */
export function moveItem<T>(cols: Record<string, T[]>, from: DndLocation, to: DndLocation): Record<string, T[]> {
  const out = { ...cols, [from.container]: [...(cols[from.container] ?? [])] };
  const [it] = out[from.container]!.splice(from.index, 1);
  out[to.container] = from.container === to.container ? out[from.container]! : [...(cols[to.container] ?? [])];
  out[to.container]!.splice(to.index, 0, it!);
  return out;
}
