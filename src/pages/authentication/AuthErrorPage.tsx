import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { CopyButton } from '@/components/data/CodeBlock';
import { Icon } from '@/icons/Icon';
import { fakeRequest, StatusScreen } from './kit';

const ERRORS: Record<string, { title: string; text: string }> = {
  oauth_denied: { title: 'Sign-in was cancelled', text: 'You or your identity provider declined the request, so we could not sign you in.' },
  state_mismatch: { title: 'The sign-in link is no longer valid', text: 'The request expired or was opened in a different browser. Start the sign-in again from this browser.' },
  sso_required: { title: 'Your company requires single sign-on', text: 'Sign in through your company identity provider instead of with a password.' },
  server_error: { title: "We couldn't sign you in", text: 'Something went wrong on our side while checking your sign-in. It is not your fault, and trying again usually works.' },
};

export default function AuthErrorPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const code = params.get('code') && ERRORS[params.get('code')!] ? params.get('code')! : 'server_error';
  const e = ERRORS[code]!;
  const [retrying, setRetrying] = useState(false);
  const [open, setOpen] = useState(false);
  const details = `error=${code}\nrequest_id=req_7f3a91c2d84e\ntime=${new Date().toISOString()}\nclient=codescrab-admin-web`;

  return (
    <StatusScreen
      icon="alert-triangle"
      tone="danger"
      title={e.title}
      description={e.text}
      actions={
        <>
          <Button
            block
            size="lg"
            icon="refresh"
            loading={retrying}
            loadingText="Trying again"
            onClick={async () => {
              setRetrying(true);
              await fakeRequest(900);
              setRetrying(false);
              navigate('/auth/login');
            }}
          >
            Try again
          </Button>
          <Button block variant="outline" tone="secondary" icon="arrow-left" onClick={() => navigate('/auth/login')}>
            Back to sign in
          </Button>
        </>
      }
    >
      <div className="rounded-card border border-border">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-2 p-3 text-sm font-medium text-fg">
          Technical details for support
          <Icon name="chevron-down" size={16} className={open ? 'rotate-180 transition' : 'transition'} />
        </button>
        {open && (
          <div className="relative border-t border-border p-3">
            <pre className="overflow-x-auto pe-10 font-mono text-xs leading-relaxed text-fg-muted">{details}</pre>
            <CopyButton text={details} className="absolute end-2 top-2" />
          </div>
        )}
      </div>
      <p className="mt-4 text-xs text-fg-muted">
        Other examples:{' '}
        {Object.keys(ERRORS)
          .filter((k) => k !== code)
          .map((k, i) => (
            <span key={k}>
              {i > 0 && ', '}
              <a href={`?code=${k}`} className="text-link hover:underline">
                {k}
              </a>
            </span>
          ))}
      </p>
    </StatusScreen>
  );
}
