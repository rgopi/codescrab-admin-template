import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Button } from '@/components/buttons/Button';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { OtpInput } from './OtpInput';

export type OtpResult = 'ok' | 'invalid' | 'expired';

export interface OtpVerificationProps {
  /** Where the code went, already masked, such as "g***@yourdomain.com". */
  destination: ReactNode;
  /** Ask your API whether the code is right. Never check a real code in the browser. */
  onVerify: (code: string) => Promise<OtpResult>;
  /** Ask your API to send a new code. */
  onResend: () => Promise<void> | void;
  /** Called after the success message has shown for a moment. */
  onDone?: () => void;
  length?: number;
  /** Seconds until a new code can be requested. */
  resendAfter?: number;
  /** Seconds the code is valid. */
  expiresIn?: number;
  label?: string;
  submitLabel?: string;
  className?: string;
}

export const clockText = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** One-time code form: boxes, expiry countdown, "send again" with a wait, and the invalid, expired and success states. */
export function OtpVerification({ destination, onVerify, onResend, onDone, length = 6, resendAfter = 30, expiresIn = 300, label = 'Verification code', submitLabel = 'Verify', className }: OtpVerificationProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [state, setState] = useState<'idle' | 'checking' | 'sending' | 'done'>('idle');
  const [sentAt, setSentAt] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());
  const [refused, setRefused] = useState(false);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (state === 'done') return;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [state]);
  useEffect(() => {
    if (state !== 'done') return;
    const t = setTimeout(() => done.current?.(), 1200);
    return () => clearTimeout(t);
  }, [state]);

  const passed = Math.floor(Math.max(0, now - sentAt) / 1000);
  const wait = Math.max(0, resendAfter - passed);
  const left = Math.max(0, expiresIn - passed);
  const expired = refused || left === 0;

  const verify = async (value = code) => {
    if (state !== 'idle' || expired) return;
    if (value.replace(/\s/g, '').length < length) return setError(`Enter all ${length} digits.`);
    setError('');
    setState('checking');
    try {
      const result = await onVerify(value);
      if (result === 'ok') return setState('done');
      setCode('');
      setRefused(result === 'expired');
      setError(result === 'expired' ? '' : 'That code is not right. Check the latest message and try again.');
    } catch {
      setError('We could not check the code. Try again.');
    }
    setState('idle');
  };
  const resend = async () => {
    setState('sending');
    try {
      await onResend();
      setCode('');
      setError('');
      setRefused(false);
      setSentAt(Date.now());
      setNow(Date.now());
    } catch {
      setError('We could not send a new code. Try again.');
    }
    setState('idle');
  };

  if (state === 'done')
    return (
      <div role="status" className={cn('grid justify-items-center gap-3 py-4 text-center', className)}>
        <span className="grid size-14 place-items-center rounded-full bg-success-soft text-success-soft-fg"><Icon name="check" size={28} /></span>
        <p className="text-lg font-semibold text-fg">Verified</p>
      </div>
    );
  return (
    <form noValidate onSubmit={(e) => { e.preventDefault(); void verify(); }} className={cn('grid gap-4', className)}>
      <p className="text-sm text-fg-muted">We sent a {length}-digit code to <b className="font-medium text-fg">{destination}</b>.</p>
      <OtpInput length={length} value={code} onChange={(v) => { setCode(v); setError(''); }} onComplete={(v) => void verify(v)} invalid={!!error} disabled={state !== 'idle' || expired} autoFocus groupAfter={length === 6 ? 3 : undefined} label={label} />
      {expired ? (
        <p role="alert" className="text-sm text-warning-soft-fg">This code has expired. Ask for a new one.</p>
      ) : (
        <p className="text-sm text-fg-muted">The code works for <span className="font-medium text-fg tabular-nums">{clockText(left)}</span> more.</p>
      )}
      {error && <p role="alert" className="text-sm text-danger-soft-fg">{error}</p>}
      <Button type="submit" block size="lg" loading={state === 'checking'} loadingText="Checking" disabled={expired}>{submitLabel}</Button>
      <Button block variant={expired ? 'solid' : 'ghost'} loading={state === 'sending'} loadingText="Sending" disabled={wait > 0 && !refused} onClick={() => void resend()}>
        {wait > 0 && !refused ? `Send again in ${clockText(wait)}` : 'Send a new code'}
      </Button>
    </form>
  );
}
