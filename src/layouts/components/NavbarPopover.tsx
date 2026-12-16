import { useCallback, useId, useRef, useState, type ReactNode } from 'react';
import { useDismiss } from '@/hooks/useDismiss';
import { cn } from '@/utilities/cn';

interface NavbarPopoverProps {
  /** Accessible name of the trigger button. */
  label: string;
  trigger: ReactNode;
  children: (close: () => void) => ReactNode;
  panelClassName?: string;
  triggerClassName?: string;
}

/** A navbar icon button that opens a panel (notifications, user menu...). */
export function NavbarPopover({ label, trigger, children, panelClassName, triggerClassName }: NavbarPopoverProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);
  const closeAndFocus = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, []);
  const refs = useRef([rootRef]).current;
  useDismiss(refs, open, closeAndFocus);

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          'relative grid size-9 place-items-center rounded-control text-navbar-fg transition-colors hover:bg-navbar-hover',
          open && 'bg-navbar-hover',
          triggerClassName,
        )}
      >
        {trigger}
      </button>
      {open && (
        <div
          id={panelId}
          className={cn(
            'absolute end-0 z-50 mt-2 w-80 max-w-[calc(100vw-1.5rem)] rounded-card border border-border bg-surface-raised text-fg shadow-popover',
            panelClassName,
          )}
        >
          {children(close)}
        </div>
      )}
    </div>
  );
}
