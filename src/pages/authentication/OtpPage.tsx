import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { OtpInput } from '@/components/forms/OtpInput';
import { rules } from '@/components/forms/validation';
import { useToast } from '@/components/feedback/Toast';
import { HOME_PATH } from '@/configuration/routes';
import { AuthFooter, AuthHeading, DemoHint, fakeRequest, maskPhone, ResendLink, TextLink } from './kit';

/** Mobile number, then a 6-digit SMS code. */
export default function OtpPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const sendCode = async (e: FormEvent) => {
    e.preventDefault();
    const msg = rules.required('Enter your mobile number.')(phone, {}) ?? rules.phoneIN()(phone, {});
    setPhoneError(msg ?? '');
    if (msg) return;
    setBusy(true);
    await fakeRequest(800);
    setBusy(false);
    setStep('code');
    toast.success('Code sent', `A 6-digit code is on its way to ${maskPhone(phone)}.`);
  };

  const verify = async (value = code) => {
    if (value.replace(/\s/g, '').length < 6) return setError('Enter all 6 digits.');
    setError('');
    setBusy(true);
    await fakeRequest(800);
    setBusy(false);
    if (value === '000000') {
      setCode('');
      return setError('That code is incorrect or has expired. Check the latest SMS.');
    }
    toast.success('Signed in');
    navigate(HOME_PATH);
  };

  if (step === 'phone')
    return (
      <>
        <AuthHeading icon="smartphone" title="Sign in with a code" description="We will text a one-time code to your registered mobile number." />
        <form noValidate onSubmit={sendCode} className="grid gap-4">
          <Field label="Mobile number" required error={phoneError} hint="Indian numbers only in this demo">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" autoComplete="tel" icon="phone" placeholder="9876XXXXXX" invalid={!!phoneError} autoFocus />
          </Field>
          <Button type="submit" block size="lg" loading={busy} loadingText="Sending code">
            Send code
          </Button>
        </form>
        <AuthFooter>
          <TextLink to="/auth/login">Sign in with a password instead</TextLink>
        </AuthFooter>
      </>
    );

  return (
    <>
      <AuthHeading icon="otp" title="Enter the code" description={<>We sent a 6-digit code to <b className="text-fg">{maskPhone(phone)}</b>. It expires in 10 minutes.</>} />
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          void verify();
        }}
        className="grid gap-4"
      >
        <OtpInput value={code} onChange={setCode} onComplete={(v) => void verify(v)} invalid={!!error} disabled={busy} autoFocus groupAfter={3} label="SMS code" />
        {error && (
          <p role="alert" className="text-sm text-danger-soft-fg">
            {error}
          </p>
        )}
        <Button type="submit" block size="lg" loading={busy} loadingText="Verifying">
          Verify and sign in
        </Button>
      </form>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <ResendLink onResend={() => toast.success('New code sent', maskPhone(phone))} />
        <button type="button" className="text-sm font-medium text-link hover:underline" onClick={() => setStep('phone')}>
          Change number
        </button>
      </div>
      <DemoHint>Any 6 digits sign you in; 000000 shows the error. Pasting a whole code fills every box.</DemoHint>
    </>
  );
}
