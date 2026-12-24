import { useEffect, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Progress } from '@/components/feedback/Feedback';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { StatusShell } from './StatusShell';

/** Shown as the return time. Set it when you plan real maintenance, for example "Sunday, 6:00 am IST". */
const RETURN_TIME = 'the time you announce here';
const STEPS = [
  { label: 'Back up the database', done: true },
  { label: 'Upgrade the payment service', done: true },
  { label: 'Move product images to the new storage', done: false },
  { label: 'Run checks and reopen the store', done: false },
];
const SERVICES: [string, 'Operational' | 'Maintenance'][] = [['Website', 'Maintenance'], ['Admin panel', 'Maintenance'], ['Payments', 'Operational'], ['Order tracking', 'Operational'], ['Email and SMS', 'Operational']];

export default function MaintenancePage() {
  const [checked, setChecked] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pct, setPct] = useState(62);
  useEffect(() => {
    const t = setInterval(() => setPct((p) => Math.min(95, p + 1)), 4000);
    return () => clearInterval(t);
  }, []);
  return (
    <StatusShell>
      <div className="grid w-full max-w-4xl gap-8 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <span className="grid size-14 place-items-center rounded-card bg-warning-soft text-warning-soft-fg">
            <Icon name="wrench" size={28} />
          </span>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-fg sm:text-4xl">We’ll be back shortly</h1>
          <p className="mt-3 text-fg-muted">We are working on the site to make it faster and more reliable. Your account and your orders are safe.</p>
          <p className="mt-4 text-sm text-fg">
            <span className="font-medium">Expected back:</span> {RETURN_TIME}
          </p>
          <Progress value={pct} label="Maintenance progress" showValue className="mt-6" tone="warning" />
          <ol className="mt-6 space-y-3">
            {STEPS.map((s, i) => {
              const current = !s.done && (i === 0 || STEPS[i - 1]!.done);
              return (
                <li key={s.label} className="flex items-center gap-3 text-sm">
                  <span className={cn('grid size-6 shrink-0 place-items-center rounded-full', s.done ? 'bg-success text-on-primary' : current ? 'bg-warning-soft text-warning-soft-fg' : 'bg-surface-muted text-fg-subtle')}>
                    {s.done ? <Icon name="check" size={14} /> : current ? <span className="size-2 animate-pulse rounded-full bg-warning" /> : <span className="text-xs">{i + 1}</span>}
                  </span>
                  <span className={cn(s.done ? 'text-fg-muted line-through' : current ? 'font-medium text-fg' : 'text-fg-muted')}>{s.label}</span>
                </li>
              );
            })}
          </ol>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button
              icon="refresh"
              loading={busy}
              onClick={() => {
                setBusy(true);
                setTimeout(() => {
                  setBusy(false);
                  setChecked(new Date().toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }));
                }, 900);
              }}
            >
              Check again
            </Button>
            {checked && <span className="text-sm text-fg-muted" role="status">Still in progress (checked at {checked}).</span>}
          </div>
        </div>
        <aside className="rounded-card border border-border bg-surface p-5" aria-label="Service status">
          <h2 className="font-semibold text-fg">Service status</h2>
          <ul className="mt-4 space-y-3">
            {SERVICES.map(([n, st]) => (
              <li key={n} className="flex items-center justify-between gap-2 text-sm">
                <span className="text-fg">{n}</span>
                <span className={cn('inline-flex items-center gap-1.5', st === 'Operational' ? 'text-success-soft-fg' : 'text-warning-soft-fg')}>
                  <span className={cn('size-2 rounded-full', st === 'Operational' ? 'bg-success' : 'bg-warning')} />
                  {st}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-5 border-t border-border pt-4 text-sm text-fg-muted">Need help now? Write to <a href="mailto:support@yourdomain.com" className="text-link hover:underline">support@yourdomain.com</a>.</p>
          <p className="mt-3 text-xs text-fg-muted">Sample page: the progress and the states are not real.</p>
        </aside>
      </div>
    </StatusShell>
  );
}
