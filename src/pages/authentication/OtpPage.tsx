import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { OtpVerification, type OtpResult } from '@/components/forms/OtpVerification';
import { rules } from '@/components/forms/validation';
import { useToast } from '@/components/feedback/Toast';
import { HOME_PATH } from '@/configuration/routes';
import { AuthFooter, AuthHeading, DemoHint, fakeRequest, maskPhone, TextLink } from './kit';

/** Mobile number, then a 6-digit SMS code. */
export default function OtpPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [phone, setPhone] = useState('');
  const [phoneError, setPhoneError] = useState('');
  const [step, setStep] = useState<'phone' | 'code'>('phone');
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

  // Demo only. Ask your API here: a real code must never be known to the browser.
  const verify = async (code: string): Promise<OtpResult> => {
    await fakeRequest(800);
    return code === '000000' ? 'invalid' : code === '111111' ? 'expired' : 'ok';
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
      <AuthHeading icon="otp" title="Enter the code" />
      <OtpVerification
        destination={maskPhone(phone)}
        label="SMS code"
        submitLabel="Verify and sign in"
        onVerify={verify}
        onResend={async () => {
          await fakeRequest(600);
          toast.success('New code sent', maskPhone(phone));
        }}
        onDone={() => navigate(HOME_PATH)}
      />
      <button type="button" className="mt-4 w-full text-center text-sm font-medium text-link hover:underline" onClick={() => setStep('phone')}>
        Change number
      </button>
      <DemoHint>No message is sent. Any 6 digits work, 000000 is wrong and 111111 has expired. Pasting a whole code fills every box.</DemoHint>
    </>
  );
}
