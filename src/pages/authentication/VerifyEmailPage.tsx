import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { HOME_PATH } from '@/configuration/routes';
import { AuthFooter, AuthHeading, DEMO_USER, DemoHint, fakeRequest, ResendLink, TextLink } from './kit';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const email = params.get('email') || DEMO_USER.email;
  const [verified, setVerified] = useState(params.get('status') === 'verified');
  const [checking, setChecking] = useState(false);

  if (verified)
    return (
      <>
        <AuthHeading icon="verified-user" tone="success" title="Email verified" description={<><b className="text-fg">{email}</b> is confirmed. Your workspace is ready.</>} />
        <Button block size="lg" iconEnd="arrow-right" onClick={() => navigate(HOME_PATH)}>
          Go to dashboard
        </Button>
      </>
    );

  return (
    <>
      <AuthHeading icon="mail" title="Verify your email" description={<>We sent a link to <b className="text-fg">{email}</b>. Open it on this device to finish setting up your account.</>} />
      <div className="grid gap-3">
        <Button
          block
          size="lg"
          loading={checking}
          loadingText="Checking"
          onClick={async () => {
            setChecking(true);
            await fakeRequest(700);
            setChecking(false);
            setVerified(true);
          }}
        >
          I've verified my email
        </Button>
        <Button block variant="outline" tone="secondary" onClick={() => navigate('/auth/register')}>
          Change email address
        </Button>
      </div>
      <div className="mt-6 text-center">
        <ResendLink label="Resend email" onResend={() => toast.success('Verification email sent', email)} />
      </div>
      <DemoHint>Links in the email look like /auth/verify-email?status=verified. The button above shows that state.</DemoHint>
      <AuthFooter>
        Wrong account? <TextLink to="/auth/login">Sign in with another email</TextLink>
      </AuthFooter>
    </>
  );
}
