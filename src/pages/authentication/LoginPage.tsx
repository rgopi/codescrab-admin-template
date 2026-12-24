import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, PasswordInput } from '@/components/forms/Input';
import { rules, useForm, type Schema } from '@/components/forms/validation';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { useI18n } from '@/i18n';
import { HOME_PATH } from '@/configuration/routes';
import { AuthFooter, AuthHeading, DemoHint, fakeRequest, OrDivider, SocialButtons, TextLink } from './kit';

type Values = { email: string; password: string; remember: boolean };
const schema: Schema<Values> = {
  email: [rules.required('Enter your email address.'), rules.email()],
  password: [rules.required('Enter your password.'), rules.minLength(8, 'Passwords have at least 8 characters.')],
};

export default function LoginPage() {
  const { t } = useI18n();
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const form = useForm<Values>({ email: '', password: '', remember: true }, schema);
  const next = params.get('next') || HOME_PATH;

  const submit = form.handleSubmit(async (v) => {
    setError('');
    await fakeRequest();
    const email = v.email.toLowerCase();
    if (email.startsWith('wrong@')) {
      const n = attempts + 1;
      setAttempts(n);
      setError(n >= 3 ? 'Too many attempts. Wait a minute or reset your password.' : `The email or password is incorrect. ${3 - n} ${3 - n === 1 ? 'attempt' : 'attempts'} left.`);
      return;
    }
    if (email.startsWith('disabled@')) return navigate('/auth/account-disabled');
    if (email.startsWith('2fa@')) return navigate(`/auth/two-factor?next=${encodeURIComponent(next)}`);
    toast.success('Signed in', `Welcome back${v.remember ? '. We will keep you signed in on this device.' : '.'}`);
    navigate(next);
  });

  return (
    <>
      <AuthHeading title={t('Sign in')} description={t('Welcome back. Sign in to your CodeScrab workspace.')} />
      {params.get('reason') === 'expired' && (
        <Alert tone="warning" className="mb-5">
          Your session expired. Sign in again to continue where you left off.
        </Alert>
      )}
      {error && (
        <Alert tone="danger" className="mb-5">
          {error}
        </Alert>
      )}

      <SocialButtons action="Sign in" onSelect={(p) => toast.info(`${p} sign-in`, 'Connect your identity provider in the auth service to enable this.')} />
      <OrDivider>{t('or sign in with email')}</OrDivider>

      <form noValidate onSubmit={submit} className="grid gap-4">
        <Field label={t('Email')} required error={form.error('email')}>
          <Input {...form.bind('email')} type="email" icon="mail" autoComplete="username" placeholder="gopi@yourdomain.com" autoFocus />
        </Field>
        <Field label={t('Password')} required error={form.error('password')}>
          <PasswordInput {...form.bind('password')} icon="lock" autoComplete="current-password" disabled={attempts >= 3} />
        </Field>
        <div className="flex items-center justify-between gap-3">
          <Checkbox label={t('Keep me signed in')} checked={form.values.remember} onChange={(e) => form.setValue('remember', e.target.checked)} />
          <TextLink to="/auth/forgot-password" className="text-sm">{t('Forgot password?')}</TextLink>
        </div>
        <Button type="submit" block size="lg" loading={form.submitting} loadingText="Signing in" disabled={attempts >= 3}>
          {t('Sign in')}
        </Button>
        <Button variant="ghost" tone="secondary" block icon="otp" onClick={() => navigate('/auth/otp')}>
          {t('Sign in with a one-time code')}
        </Button>
      </form>

      <DemoHint>
        Any email and a password of 8 or more characters signs you in. Start the email with <b>wrong@</b> to see the error and lockout, <b>2fa@</b> for two-factor, or <b>disabled@</b> for a disabled account.
      </DemoHint>
      <AuthFooter>
        New to CodeScrab? <TextLink to="/auth/register">Create an account</TextLink>
      </AuthFooter>
    </>
  );
}
