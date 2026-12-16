import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react';
import { cn } from '@/utilities/cn';

export interface OtpInputProps {
  /** Number of boxes. Default 6. */
  length?: number;
  value: string;
  onChange: (value: string) => void;
  /** Called once every box is filled. */
  onComplete?: (value: string) => void;
  /** Digits only (default) or letters and digits, such as recovery codes. */
  type?: 'numeric' | 'alphanumeric';
  /** Hide typed characters, like a PIN. */
  mask?: boolean;
  invalid?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Accessible name for the group, such as "Verification code". */
  label?: string;
  /** Put a gap after this many boxes, such as 3 for "123 456". */
  groupAfter?: number;
  className?: string;
}

/**
 * One-time code input: one box per character, typing moves forward,
 * Backspace moves back, arrows move between boxes and pasting fills every box.
 * The first box asks the browser for SMS codes (autocomplete="one-time-code").
 */
export function OtpInput({
  length = 6,
  value,
  onChange,
  onComplete,
  type = 'numeric',
  mask,
  invalid,
  disabled,
  autoFocus,
  label = 'Verification code',
  groupAfter,
  className,
}: OtpInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const chars = Array.from({ length }, (_, i) => value[i] ?? '');
  const allowed = type === 'numeric' ? /[0-9]/ : /[0-9a-z]/i;

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus();
  }, [autoFocus]);

  const commit = (next: string) => {
    const clean = next.slice(0, length);
    onChange(clean);
    if (clean.length === length && !clean.includes(' ')) onComplete?.(clean);
  };

  const setAt = (i: number, ch: string) => {
    const arr = chars.slice();
    arr[i] = ch;
    // Keep the string dense: an emptied middle box becomes a space.
    commit(arr.map((c) => c || ' ').join('').trimEnd());
  };

  const focus = (i: number) => {
    const el = refs.current[Math.max(0, Math.min(length - 1, i))];
    el?.focus();
    el?.select();
  };

  const fill = (text: string, from: number) => {
    const picked = [...text].filter((c) => allowed.test(c)).map((c) => (type === 'alphanumeric' ? c.toUpperCase() : c));
    if (!picked.length) return;
    const arr = chars.slice();
    picked.forEach((c, k) => {
      if (from + k < length) arr[from + k] = c;
    });
    commit(arr.map((c) => c || ' ').join('').trimEnd());
    focus(Math.min(length - 1, from + picked.length));
  };

  const onKeyDown = (i: number) => (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault();
      if (chars[i]) setAt(i, '');
      else if (i > 0) {
        setAt(i - 1, '');
        focus(i - 1);
      }
    } else if (e.key === 'Delete') {
      e.preventDefault();
      setAt(i, '');
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      focus(i - 1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      focus(i + 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      focus(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      focus(length - 1);
    }
  };

  const onPaste = (i: number) => (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    fill(e.clipboardData.getData('text'), i);
  };

  return (
    <div role="group" aria-label={label} className={cn('flex items-center gap-2', className)}>
      {chars.map((c, i) => (
        <span key={i} className={cn('contents')}>
          {groupAfter && i === groupAfter && <span aria-hidden="true" className="h-0.5 w-2 rounded bg-border-strong" />}
          <input
            ref={(el) => {
              refs.current[i] = el;
            }}
            value={c.trim()}
            onChange={(e) => {
              const v = e.target.value;
              // Browsers may insert several characters (autofill); treat them as a paste.
              if (v.length > 1) fill(v, i);
              else if (v === '' || allowed.test(v)) {
                setAt(i, type === 'alphanumeric' ? v.toUpperCase() : v);
                if (v) focus(i + 1);
              }
            }}
            onKeyDown={onKeyDown(i)}
            onPaste={onPaste(i)}
            onFocus={(e) => e.target.select()}
            inputMode={type === 'numeric' ? 'numeric' : 'text'}
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            type={mask ? 'password' : 'text'}
            maxLength={length}
            disabled={disabled}
            aria-label={`${label}, character ${i + 1} of ${length}`}
            aria-invalid={invalid || undefined}
            className={cn(
              'size-11 min-w-0 rounded-control border bg-surface text-center text-lg font-semibold text-fg tabular-nums transition outline-none sm:size-12',
              'focus:border-primary focus:ring-3 focus:ring-primary/25 disabled:opacity-60',
              invalid ? 'border-danger' : c.trim() ? 'border-border-strong' : 'border-border',
            )}
          />
        </span>
      ))}
    </div>
  );
}
