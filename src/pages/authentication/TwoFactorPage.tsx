import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { OtpInput } from '@/components/forms/OtpInput';
import { useToast } from '@/components/feedback/Toast';
import { HOME_PATH } from '@/configuration/routes';
import { AuthFooter, AuthHeading, DemoHint, fakeRequest, maskPhone, DEMO_USER, TextLink } from './kit';

type Method = 'app' | 'sms' | 'recovery';

const COPY: Record<Method, { icon: string; title: string; description: string }> = {
  app: { icon: 'shield-lock', title: 'Two-factor authentication', description: 'Open your authenticator app and enter the 6-digit code for CodeScrab.' },
  sms: { icon: 'smartphone', title: 'Check your phone', description: `We sent a 6-digit code to ${maskPhone(DEMO_USER.phone)}.` },
  recovery: { icon: 'key', title: 'Use a recovery code', description: 'Enter one of the 10-character recovery codes you saved when you turned on two-factor. Each code works once.' },
};

export default function TwoFactorPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [method, setMethod] = useState<Method>('app');
  const [code, setCode] = useState('');
  const [recovery, setRecovery] = useState('');
  const [trust, setTrust] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const verify = async (value: string) => {
    const clean = value.replace(/[\s-]/g, '');
    const need = method === 'recovery' ? 10 : 6;
    if (clean.length < need) return setError(method === 'recovery' ? 'Recovery codes have 10 characters.' : 'Enter all 6 digits.');
    setError('');
    setBusy(true);
    await fakeRequest(800);
    setBusy(false);
    if (/^0+$/.test(clean)) {
      setCode('');
      return setError('That code did not work. Codes change every 30 seconds, so try the newest one.');
    }
    toast.success('Signed in', trust ? 'We will not ask for a code on this device for 30 days.' : undefined);
    navigate(params.get('next') || HOME_PATH);
  };

  const switchTo = (m: Method) => {
    setMethod(m);
    setCode('');
    setError('');
    if (m === 'sms') toast.success('Code sent', maskPhone(DEMO_USER.phone));
  };

  const c = COPY[method];
  return (
    <>
      <AuthHeading icon={c.icon} title={c.title} description={c.description} />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void verify(method === 'recovery' ? recovery : code);
        }}
        className="grid gap-4"
      >
        {method === 'recovery' ? (
          <Field label="Recovery code" error={error}>
            <Input value={recovery} onChange={(e) => setRecovery(e.target.value.toUpperCase())} placeholder="XXXXX-XXXXX" autoComplete="off" spellCheck={false} className="font-mono tracking-widest" autoFocus invalid={!!error} />
          </Field>
        ) : (
          <>
            <OtpInput key={method} value={code} onChange={setCode} onComplete={(v) => void verify(v)} invalid={!!error} disabled={busy} autoFocus groupAfter={3} label="Authentication code" />
            {error && (
              <p role="alert" className="text-sm text-danger-soft-fg">
                {error}
              </p>
            )}
          </>
        )}
        <Checkbox checked={trust} onChange={(e) => setTrust(e.target.checked)} label="Trust this device for 30 days" description="Only on a device that you alone use." />
        <Button type="submit" block size="lg" loading={busy} loadingText="Verifying">
          Verify
        </Button>
      </form>

      <div className="mt-6 rounded-card border border-border p-4">
        <p className="text-sm font-medium text-fg">Having trouble?</p>
        <ul className="mt-2 grid gap-1.5 text-sm">
          {method !== 'app' && (
            <li>
              <button type="button" className="text-link hover:underline" onClick={() => switchTo('app')}>
                Use your authenticator app
              </button>
            </li>
          )}
          {method !== 'sms' && (
            <li>
              <button type="button" className="text-link hover:underline" onClick={() => switchTo('sms')}>
                Text a code to {maskPhone(DEMO_USER.phone)}
              </button>
            </li>
          )}
          {method !== 'recovery' && (
            <li>
              <button type="button" className="text-link hover:underline" onClick={() => switchTo('recovery')}>
                Use a recovery code
              </button>
            </li>
          )}
        </ul>
      </div>
      <DemoHint>Any code works except all zeros, which shows the error state.</DemoHint>
      <AuthFooter>
        <TextLink to="/auth/login">Sign in as someone else</TextLink>
      </AuthFooter>
    </>
  );
}
