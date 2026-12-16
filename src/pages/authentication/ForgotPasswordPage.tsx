import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { rules, useForm, type Schema } from '@/components/forms/validation';
import { useToast } from '@/components/feedback/Toast';
import { AuthFooter, AuthHeading, fakeRequest, ResendLink, TextLink } from './kit';

type Values = { email: string };
const schema: Schema<Values> = { email: [rules.required('Enter the email you signed up with.'), rules.email()] };

export default function ForgotPasswordPage() {
  const toast = useToast();
  const [sentTo, setSentTo] = useState('');
  const form = useForm<Values>({ email: '' }, schema);

  const submit = form.handleSubmit(async (v) => {
    await fakeRequest();
    setSentTo(v.email);
  });

  if (sentTo)
    return (
      <>
        <AuthHeading icon="mail-check" tone="success" title="Check your email" description={<>If an account exists for <b className="text-fg">{sentTo}</b>, you will get a link to reset your password. The link works for 30 minutes.</>} />
        <div className="grid gap-3">
          <Button block size="lg" icon="mail-open" onClick={() => toast.info('Open your mail app', 'This demo does not send email.')}>
            Open email app
          </Button>
          <Button block variant="outline" tone="secondary" onClick={() => setSentTo('')}>
            Use a different email
          </Button>
        </div>
        <div className="mt-6 text-center">
          <ResendLink label="Resend link" onResend={() => toast.success('Link sent again', sentTo)} />
        </div>
        <AuthFooter>
          <TextLink to="/auth/reset-password">Already have the link? Set a new password</TextLink>
        </AuthFooter>
      </>
    );

  return (
    <>
      <AuthHeading icon="key-round" title="Forgot your password?" description="Enter your email and we will send you a link to reset it." />
      <form noValidate onSubmit={submit} className="grid gap-4">
        <Field label="Email" required error={form.error('email')}>
          <Input {...form.bind('email')} type="email" icon="mail" autoComplete="email" autoFocus />
        </Field>
        <Button type="submit" block size="lg" loading={form.submitting} loadingText="Sending link">
          Send reset link
        </Button>
      </form>
      <AuthFooter>
        <TextLink to="/auth/login">Back to sign in</TextLink>
      </AuthFooter>
    </>
  );
}
