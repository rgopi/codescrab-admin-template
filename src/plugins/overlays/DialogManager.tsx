import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Input } from '@/components/forms/Input';
import { Modal, type ModalProps } from '@/components/modals/Modal';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

type DialogTone = 'primary' | 'danger' | 'warning' | 'success' | 'info';

export interface ConfirmOptions {
  title: ReactNode;
  message?: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: DialogTone;
  /** Ask the user to type this text before the confirm button turns on (for destructive actions). */
  requireText?: string;
  /**
   * Work to finish before the dialog closes. The buttons are off meanwhile.
   * If it throws, the message is shown and the dialog stays open.
   */
  onConfirm?: () => void | Promise<void>;
  /** Icon name. Follows the tone by default. */
  icon?: string;
  /** Close with Escape or a click outside. Default true. */
  dismissible?: boolean;
  backdrop?: ModalProps['backdrop'];
}

export interface PromptOptions {
  title: ReactNode;
  message?: ReactNode;
  label: string;
  defaultValue?: string;
  placeholder?: string;
  confirmLabel?: string;
  /** Return an error message to block submit. */
  validate?: (value: string) => string | undefined;
}

export interface AlertOptions {
  title: ReactNode;
  message?: ReactNode;
  tone?: DialogTone;
  okLabel?: string;
  /** Icon name. Follows the tone by default. */
  icon?: string;
  dismissible?: boolean;
  backdrop?: ModalProps['backdrop'];
}

export interface DialogApi {
  confirm: (o: ConfirmOptions) => Promise<boolean>;
  prompt: (o: PromptOptions) => Promise<string | null>;
  alert: (o: AlertOptions) => Promise<void>;
}

type Entry =
  | { id: number; kind: 'confirm'; o: ConfirmOptions; resolve: (v: boolean) => void }
  | { id: number; kind: 'prompt'; o: PromptOptions; resolve: (v: string | null) => void }
  | { id: number; kind: 'alert'; o: AlertOptions; resolve: () => void };

const Ctx = createContext<DialogApi | null>(null);

const ICON: Record<DialogTone, string> = { primary: 'info', info: 'info', success: 'check-circle', warning: 'alert-triangle', danger: 'alert-triangle' };
const ICON_BG: Record<DialogTone, string> = {
  primary: 'bg-primary-soft text-primary-soft-fg',
  info: 'bg-info-soft text-info-soft-fg',
  success: 'bg-success-soft text-success-soft-fg',
  warning: 'bg-warning-soft text-warning-soft-fg',
  danger: 'bg-danger-soft text-danger-soft-fg',
};

function DialogView({ entry, onDone }: { entry: Entry; onDone: (value: unknown) => void }) {
  const [open, setOpen] = useState(true);
  const [value, setValue] = useState(entry.kind === 'prompt' ? (entry.o.defaultValue ?? '') : '');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const result = useRef<unknown>(entry.kind === 'confirm' ? false : entry.kind === 'prompt' ? null : undefined);
  const close = (v?: unknown) => {
    if (v !== undefined) result.current = v;
    setOpen(false);
    // Let the exit animation play, then resolve and unmount.
    setTimeout(() => onDone(result.current), 160);
  };
  const tone: DialogTone = entry.kind === 'prompt' ? 'primary' : (entry.o.tone ?? (entry.kind === 'confirm' ? 'danger' : 'info'));
  const blocked = entry.kind === 'confirm' && !!entry.o.requireText && value !== entry.o.requireText;

  const submit = async () => {
    if (busy) return;
    if (entry.kind === 'prompt') {
      const err = entry.o.validate?.(value);
      if (err) return setError(err);
      return close(value);
    }
    if (blocked) return;
    if (entry.kind === 'confirm' && entry.o.onConfirm) {
      setError(undefined);
      setBusy(true);
      try {
        await entry.o.onConfirm();
      } catch (e) {
        setBusy(false);
        return setError(e instanceof Error && e.message ? e.message : 'That did not work. Try again.');
      }
    }
    close(entry.kind === 'confirm' ? true : undefined);
  };

  return (
    <Modal
      open={open}
      onClose={() => !busy && close()}
      dismissible={!busy && (entry.kind === 'prompt' || entry.o.dismissible !== false)}
      backdrop={entry.kind === 'prompt' ? undefined : entry.o.backdrop}
      size="sm"
      labelledBy={`dlg-title-${entry.id}`}
      footer={
        <div className="flex justify-end gap-2">
          {entry.kind !== 'alert' && (
            <Button variant="outline" disabled={busy} onClick={() => close()}>
              {(entry.kind === 'confirm' && entry.o.cancelLabel) || 'Cancel'}
            </Button>
          )}
          <Button tone={tone === 'primary' || tone === 'info' ? 'primary' : tone} disabled={blocked} loading={busy} onClick={() => void submit()}>
            {entry.kind === 'alert' ? (entry.o.okLabel ?? 'OK') : (entry.o.confirmLabel ?? (entry.kind === 'prompt' ? 'Save' : 'Confirm'))}
          </Button>
        </div>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submit();
        }}
        className="flex gap-4"
      >
        <span className={cn('grid size-10 shrink-0 place-items-center rounded-full', ICON_BG[tone])}>
          <Icon name={entry.kind === 'prompt' ? 'pencil' : (entry.o.icon ?? ICON[tone])} size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`dlg-title-${entry.id}`} className="text-base font-semibold text-fg">{entry.o.title}</h2>
          {entry.o.message && <div className="mt-1 text-sm text-fg-muted">{entry.o.message}</div>}
          {entry.kind === 'prompt' && (
            <label className="mt-3 block text-sm">
              <span className="mb-1 block font-medium text-fg">{entry.o.label}</span>
              <Input
                autoFocus
                value={value}
                placeholder={entry.o.placeholder}
                invalid={!!error}
                aria-describedby={error ? `dlg-err-${entry.id}` : undefined}
                onChange={(e) => {
                  setValue(e.target.value);
                  setError(undefined);
                }}
              />
              {error && (
                <span id={`dlg-err-${entry.id}`} className="mt-1 block text-xs text-danger">
                  {error}
                </span>
              )}
            </label>
          )}
          {entry.kind === 'confirm' && entry.o.requireText && (
            <label className="mt-3 block text-sm">
              <span className="mb-1 block text-fg-muted">
                Type <strong className="font-mono text-fg">{entry.o.requireText}</strong> to confirm
              </span>
              <Input autoFocus value={value} onChange={(e) => setValue(e.target.value)} autoComplete="off" />
            </label>
          )}
          {entry.kind === 'confirm' && error && <p role="alert" className="mt-3 text-sm text-danger-soft-fg">{error}</p>}
          <button type="submit" hidden />
        </div>
      </form>
    </Modal>
  );
}

/** Promise-based confirm, prompt and alert dialogs. Wrap the app once, then `await dialogs.confirm({...})` anywhere. Dialogs queue one at a time. */
export function DialogProvider({ children }: { children: ReactNode }) {
  const [queue, setQueue] = useState<Entry[]>([]);
  const seq = useRef(1);
  const push = useCallback(<T,>(kind: Entry['kind'], o: unknown) => new Promise<T>((resolve) => setQueue((q) => [...q, { id: seq.current++, kind, o, resolve } as Entry])), []);
  const api = useMemo<DialogApi>(
    () => ({
      confirm: (o) => push<boolean>('confirm', o),
      prompt: (o) => push<string | null>('prompt', o),
      alert: (o) => push<void>('alert', o),
    }),
    [push],
  );
  const current = queue[0];
  return (
    <Ctx.Provider value={api}>
      {children}
      {current && (
        <DialogView
          key={current.id}
          entry={current}
          onDone={(v) => {
            (current.resolve as (x: unknown) => void)(v);
            setQueue((q) => q.slice(1));
          }}
        />
      )}
    </Ctx.Provider>
  );
}

export function useDialogs(): DialogApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useDialogs must be used inside <DialogProvider>.');
  return ctx;
}
