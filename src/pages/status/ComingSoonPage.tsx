import { useEffect, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { Input } from '@/components/forms/Input';
import { Icon } from '@/icons/Icon';
import { StatusShell } from './StatusShell';

/** Launch date shown in the countdown. Change it to yours. */
const LAUNCH = new Date(2027, 0, 26, 10, 0, 0);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function useCountdown(to: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const ms = Math.max(0, +to - now);
  return { days: Math.floor(ms / 864e5), hours: Math.floor(ms / 36e5) % 24, minutes: Math.floor(ms / 6e4) % 60, seconds: Math.floor(ms / 1e3) % 60, done: ms === 0 };
}

export default function ComingSoonPage() {
  const toast = useToast();
  const left = useCountdown(LAUNCH);
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const [joined, setJoined] = useState(false);
  const units: [string, number][] = [['Days', left.days], ['Hours', left.hours], ['Minutes', left.minutes], ['Seconds', left.seconds]];
  return (
    <StatusShell>
      <div className="w-full max-w-xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-sm font-medium text-primary-soft-fg">
          <Icon name="rocket" size={16} /> Launching {LAUNCH.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-fg sm:text-5xl">Something new is on the way</h1>
        <p className="mt-4 text-fg-muted">We are putting the finishing touches on our new store. Leave your email and we will let you know the moment it opens, with an early-bird offer.</p>
        <div className="mt-8 grid grid-cols-4 gap-2 sm:gap-4" role="timer" aria-live="off" aria-label={`${left.days} days, ${left.hours} hours and ${left.minutes} minutes to launch`}>
          {units.map(([l, v]) => (
            <div key={l} className="rounded-card border border-border bg-surface px-2 py-4 shadow-xs">
              <p className="text-3xl font-bold tabular-nums text-fg sm:text-4xl">{String(v).padStart(2, '0')}</p>
              <p className="mt-1 text-xs text-fg-muted">{l}</p>
            </div>
          ))}
        </div>
        {joined ? (
          <p className="mt-8 flex items-center justify-center gap-2 text-success-soft-fg" role="status">
            <Icon name="check-circle" size={18} /> You’re on the list. See you at launch!
          </p>
        ) : (
          <form
            className="mx-auto mt-8 max-w-md"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (!EMAIL.test(email.trim())) return setErr('Enter a valid email address.');
              setErr('');
              setJoined(true);
              toast.success('You’re on the list');
            }}
          >
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input type="email" aria-label="Email address" placeholder="gopi@yourdomain.com" value={email} invalid={!!err} aria-describedby={err ? 'notify-err' : undefined} onChange={(e) => setEmail(e.target.value)} className="flex-1" />
              <Button type="submit" icon="bell">Notify me</Button>
            </div>
            {err && <p id="notify-err" className="mt-2 text-start text-sm text-danger-soft-fg">{err}</p>}
            <p className="mt-2 text-xs text-fg-subtle">One email at launch. No spam.</p>
          </form>
        )}
      </div>
    </StatusShell>
  );
}
