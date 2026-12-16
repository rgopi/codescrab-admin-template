import { useCallback, useLayoutEffect, useState, type RefObject } from 'react';

export type Side = 'top' | 'bottom' | 'left' | 'right';
export type Align = 'start' | 'center' | 'end';
export type Placement = Side | `${Side}-${Exclude<Align, 'center'>}`;

export interface FloatingPosition {
  top: number;
  left: number;
  side: Side;
}

const GAP = 8;
const MARGIN = 8;

function parse(placement: Placement): [Side, Align] {
  const [side, align] = placement.split('-') as [Side, Align | undefined];
  return [side, align ?? 'center'];
}

/** Computes viewport coordinates for `floating` next to `anchor` (or a point). */
export function computePosition(
  anchor: DOMRect,
  floating: { width: number; height: number },
  placement: Placement,
  rtl = false,
): FloatingPosition {
  let [side, align] = parse(placement);
  if (rtl && align !== 'center' && (side === 'top' || side === 'bottom')) align = align === 'start' ? 'end' : 'start';
  if (rtl && (side === 'left' || side === 'right')) side = side === 'left' ? 'right' : 'left';
  const vw = window.innerWidth;
  const vh = window.innerHeight;

  // Flip to the opposite side when there is not enough room.
  if (side === 'bottom' && anchor.bottom + GAP + floating.height > vh && anchor.top - GAP - floating.height > 0) side = 'top';
  else if (side === 'top' && anchor.top - GAP - floating.height < 0 && anchor.bottom + GAP + floating.height < vh) side = 'bottom';
  else if (side === 'right' && anchor.right + GAP + floating.width > vw && anchor.left - GAP - floating.width > 0) side = 'left';
  else if (side === 'left' && anchor.left - GAP - floating.width < 0) side = 'right';

  let top = 0;
  let left = 0;
  if (side === 'top' || side === 'bottom') {
    top = side === 'bottom' ? anchor.bottom + GAP : anchor.top - GAP - floating.height;
    left =
      align === 'start' ? anchor.left : align === 'end' ? anchor.right - floating.width : anchor.left + anchor.width / 2 - floating.width / 2;
  } else {
    left = side === 'right' ? anchor.right + GAP : anchor.left - GAP - floating.width;
    top =
      align === 'start' ? anchor.top : align === 'end' ? anchor.bottom - floating.height : anchor.top + anchor.height / 2 - floating.height / 2;
  }
  // Keep inside the viewport.
  left = Math.min(Math.max(left, MARGIN), Math.max(MARGIN, vw - floating.width - MARGIN));
  top = Math.min(Math.max(top, MARGIN), Math.max(MARGIN, vh - floating.height - MARGIN));
  return { top, left, side };
}

/**
 * Keeps a fixed-position floating element (menu, tooltip, popover) attached
 * to its anchor while open, following scroll and resize.
 */
export function useFloating(
  anchorRef: RefObject<HTMLElement | null>,
  floatingRef: RefObject<HTMLElement | null>,
  open: boolean,
  placement: Placement = 'bottom-start',
): FloatingPosition | null {
  const [pos, setPos] = useState<FloatingPosition | null>(null);

  const update = useCallback(() => {
    const a = anchorRef.current;
    const f = floatingRef.current;
    if (!a || !f) return;
    const rtl = getComputedStyle(a).direction === 'rtl';
    setPos(computePosition(a.getBoundingClientRect(), { width: f.offsetWidth, height: f.offsetHeight }, placement, rtl));
  }, [anchorRef, floatingRef, placement]);

  useLayoutEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    update();
    window.addEventListener('scroll', update, true);
    window.addEventListener('resize', update);
    const ro = new ResizeObserver(update);
    if (floatingRef.current) ro.observe(floatingRef.current);
    return () => {
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      ro.disconnect();
    };
  }, [open, update, floatingRef]);

  return pos;
}
