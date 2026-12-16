import { Button } from '@/components/buttons/Button';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { PasswordInput } from '@/components/forms/Input';
import { PasswordStrength } from '@/components/forms/PasswordStrength';
import { passwordStrength, rules, useForm, type Schema } from '@/components/forms/validation';
import { AccountShell, ME, Section } from './AccountShell';

type Values = { current: string; password: string; confirm: string; signOut: boolean };
const schema: Schema<Values> = {
  current: [rules.required('Enter your current password.')],
  password: [
    rules.required('Choose a new password.'),
    rules.minLength(8),
    rules.custom<string>((v) => passwordStrength(v).score >= 3, 'Make it stronger: mix upper and lower case, numbers and symbols.'),
    rules.custom<string>((v, all) => v !== all.current, 'Use a password different from your current one.'),
  ],
  confirm: [rules.required('Type the new password again.'), rules.matches('password', 'The passwords do not match.')],
};

export default function ChangePasswordPage() {
  const toast = useToast();
  const form = useForm<Values>({ current: '', password: '', confirm: '', signOut: true }, schema);
  const submit = form.handleSubmit(async (v) => {
    await new Promise((r) => setTimeout(r, 900));
    toast.success('Password changed', v.signOut ? 'Other devices were signed out.' : undefined);
    form.reset();
  });

  return (
    <AccountShell title="Change password" description="Last changed 4 months ago, on 12 August 2026.">
      <Section title="New password" description="After you change it, you stay signed in on this device. We email you a confirmation.">
        <form noValidate onSubmit={submit} className="grid max-w-md gap-4">
          <input type="email" autoComplete="username" value={ME.email} readOnly hidden />
          <Field label="Current password" required error={form.error('current')}>
            <PasswordInput {...form.bind('current')} autoComplete="current-password" />
          </Field>
          <Field label="New password" required error={form.error('password')}>
            <PasswordInput {...form.bind('password')} autoComplete="new-password" />
          </Field>
          <PasswordStrength password={form.values.password} />
          <Field label="Confirm new password" required error={form.error('confirm')}>
            <PasswordInput {...form.bind('confirm')} autoComplete="new-password" />
          </Field>
          <Checkbox checked={form.values.signOut} onChange={(e) => form.setValue('signOut', e.target.checked)} label="Sign out of all other devices" description="Recommended if you think someone else knows your password." />
          <div className="flex gap-2">
            <Button type="submit" loading={form.submitting} loadingText="Updating">
              Update password
            </Button>
            <Button variant="ghost" tone="secondary" onClick={() => form.reset()}>
              Clear
            </Button>
          </div>
        </form>
      </Section>
      <Alert tone="info" title="Tips for a strong password">
        Use a passphrase of 4 or more unrelated words, such as “mango river lamp 47”. Never reuse your email or bank password, and use a password manager to remember it.
      </Alert>
    </AccountShell>
  );
}
