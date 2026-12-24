import { useEffect, useRef } from 'react';
import { LayoutOptions } from '@/components/theme/LayoutOptions';
import { useLayout } from '@/hooks/useLayout';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

/** Off-canvas layout customizer, opened from the navbar gear. Changes apply live. */
export function Customizer() {
  const { customizerOpen: open, setCustomizerOpen } = useLayout();
  const panelRef = useRef<HTMLDivElement>(null);
  const close = () => setCustomizerOpen(false);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setCustomizerOpen(false);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previous?.focus?.();
    };
  }, [open, setCustomizerOpen]);

  return (
    <div className={cn('fixed inset-0 z-50', !open && 'pointer-events-none')} aria-hidden={!open} inert={!open}>
      <div className={cn('absolute inset-0 bg-overlay transition-opacity duration-200', open ? 'opacity-100' : 'opacity-0')} onClick={close} />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Customize layout"
        tabIndex={-1}
        className={cn(
          'absolute inset-y-0 end-0 flex w-full max-w-sm flex-col bg-surface shadow-popover duration-300 ease-out focus:outline-none',
          open ? 'translate-x-0 transition-[translate]' : 'invisible transition-[translate,visibility] translate-x-full rtl:-translate-x-full',
        )}
      >
        <div className="flex h-navbar shrink-0 items-center justify-between border-b border-border px-5">
          <div>
            <h2 className="font-semibold text-fg">Customize</h2>
            <p className="text-xs text-fg-muted">Changes apply instantly and are saved.</p>
          </div>
          <button type="button" onClick={close} aria-label="Close customizer" className="grid size-9 place-items-center rounded-control text-fg-muted hover:bg-surface-muted hover:text-fg">
            <Icon name="close" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <LayoutOptions />
        </div>
      </div>
    </div>
  );
}
