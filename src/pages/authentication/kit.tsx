/**
 * Shared pieces for the authentication pages. These pages are front-end
 * demos: nothing is sent anywhere. Replace `fakeRequest` with your API calls.
 */
import { useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Icon } from '@/icons/Icon';
import { softStatic, type StatusTone } from '@/utilities/tones';
import { cn } from '@/utilities/cn';

export const DEMO_USER = { name: 'Gopi Ram', email: 'gopi@yourdomain.com', phone: '+91 9876XXXXXX' };

/** Simulated network call. */
export const fakeRequest = (ms = 900) => new Promise((r) => setTimeout(r, ms));

/** Mask an email or phone for "we sent a code to ..." messages. */
export const maskEmail = (email: string) => {
  const [user = '', domain = ''] = email.split('@');
  return `${user.slice(0, 2)}${'•'.repeat(Math.max(1, user.length - 2))}@${domain}`;
};
export const maskPhone = (phone: string) =>
  /x/i.test(phone) ? phone : phone.replace(/\d(?=(?:\D*\d){3})/g, (d, i) => (i < 4 ? d : '•'));

export function AuthHeading({ icon, tone = 'primary', title, description }: { icon?: string; tone?: StatusTone; title: string; description?: ReactNode }) {
  return (
    <div className="mb-7">
      {icon && (
        <span className={cn('mb-5 grid size-12 place-items-center rounded-2xl', softStatic[tone])}>
          <Icon name={icon} size={24} />
        </span>
      )}
      <h1 className="text-2xl font-bold tracking-tight text-fg">{title}</h1>
      {description && <p className="mt-2 text-sm text-fg-muted">{description}</p>}
    </div>
  );
}

/** Original letter marks for sign-in providers (no third-party logos). */
const PROVIDERS = [
  { id: 'google', label: 'Google', mark: 'G', bg: '#ea4335' },
  { id: 'microsoft', label: 'Microsoft', mark: 'M', bg: '#2f6fd6' },
  { id: 'github', label: 'GitHub', mark: 'GH', bg: '#24292f' },
] as const;

export function ProviderMark({ mark, bg, size = 20 }: { mark: string; bg: string; size?: number }) {
  return (
    <span aria-hidden="true" className="grid shrink-0 place-items-center rounded-md font-bold text-white" style={{ background: bg, width: size, height: size, fontSize: size * (mark.length > 1 ? 0.42 : 0.55) }}>
      {mark}
    </span>
  );
}

export function SocialButtons({ action = 'Continue', onSelect }: { action?: string; onSelect: (provider: string) => void }) {
  return (
    <div className="grid gap-2 sm:grid-cols-3">
      {PROVIDERS.map((p) => (
        <Button key={p.id} variant="outline" tone="secondary" onClick={() => onSelect(p.label)} aria-label={`${action} with ${p.label}`} className="justify-center">
          <ProviderMark mark={p.mark} bg={p.bg} />
          <span className="sm:sr-only">{p.label}</span>
        </Button>
      ))}
    </div>
  );
}

export function OrDivider({ children = 'or' }: { children?: ReactNode }) {
  return (
    <div className="my-6 flex items-center gap-3 text-xs text-fg-subtle uppercase">
      <span className="h-px flex-1 bg-border" />
      {children}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function AuthFooter({ children }: { children: ReactNode }) {
  return <p className="mt-8 text-center text-sm text-fg-muted">{children}</p>;
}

export function TextLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={cn('font-medium text-link hover:underline', className)}>
      {children}
    </Link>
  );
}

/** A demo note under a form, so people know which inputs trigger which state. */
export function DemoHint({ children }: { children: ReactNode }) {
  return (
    <p className="mt-6 flex gap-2 rounded-control border border-dashed border-border-strong p-3 text-xs text-fg-muted">
      <Icon name="info" size={15} className="mt-px shrink-0 text-info" />
      <span>{children}</span>
    </p>
  );
}

/** Countdown for "resend code" links. */
export function useCountdown(seconds: number) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (left <= 0) return;
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left]);
  return { left, restart: () => setLeft(seconds), done: left <= 0 };
}

export function ResendLink({ onResend, seconds = 30, label = 'Resend code' }: { onResend: () => void; seconds?: number; label?: string }) {
  const { left, restart, done } = useCountdown(seconds);
  return (
    <p className="text-sm text-fg-muted">
      Didn't get it?{' '}
      {done ? (
        <button
          type="button"
          className="font-medium text-link hover:underline"
          onClick={() => {
            onResend();
            restart();
          }}
        >
          {label}
        </button>
      ) : (
        <span aria-live="polite">
          {label} in <span className="font-medium text-fg tabular-nums">0:{String(left).padStart(2, '0')}</span>
        </span>
      )}
    </p>
  );
}

/** Full status screen for lock, expired, disabled and error states. */
export function StatusScreen({
  icon,
  tone,
  title,
  description,
  children,
  actions,
}: {
  icon: string;
  tone: StatusTone;
  title: string;
  description: ReactNode;
  children?: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="text-center">
      <span className={cn('mx-auto mb-6 grid size-16 place-items-center rounded-full ring-8', softStatic[tone], tone === 'danger' ? 'ring-danger/10' : tone === 'warning' ? 'ring-warning/10' : 'ring-primary/10')}>
        <Icon name={icon} size={30} />
      </span>
      <h1 className="text-2xl font-bold tracking-tight text-fg">{title}</h1>
      <div className="mt-3 text-sm text-fg-muted">{description}</div>
      {children && <div className="mt-6 text-start">{children}</div>}
      <div className="mt-8 grid gap-2">{actions}</div>
    </div>
  );
}
