import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { passwordStrength } from './validation';

const CHECKS = [
  ['length', 'At least 8 characters'],
  ['upper', 'An uppercase letter'],
  ['lower', 'A lowercase letter'],
  ['number', 'A number'],
  ['symbol', 'A symbol, such as ! or #'],
] as const;

/** Strength bar for a new password, with an optional checklist of rules. */
export function PasswordStrength({ password, showChecks = true, className }: { password: string; showChecks?: boolean; className?: string }) {
  const s = passwordStrength(password);
  const color = s.score <= 1 ? 'bg-danger' : s.score === 2 ? 'bg-warning' : s.score === 3 ? 'bg-info' : 'bg-success';
  return (
    <div className={className}>
      <div className="flex gap-1" aria-hidden="true">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={cn('h-1.5 flex-1 rounded-full transition-colors', s.score >= i ? color : 'bg-surface-muted')} />
        ))}
      </div>
      <p className="mt-1.5 text-xs text-fg-muted" aria-live="polite">
        Password strength: <span className="font-medium text-fg">{password ? s.label : 'not set'}</span>
      </p>
      {showChecks && (
        <ul className="mt-2 grid gap-1 text-xs sm:grid-cols-2">
          {CHECKS.map(([k, text]) => {
            const ok = s.checks[k];
            return (
              <li key={k} className={cn('flex items-center gap-1.5', ok ? 'text-success-soft-fg' : 'text-fg-muted')}>
                <Icon name={ok ? 'check-circle' : 'circle'} size={14} />
                {text}
                <span className="sr-only">{ok ? '(done)' : '(not yet)'}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
