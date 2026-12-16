import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { CopyButton } from '@/components/data/CodeBlock';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox, Switch } from '@/components/forms/Choice';
import { OtpInput } from '@/components/forms/OtpInput';
import { Modal } from '@/components/modals/Modal';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { AccountShell, Section } from './AccountShell';

const SECRET = 'JBSW Y3DP EHPK 3PXP';

/** Decorative QR-style pattern drawn from a seed. It is not a scannable code. */
function QrPlaceholder({ seed = 7, size = 168 }: { seed?: number; size?: number }) {
  const cells = useMemo(() => {
    let s = seed;
    const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const n = 25;
    const out: [number, number][] = [];
    const finder = (x: number, y: number) => (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!finder(x, y) && rnd() > 0.52) out.push([x, y]);
    return out;
  }, [seed]);
  const eye = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x + 0.5} y={y + 0.5} width={6} height={6} fill="none" stroke="currentColor" strokeWidth={1} />
      <rect x={x + 2} y={y + 2} width={3} height={3} fill="currentColor" />
    </g>
  );
  return (
    <svg viewBox="-2 -2 29 29" width={size} height={size} role="img" aria-label="Setup code for your authenticator app (demo pattern)" className="rounded-lg bg-white p-1 text-black">
      {cells.map(([x, y]) => (
        <rect key={`${x}.${y}`} x={x} y={y} width={1.02} height={1.02} fill="currentColor" />
      ))}
      {eye(0, 0)}
      {eye(18, 0)}
      {eye(0, 18)}
    </svg>
  );
}

const CODES = ['7KQ2M-9TXRA', 'P4WN8-2LHCE', 'ZD63F-QK9VB', 'M8RT2-X5NJW', 'H2CB7-VLQ94', 'Y9EK3-TP6MD', '3XNW8-RG2FK', 'BQ5LH-7CZTE', 'W6JM4-ND8PA', 'R2TY9-KF3XC'];

function TwoFactorSetup({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [step, setStep] = useState<'scan' | 'codes'>('scan');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [savedCodes, setSavedCodes] = useState(false);

  const close = () => {
    onClose();
    setTimeout(() => (setStep('scan'), setCode(''), setError(''), setSavedCodes(false)), 200);
  };
  const verify = async (v = code) => {
    if (v.replace(/\s/g, '').length < 6) return setError('Enter the 6-digit code from the app.');
    setBusy(true);
    await new Promise((r) => setTimeout(r, 700));
    setBusy(false);
    if (v === '000000') return setError('That code did not match. Check the time on your phone is set automatically.');
    setError('');
    setStep('codes');
  };

  return (
    <Modal
      open={open}
      onClose={close}
      size="md"
      title={step === 'scan' ? 'Set up two-factor sign-in' : 'Save your recovery codes'}
      description={step === 'scan' ? 'Use Google Authenticator, Microsoft Authenticator or any TOTP app.' : 'If you lose your phone, each of these codes signs you in once. Keep them somewhere safe.'}
      footer={
        step === 'scan' ? (
          <>
            <Button variant="ghost" tone="secondary" onClick={close}>
              Cancel
            </Button>
            <Button onClick={() => void verify()} loading={busy} loadingText="Checking">
              Verify
            </Button>
          </>
        ) : (
          <Button
            disabled={!savedCodes}
            onClick={() => {
              onDone();
              close();
              toast.success('Two-factor sign-in is on', 'We will ask for a code when you sign in on a new device.');
            }}
          >
            Finish
          </Button>
        )
      }
    >
      {step === 'scan' ? (
        <ol className="grid gap-5 text-sm">
          <li className="grid gap-3 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
            <QrPlaceholder />
            <div>
              <p className="font-medium text-fg">1. Scan this code with your app</p>
              <p className="mt-1 text-fg-muted">Can't scan? Enter this key instead:</p>
              <div className="mt-2 flex items-center gap-2 rounded-control bg-surface-muted px-3 py-2">
                <code className="flex-1 font-mono text-sm tracking-wider text-fg">{SECRET}</code>
                <CopyButton text={SECRET.replace(/\s/g, '')} />
              </div>
            </div>
          </li>
          <li>
            <p className="mb-2 font-medium text-fg">2. Enter the 6-digit code it shows</p>
            <OtpInput value={code} onChange={setCode} onComplete={(v) => void verify(v)} invalid={!!error} groupAfter={3} label="Code from authenticator app" />
            {error && (
              <p role="alert" className="mt-2 text-danger-soft-fg">
                {error}
              </p>
            )}
            <p className="mt-2 text-xs text-fg-muted">Demo: any code except 000000 works.</p>
          </li>
        </ol>
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-2 rounded-card bg-surface-muted p-4 font-mono text-sm text-fg">
            {CODES.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap gap-2">
            <CopyButton text={CODES.join('\n')} label="Copy codes" />
            <Button
              size="sm"
              variant="outline"
              tone="secondary"
              icon="download"
              onClick={() => {
                const url = URL.createObjectURL(new Blob([`CodeScrab recovery codes\n\n${CODES.join('\n')}\n`], { type: 'text/plain' }));
                const a = Object.assign(document.createElement('a'), { href: url, download: 'codescrab-recovery-codes.txt' });
                a.click();
                URL.revokeObjectURL(url);
              }}
            >
              Download
            </Button>
          </div>
          <div className="mt-4">
            <Checkbox checked={savedCodes} onChange={(e) => setSavedCodes(e.target.checked)} label="I have saved these codes" />
          </div>
        </>
      )}
    </Modal>
  );
}

const SESSIONS = [
  { id: 's1', device: 'Chrome on Windows 11', icon: 'laptop', place: 'Bengaluru, Karnataka', when: 'Active now', current: true },
  { id: 's2', device: 'CodeScrab app on Android 15', icon: 'smartphone', place: 'Bengaluru, Karnataka', when: '35 minutes ago' },
  { id: 's3', device: 'Safari on iPad', icon: 'tablet', place: 'Mysuru, Karnataka', when: '4 days ago' },
  { id: 's4', device: 'Edge on Windows 10', icon: 'monitor', place: 'Chennai, Tamil Nadu', when: '12 days ago' },
];

export default function SecurityPage() {
  const toast = useToast();
  const dialogs = useDialogs();
  const navigate = useNavigate();
  const [twoFactor, setTwoFactor] = useState(false);
  const [setup, setSetup] = useState(false);
  const [alerts, setAlerts] = useState({ newDevice: true, failed: true, passwordChange: true });
  const [sessions, setSessions] = useState(SESSIONS);
  const score = 40 + (twoFactor ? 35 : 0) + (alerts.newDevice ? 10 : 0) + 15;

  return (
    <AccountShell title="Security" description="Keep your account safe with two-factor sign-in, alerts and session control.">
      <section className="flex flex-wrap items-center gap-5 rounded-card border border-border bg-surface p-5 shadow-card">
        <span className={cn('grid size-14 place-items-center rounded-2xl', score >= 80 ? 'bg-success-soft text-success-soft-fg' : 'bg-warning-soft text-warning-soft-fg')}>
          <Icon name={score >= 80 ? 'shield-check' : 'shield'} size={28} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-fg">Security score: {score} / 100</p>
          <p className="text-sm text-fg-muted">{twoFactor ? 'Your account is well protected.' : 'Turn on two-factor sign-in to protect your account if your password leaks.'}</p>
        </div>
        {!twoFactor && (
          <Button icon="shield-lock" onClick={() => setSetup(true)}>
            Turn on two-factor
          </Button>
        )}
      </section>

      <Section title="Sign-in methods">
        <ul className="divide-y divide-border">
          <li className="flex flex-wrap items-center gap-3 pb-4">
            <Icon name="key" size={20} className="text-fg-muted" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-fg">Password</span>
              <span className="block text-sm text-fg-muted">Last changed 4 months ago</span>
            </span>
            <Button size="sm" variant="outline" tone="secondary" onClick={() => navigate('/account/password')}>
              Change
            </Button>
          </li>
          <li className="flex flex-wrap items-center gap-3 py-4">
            <Icon name="shield-lock" size={20} className="text-fg-muted" />
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 font-medium text-fg">
                Authenticator app {twoFactor ? <Badge tone="success" size="sm">On</Badge> : <Badge tone="secondary" size="sm">Off</Badge>}
              </span>
              <span className="block text-sm text-fg-muted">A 6-digit code from your phone when you sign in on a new device.</span>
            </span>
            {twoFactor ? (
              <Button
                size="sm"
                variant="outline"
                tone="danger"
                onClick={async () => {
                  if (await dialogs.confirm({ title: 'Turn off two-factor sign-in?', message: 'Anyone with your password could then sign in to your account.', confirmLabel: 'Turn off' })) {
                    setTwoFactor(false);
                    toast.info('Two-factor sign-in is off');
                  }
                }}
              >
                Turn off
              </Button>
            ) : (
              <Button size="sm" onClick={() => setSetup(true)}>
                Set up
              </Button>
            )}
          </li>
          <li className="flex flex-wrap items-center gap-3 py-4">
            <Icon name="smartphone" size={20} className="text-fg-muted" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-fg">SMS backup</span>
              <span className="block text-sm text-fg-muted">Codes to +91 9876XXXXXX if you can't use the app.</span>
            </span>
            <Badge tone="success" size="sm">
              Verified
            </Badge>
          </li>
          <li className="flex flex-wrap items-center gap-3 pt-4">
            <Icon name="fingerprint" size={20} className="text-fg-muted" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium text-fg">Passkeys</span>
              <span className="block text-sm text-fg-muted">Sign in with your fingerprint, face or screen lock.</span>
            </span>
            <Button size="sm" variant="outline" tone="secondary" icon="plus" onClick={() => toast.info('Add a passkey', 'Connect WebAuthn in your auth service to enable this.')}>
              Add passkey
            </Button>
          </li>
        </ul>
      </Section>

      <Section title="Security alerts" description="We email you and send a notification when these happen.">
        <div className="grid gap-4">
          <Switch checked={alerts.newDevice} onChange={(v) => setAlerts((a) => ({ ...a, newDevice: v }))} label="Sign-in from a new device or location" />
          <Switch checked={alerts.failed} onChange={(v) => setAlerts((a) => ({ ...a, failed: v }))} label="Several failed sign-in attempts" />
          <Switch checked={alerts.passwordChange} onChange={(v) => setAlerts((a) => ({ ...a, passwordChange: v }))} label="Password or two-factor changes" description="Always on for administrators." disabled />
        </div>
      </Section>

      <Section
        title="Where you're signed in"
        description="Sign out of any device you don't recognise, then change your password."
        footer={
          sessions.length > 1 && (
            <Button
              variant="outline"
              tone="danger"
              icon="log-out"
              onClick={async () => {
                if (await dialogs.confirm({ title: 'Sign out of all other devices?', message: `${sessions.length - 1} sessions will end. You stay signed in here.`, confirmLabel: 'Sign out others' })) {
                  setSessions((s) => s.filter((x) => x.current));
                  toast.success('Signed out of other devices');
                }
              }}
            >
              Sign out of all other devices
            </Button>
          )
        }
      >
        <ul className="divide-y divide-border">
          {sessions.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="grid size-10 shrink-0 place-items-center rounded-control bg-surface-muted text-fg-muted">
                <Icon name={s.icon} size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium text-fg">{s.device}</span>
                <span className="block text-xs text-fg-muted">
                  {s.place} · {s.when}
                </span>
              </span>
              {s.current ? (
                <Badge tone="success">This device</Badge>
              ) : (
                <Button
                  size="sm"
                  variant="ghost"
                  tone="danger"
                  onClick={() => {
                    setSessions((list) => list.filter((x) => x.id !== s.id));
                    toast.success('Signed out', s.device);
                  }}
                >
                  Sign out
                </Button>
              )}
            </li>
          ))}
        </ul>
      </Section>

      <TwoFactorSetup open={setup} onClose={() => setSetup(false)} onDone={() => setTwoFactor(true)} />
    </AccountShell>
  );
}
