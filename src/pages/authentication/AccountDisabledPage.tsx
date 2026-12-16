import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { Icon } from '@/icons/Icon';
import { DEMO_USER, StatusScreen } from './kit';

const REASONS = [
  ['user-x', 'An administrator of your workspace suspended the account.'],
  ['rupee-calendar', 'The subscription was not renewed after the 15-day grace period.'],
  ['shield', 'We saw unusual sign-in activity and paused the account to protect it.'],
] as const;

export default function AccountDisabledPage() {
  const navigate = useNavigate();
  const toast = useToast();
  return (
    <StatusScreen
      icon="ban"
      tone="danger"
      title="Your account is disabled"
      description={<>You can't sign in as <b className="text-fg">{DEMO_USER.email}</b> right now. Your data is safe and is kept for 90 days.</>}
      actions={
        <>
          <Button block size="lg" icon="help" onClick={() => toast.success('Request sent', 'Support usually replies within 4 working hours.')}>
            Contact support
          </Button>
          <Button block variant="outline" tone="secondary" onClick={() => navigate('/auth/login')}>
            Sign in with another account
          </Button>
        </>
      }
    >
      <div className="rounded-card border border-border p-4">
        <p className="text-sm font-medium text-fg">This usually happens because</p>
        <ul className="mt-3 grid gap-3">
          {REASONS.map(([icon, text]) => (
            <li key={text} className="flex gap-3 text-sm text-fg-muted">
              <Icon name={icon} size={18} className="mt-0.5 shrink-0 text-fg-subtle" />
              {text}
            </li>
          ))}
        </ul>
        <p className="mt-4 border-t border-border pt-3 text-xs text-fg-muted">Reference: ACC-SUSP-20261216-4821</p>
      </div>
    </StatusScreen>
  );
}
