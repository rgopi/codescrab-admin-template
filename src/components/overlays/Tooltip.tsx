import {
  cloneElement,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { useFloating, type Placement } from '@/hooks/useFloating';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { Portal } from './Portal';

type TriggerProps = {
  ref?: unknown;
  onMouseEnter?: (e: unknown) => void;
  onMouseLeave?: (e: unknown) => void;
  onFocus?: (e: unknown) => void;
  onBlur?: (e: unknown) => void;
  onClick?: (e: unknown) => void;
  'aria-describedby'?: string;
};

function mergeRef<T>(el: T, ...refs: unknown[]) {
  for (const r of refs) {
    if (typeof r === 'function') r(el);
    else if (r && typeof r === 'object') (r as { current: T }).current = el;
  }
}

export interface TooltipProps {
  content: ReactNode;
  children: ReactElement;
  placement?: Placement;
  /** Delay before showing, in ms. */
  delay?: number;
  tone?: 'inverse' | 'light' | 'primary';
  disabled?: boolean;
}

/** Short hint on hover and keyboard focus; Escape hides it. */
export function Tooltip({ content, children, placement = 'top', delay = 300, tone = 'inverse', disabled }: TooltipProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLElement | null>(null);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  const pos = useFloating(anchorRef, tipRef, open, placement);

  const show = () => {
    if (disabled) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(true), delay);
  };
  const hide = () => {
    window.clearTimeout(timer.current);
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  if (!isValidElement(children)) return children;
  const child = children as ReactElement<TriggerProps>;
  const cp = child.props;

  return (
    <>
      {cloneElement(child, {
        ref: (el: HTMLElement | null) => mergeRef(el, anchorRef, (child as unknown as { ref?: unknown }).ref ?? cp.ref),
        onMouseEnter: (e: unknown) => (show(), cp.onMouseEnter?.(e)),
        onMouseLeave: (e: unknown) => (hide(), cp.onMouseLeave?.(e)),
        onFocus: (e: unknown) => (show(), cp.onFocus?.(e)),
        onBlur: (e: unknown) => (hide(), cp.onBlur?.(e)),
        'aria-describedby': open ? cn(cp['aria-describedby'], id) : cp['aria-describedby'],
      })}
      {open && (
        <Portal>
          <div
            ref={tipRef}
            id={id}
            role="tooltip"
            style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0 }}
            className={cn(
              'pointer-events-none fixed z-[90] max-w-xs rounded-md px-2.5 py-1.5 text-xs font-medium shadow-popover',
              !pos ? 'invisible' : 'animate-fade-in',
              tone === 'inverse' && 'bg-surface-inverse text-on-surface-inverse',
              tone === 'light' && 'border border-border bg-surface-raised text-fg',
              tone === 'primary' && 'bg-primary text-on-primary',
            )}
          >
            {content}
          </div>
        </Portal>
      )}
    </>
  );
}

export interface PopoverProps {
  /** Element that opens the popover on click. */
  children: ReactElement;
  title?: ReactNode;
  content: ReactNode | ((close: () => void) => ReactNode);
  placement?: Placement;
  /** "click" (default) or "hover". */
  trigger?: 'click' | 'hover';
  className?: string;
}

/** Rich floating panel anchored to a trigger; closes on outside click and Escape. */
export function Popover({ children, title, content, placement = 'bottom', trigger = 'click', className }: PopoverProps) {
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  const pos = useFloating(anchorRef, panelRef, open, placement);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!panelRef.current?.contains(t) && !anchorRef.current?.contains(t)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        anchorRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (!isValidElement(children)) return children;
  const child = children as ReactElement<TriggerProps & { 'aria-expanded'?: boolean; 'aria-controls'?: string }>;
  const cp = child.props;
  const hoverOpen = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  const hoverClose = () => {
    timer.current = window.setTimeout(() => setOpen(false), 150);
  };

  return (
    <>
      {cloneElement(child, {
        ref: (el: HTMLElement | null) => mergeRef(el, anchorRef, (child as unknown as { ref?: unknown }).ref ?? cp.ref),
        'aria-expanded': open,
        'aria-controls': open ? id : undefined,
        ...(trigger === 'click'
          ? { onClick: (e: unknown) => (setOpen((o) => !o), cp.onClick?.(e)) }
          : { onMouseEnter: hoverOpen, onMouseLeave: hoverClose, onFocus: hoverOpen, onBlur: hoverClose }),
      })}
      {open && (
        <Portal>
          <div
            ref={panelRef}
            id={id}
            role="dialog"
            aria-label={typeof title === 'string' ? title : undefined}
            onMouseEnter={trigger === 'hover' ? hoverOpen : undefined}
            onMouseLeave={trigger === 'hover' ? hoverClose : undefined}
            style={pos ? { top: pos.top, left: pos.left } : { top: 0, left: 0 }}
            className={cn(
              'fixed z-[85] w-72 max-w-[calc(100vw-1rem)] rounded-card border border-border bg-surface-raised text-fg shadow-popover',
              !pos ? 'invisible' : 'animate-scale-in',
              className,
            )}
          >
            {title && (
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-2.5">
                <p className="text-sm font-semibold">{title}</p>
                {trigger === 'click' && (
                  <button type="button" onClick={close} aria-label="Close" className="grid size-6 place-items-center rounded-md text-fg-subtle hover:bg-surface-muted hover:text-fg">
                    <Icon name="close" size={14} />
                  </button>
                )}
              </div>
            )}
            <div className="px-4 py-3 text-sm text-fg-muted">{typeof content === 'function' ? content(close) : content}</div>
          </div>
        </Portal>
      )}
    </>
  );
}
