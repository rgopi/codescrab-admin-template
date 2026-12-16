import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { PasswordInput } from '@/components/forms/Input';
import { PasswordStrength } from '@/components/forms/PasswordStrength';
import { passwordStrength, rules, useForm, type Schema } from '@/components/forms/validation';
import { AuthFooter, AuthHeading, DEMO_USER, fakeRequest, TextLink } from './kit';

type Values = { password: string; confirm: string; signOut: boolean };
const schema: Schema<Values> = {
  password: [rules.required('Choose a new password.'), rules.minLength(8), rules.custom<string>((v) => passwordStrength(v).score >= 3, 'Make it stronger: mix upper and lower case, numbers and symbols.')],
  confirm: [rules.required('Type the new password again.'), rules.matches('password', 'The passwords do not match.')],
};

export default function ResetPasswordPage() {
  const navigate = useNavigate();
  const [done, setDone] = useState(false);
  const form = useForm<Values>({ password: '', confirm: '', signOut: true }, schema);

  const submit = form.handleSubmit(async () => {
    await fakeRequest();
    setDone(true);
  });

  if (done)
    return (
      <>
        <AuthHeading icon="check-circle" tone="success" title="Password updated" description={form.values.signOut ? 'Your password is changed and every other device is signed out.' : 'Your password is changed.'} />
        <Button block size="lg" onClick={() => navigate('/auth/login')}>
          Sign in
        </Button>
      </>
    );

  return (
    <>
      <AuthHeading icon="lock" title="Set a new password" description={<>For <b className="text-fg">{DEMO_USER.email}</b>. Use a password you don't use anywhere else.</>} />
      <form noValidate onSubmit={submit} className="grid gap-4">
        <input type="email" autoComplete="username" value={DEMO_USER.email} readOnly hidden />
        <Field label="New password" required error={form.error('password')}>
          <PasswordInput {...form.bind('password')} autoComplete="new-password" autoFocus />
        </Field>
        <PasswordStrength password={form.values.password} />
        <Field label="Confirm new password" required error={form.error('confirm')}>
          <PasswordInput {...form.bind('confirm')} autoComplete="new-password" />
        </Field>
        <Checkbox checked={form.values.signOut} onChange={(e) => form.setValue('signOut', e.target.checked)} label="Sign out of all other devices" />
        <Button type="submit" block size="lg" loading={form.submitting} loadingText="Saving">
          Reset password
        </Button>
      </form>
      <AuthFooter>
        <TextLink to="/auth/login">Back to sign in</TextLink>
      </AuthFooter>
    </>
  );
}
