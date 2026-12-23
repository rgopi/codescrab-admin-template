import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, PasswordInput } from '@/components/forms/Input';
import { PasswordStrength } from '@/components/forms/PasswordStrength';
import { passwordStrength, rules, useForm, type Schema } from '@/components/forms/validation';
import { useToast } from '@/components/feedback/Toast';
import { AuthFooter, AuthHeading, fakeRequest, OrDivider, SocialButtons, TextLink } from './kit';

type Values = { name: string; email: string; company: string; phone: string; password: string; confirm: string; terms: boolean; updates: boolean };
const schema: Schema<Values> = {
  name: [rules.required('Enter your full name.'), rules.minLength(2, 'Enter your full name.')],
  email: [rules.required('Enter your work email.'), rules.email()],
  phone: [rules.phoneIN()],
  password: [rules.required('Choose a password.'), rules.minLength(8), rules.custom<string>((v) => passwordStrength(v).score >= 3, 'Make it stronger: mix upper and lower case, numbers and symbols.')],
  confirm: [rules.required('Type the password again.'), rules.matches('password', 'The passwords do not match.')],
  terms: [rules.required('Accept the terms to create an account.')],
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const form = useForm<Values>({ name: '', email: '', company: '', phone: '', password: '', confirm: '', terms: false, updates: false }, schema);

  const submit = form.handleSubmit(async (v) => {
    await fakeRequest(1100);
    toast.success('Account created', `We sent a verification link to ${v.email}.`);
    navigate(`/auth/verify-email?email=${encodeURIComponent(v.email)}`);
  });

  return (
    <>
      <AuthHeading title="Create your account" description="Start your 14-day free trial. No card needed." />
      <SocialButtons action="Sign up" onSelect={(p) => toast.info(`${p} sign-up`, 'Connect your identity provider in the auth service to enable this.')} />
      <OrDivider>or sign up with email</OrDivider>

      <form noValidate onSubmit={submit} className="grid gap-4">
        <Field label="Full name" required error={form.error('name')}>
          <Input {...form.bind('name')} autoComplete="name" icon="user" autoFocus />
        </Field>
        <Field label="Work email" required error={form.error('email')}>
          <Input {...form.bind('email')} type="email" autoComplete="email" icon="mail" placeholder="gopi@yourdomain.com" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Company" optional>
            <Input {...form.bind('company')} autoComplete="organization" />
          </Field>
          <Field label="Mobile" optional error={form.error('phone')}>
            <Input {...form.bind('phone')} type="tel" autoComplete="tel" placeholder="9876XXXXXX" />
          </Field>
        </div>
        <Field label="Password" required error={form.error('password')}>
          <PasswordInput {...form.bind('password')} autoComplete="new-password" />
        </Field>
        <PasswordStrength password={form.values.password} />
        <Field label="Confirm password" required error={form.error('confirm')}>
          <PasswordInput {...form.bind('confirm')} autoComplete="new-password" />
        </Field>
        <div className="grid gap-2">
          <Checkbox
            name="terms"
            checked={form.values.terms}
            onChange={(e) => form.setValue('terms', e.target.checked)}
            invalid={!!form.error('terms')}
            label={
              <>
                I agree to the <TextLink to="/pages/blank">terms of service</TextLink> and <TextLink to="/pages/blank">privacy policy</TextLink>
              </>
            }
          />
          {form.error('terms') && <p className="text-sm text-danger-soft-fg">{form.error('terms')}</p>}
          <Checkbox checked={form.values.updates} onChange={(e) => form.setValue('updates', e.target.checked)} label="Send me product updates, at most once a month" />
        </div>
        <Button type="submit" block size="lg" loading={form.submitting} loadingText="Creating account">
          Create account
        </Button>
      </form>
      <AuthFooter>
        Already have an account? <TextLink to="/auth/login">Sign in</TextLink>
      </AuthFooter>
    </>
  );
}
