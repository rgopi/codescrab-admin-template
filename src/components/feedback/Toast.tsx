import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Portal } from '@/components/overlays/Portal';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export type ToastTone = 'default' | 'success' | 'danger' | 'warning' | 'info';
export type ToastPosition = 'top-end' | 'top-start' | 'top-center' | 'bottom-end' | 'bottom-start' | 'bottom-center';

export interface ToastOptions {
  title: ReactNode;
  description?: ReactNode;
  tone?: ToastTone;
  /** Milliseconds; 0 keeps it until dismissed. Default 5000. */
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastItem extends ToastOptions {
  id: number;
}

interface ToastApi {
  show: (t: ToastOptions) => number;
  success: (title: ReactNode, description?: ReactNode) => number;
  error: (title: ReactNode, description?: ReactNode) => number;
  warning: (title: ReactNode, description?: ReactNode) => number;
  info: (title: ReactNode, description?: ReactNode) => number;
  dismiss: (id: number) => void;
  clear: () => void;
  position: ToastPosition;
  setPosition: (p: ToastPosition) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const ICON: Record<ToastTone, string> = { default: 'bell', success: 'check-circle', danger: 'x-circle', warning: 'alert-triangle', info: 'info' };
const ICON_CLASS: Record<ToastTone, string> = {
  default: 'text-primary',
  success: 'text-success',
  danger: 'text-danger',
  warning: 'text-warning',
  info: 'text-info',
};

const POSITION: Record<ToastPosition, string> = {
  'top-end': 'top-4 end-4 items-end',
  'top-start': 'top-4 start-4 items-start',
  'top-center': 'top-4 inset-x-0 items-center',
  'bottom-end': 'bottom-4 end-4 items-end',
  'bottom-start': 'bottom-4 start-4 items-start',
  'bottom-center': 'bottom-4 inset-x-0 items-center',
};

/** Provides `useToast()` and renders the toast stack. Wrap the app once. */
export function ToastProvider({ children, max = 5 }: { children: ReactNode; max?: number }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [position, setPosition] = useState<ToastPosition>('top-end');
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), []);
  const show = useCallback(
    (t: ToastOptions) => {
      const id = nextId.current++;
      setToasts((list) => [...list, { ...t, id }].slice(-max));
      return id;
    },
    [max],
  );

  const api = useMemo<ToastApi>(
    () => ({
      show,
      success: (title, description) => show({ title, description, tone: 'success' }),
      error: (title, description) => show({ title, description, tone: 'danger' }),
      warning: (title, description) => show({ title, description, tone: 'warning' }),
      info: (title, description) => show({ title, description, tone: 'info' }),
      dismiss,
      clear: () => setToasts([]),
      position,
      setPosition,
    }),
    [show, dismiss, position],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Portal>
        <div aria-live="polite" aria-relevant="additions" className={cn('pointer-events-none fixed z-[95] flex flex-col gap-2 px-4', POSITION[position])}>
          {(position.startsWith('bottom') ? [...toasts].reverse() : toasts).map((t) => (
            <ToastCard key={t.id} toast={t} onDismiss={() => dismiss(t.id)} />
          ))}
        </div>
      </Portal>
    </ToastContext.Provider>
  );
}

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: () => void }) {
  const tone = toast.tone ?? 'default';
  const duration = toast.duration ?? 5000;
  const [paused, setPaused] = useState(false);
  const remaining = useRef(duration);
  const started = useRef(Date.now());

  useEffect(() => {
    if (!duration || paused) return;
    started.current = Date.now();
    const t = window.setTimeout(onDismiss, remaining.current);
    return () => {
      window.clearTimeout(t);
      remaining.current -= Date.now() - started.current;
    };
  }, [duration, paused, onDismiss]);

  return (
    <div
      role={tone === 'danger' ? 'alert' : 'status'}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="pointer-events-auto relative flex w-full max-w-sm animate-slide-up gap-3 overflow-hidden rounded-card border border-border bg-surface-raised p-4 text-fg shadow-popover sm:w-96"
    >
      <Icon name={ICON[tone]} size={20} className={cn('mt-px shrink-0', ICON_CLASS[tone])} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.description && <p className="mt-0.5 text-sm text-fg-muted">{toast.description}</p>}
        {toast.action && (
          <button
            type="button"
            onClick={() => {
              toast.action!.onClick();
              onDismiss();
            }}
            className="mt-2 text-sm font-medium text-link hover:text-link-hover"
          >
            {toast.action.label}
          </button>
        )}
      </div>
      <button type="button" onClick={onDismiss} aria-label="Dismiss notification" className="-m-1 grid size-7 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-surface-muted hover:text-fg">
        <Icon name="close" size={15} />
      </button>
      {duration > 0 && (
        <span
          aria-hidden="true"
          className={cn('absolute inset-x-0 bottom-0 h-0.5 origin-left bg-current opacity-40 rtl:origin-right', ICON_CLASS[tone])}
          style={{ animation: `cs-toast-timer ${duration}ms linear forwards`, animationPlayState: paused ? 'paused' : 'running' }}
        />
      )}
    </div>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>.');
  return ctx;
}
