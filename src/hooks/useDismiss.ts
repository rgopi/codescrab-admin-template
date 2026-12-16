import { useEffect, type RefObject } from 'react';

/**
 * Calls `onDismiss` on a pointer press outside every given element, or on
 * Escape, while `active` is true. Used by menus, popovers and drawers.
 */
export function useDismiss(
  refs: RefObject<HTMLElement | null>[],
  active: boolean,
  onDismiss: () => void,
  { escape = true, outside = true }: { escape?: boolean; outside?: boolean } = {},
) {
  useEffect(() => {
    if (!active) return;
    const onPointer = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!refs.some((r) => r.current?.contains(target))) onDismiss();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    if (outside) document.addEventListener('pointerdown', onPointer);
    if (escape) document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [active, onDismiss, escape, outside, refs]);
}
