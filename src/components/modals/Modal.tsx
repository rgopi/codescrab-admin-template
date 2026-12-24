import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Portal } from '@/components/overlays/Portal';
import { useFocusTrap, useScrollLock } from '@/hooks/useFocusTrap';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import type { Tone } from '@/utilities/tones';

/** Mounts while open and keeps rendering briefly after close for the exit animation. */
function usePresence(open: boolean, ms = 200) {
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (open) {
      setMounted(true);
      const raf = requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      return () => cancelAnimationFrame(raf);
    }
    setVisible(false);
    const t = window.setTimeout(() => setMounted(false), ms);
    return () => window.clearTimeout(t);
  }, [open, ms]);
  return { mounted, visible };
}

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full';
const WIDTH: Record<ModalSize, string> = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl', full: 'max-w-[calc(100vw-2rem)] h-[calc(100vh-2rem)]' };

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  size?: ModalSize;
  /** Vertically centered (default) or near the top. */
  position?: 'center' | 'top';
  /** Clicking the backdrop closes the modal. Default true. */
  dismissible?: boolean;
  /**
   * What covers the page: `blur` (default), `dim`, `transparent` (nothing is
   * dimmed, a click outside still closes) or `false` (nothing is dimmed and a
   * click outside does nothing). Focus stays in the dialog in every case.
   */
  backdrop?: 'blur' | 'dim' | 'transparent' | false;
  /** Scroll the body inside the modal instead of the page. */
  scrollBody?: boolean;
  /** Id of an element inside the body that names the dialog, when there is no title. */
  labelledBy?: string;
  className?: string;
}

/** Dialog with focus trap, scroll lock, Escape/backdrop close and enter/exit animation. */
export function Modal({ open, onClose, title, description, children, footer, size = 'md', position = 'center', dismissible = true, backdrop = 'blur', scrollBody = true, labelledBy, className }: ModalProps) {
  const { mounted, visible } = usePresence(open);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const descId = useId();
  useFocusTrap(panelRef, open && mounted);
  useScrollLock(open);

  if (!mounted) return null;
  return (
    <Portal>
      <div className={cn('fixed inset-0 z-[70] flex justify-center overflow-y-auto p-4', position === 'center' ? 'items-center' : 'items-start pt-[10vh]')}>
        <div
          aria-hidden="true"
          onClick={dismissible && backdrop ? onClose : undefined}
          className={cn('fixed inset-0 transition-opacity duration-200', (backdrop === 'blur' || backdrop === 'dim') && 'bg-overlay', backdrop === 'blur' && 'backdrop-blur-[2px]', visible ? 'opacity-100' : 'opacity-0')}
        />
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : labelledBy}
          aria-describedby={description ? descId : undefined}
          tabIndex={-1}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && dismissible) {
              e.stopPropagation();
              onClose();
            }
          }}
          className={cn(
            'relative flex w-full flex-col rounded-card border border-border bg-surface-raised text-fg shadow-popover transition-all duration-200 focus:outline-none',
            WIDTH[size],
            scrollBody && size !== 'full' && 'max-h-[calc(100vh-2rem)]',
            visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-2 scale-[0.97] opacity-0',
            className,
          )}
        >
          {(title || description) && (
            <div className="flex items-start gap-4 border-b border-border px-6 py-4">
              <div className="min-w-0 flex-1">
                {title && (
                  <h2 id={titleId} className="text-lg font-semibold">
                    {title}
                  </h2>
                )}
                {description && (
                  <p id={descId} className="mt-0.5 text-sm text-fg-muted">
                    {description}
                  </p>
                )}
              </div>
              <button type="button" onClick={onClose} aria-label="Close dialog" className="-me-2 grid size-8 shrink-0 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg">
                <Icon name="close" size={18} />
              </button>
            </div>
          )}
          {children && <div className={cn('px-6 py-5', scrollBody && 'min-h-0 flex-1 overflow-y-auto')}>{children}</div>}
          {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border px-6 py-4">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}

const CONFIRM_ICON: Partial<Record<Tone, string>> = { danger: 'alert-triangle', warning: 'alert-triangle', success: 'check-circle', primary: 'help', info: 'info' };

/** Confirmation dialog for destructive or important actions. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: ReactNode;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: Tone;
}) {
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={busy ? () => {} : onClose} size="sm" dismissible={!busy}>
      <div className="text-center">
        <span
          className={cn(
            'mx-auto grid size-12 place-items-center rounded-full',
            tone === 'danger' ? 'bg-danger-soft text-danger-soft-fg' : tone === 'warning' ? 'bg-warning-soft text-warning-soft-fg' : 'bg-primary-soft text-primary-soft-fg',
          )}
        >
          <Icon name={CONFIRM_ICON[tone] ?? 'help'} size={24} />
        </span>
        <h2 className="mt-4 text-lg font-semibold text-fg">{title}</h2>
        {message && <p className="mt-2 text-sm text-fg-muted">{message}</p>}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="outline" tone="light" onClick={onClose} disabled={busy} data-autofocus>
            {cancelLabel}
          </Button>
          <Button
            tone={tone}
            loading={busy}
            onClick={async () => {
              setBusy(true);
              try {
                await onConfirm();
                onClose();
              } finally {
                setBusy(false);
              }
            }}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Which edge it slides from. start/end follow the text direction. */
  side?: 'start' | 'end' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const DRAWER_SIZE = { sm: 'max-w-xs', md: 'max-w-md', lg: 'max-w-2xl' };
const DRAWER_H = { sm: 'max-h-[35vh]', md: 'max-h-[55vh]', lg: 'max-h-[80vh]' };

/** Off-canvas panel sliding in from any edge. */
export function Drawer({ open, onClose, title, children, footer, side = 'end', size = 'md', className }: DrawerProps) {
  const { mounted, visible } = usePresence(open, 300);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useFocusTrap(panelRef, open && mounted);
  useScrollLock(open);
  if (!mounted) return null;
  const horizontal = side === 'start' || side === 'end';
  const hidden = {
    start: '-translate-x-full rtl:translate-x-full',
    end: 'translate-x-full rtl:-translate-x-full',
    top: '-translate-y-full',
    bottom: 'translate-y-full',
  }[side];
  return (
    <Portal>
      <div className="fixed inset-0 z-[70]">
        <div aria-hidden="true" onClick={onClose} className={cn('absolute inset-0 bg-overlay transition-opacity duration-300', visible ? 'opacity-100' : 'opacity-0')} />
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          tabIndex={-1}
          onKeyDown={(e) => e.key === 'Escape' && (e.stopPropagation(), onClose())}
          className={cn(
            'absolute flex flex-col bg-surface-raised text-fg shadow-popover transition-transform duration-300 ease-out focus:outline-none',
            horizontal ? cn('inset-y-0 w-full', DRAWER_SIZE[size], side === 'start' ? 'start-0' : 'end-0') : cn('inset-x-0 w-full', DRAWER_H[size], side === 'top' ? 'top-0' : 'bottom-0 rounded-t-card'),
            visible ? 'translate-0' : hidden,
            className,
          )}
        >
          <div className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border px-5">
            <h2 id={titleId} className="font-semibold">
              {title}
            </h2>
            <button type="button" onClick={onClose} aria-label="Close panel" className="grid size-8 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg">
              <Icon name="close" size={18} />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">{children}</div>
          {footer && <div className="flex justify-end gap-2 border-t border-border px-5 py-4">{footer}</div>}
        </div>
      </div>
    </Portal>
  );
}
