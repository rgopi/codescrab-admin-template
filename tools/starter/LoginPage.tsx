import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Checkbox } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, PasswordInput } from '@/components/forms/Input';
import { rules, useForm, type Schema } from '@/components/forms/validation';
import { HOME_PATH } from '@/configuration/pages';
import { useI18n } from '@/i18n';

type Values = { email: string; password: string; remember: boolean };
const schema: Schema<Values> = {
  email: [rules.required('Enter your email address.'), rules.email()],
  password: [rules.required('Enter your password.')],
};

export default function LoginPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { t } = useI18n();
  const form = useForm<Values>({ email: '', password: '', remember: true }, schema);
  // Only addresses inside the app: "//other-site.com" would leave it.
  const next = params.get('next');
  const submit = form.handleSubmit(() => {
    // Call your sign-in API here, then set the role it returns with setRole().
    navigate(next && /^\/(?!\/)/.test(next) ? next : HOME_PATH);
  });
  return (
    <form noValidate onSubmit={submit} className="grid gap-4">
      <h1 className="mb-3 text-2xl font-bold tracking-tight text-fg">{t('Login')}</h1>
      <Field label={t('Email address')} required error={form.error('email')}>
        <Input {...form.bind('email')} type="email" icon="mail" autoComplete="username" autoFocus />
      </Field>
      <Field label={t('Password')} required error={form.error('password')}>
        <PasswordInput {...form.bind('password')} icon="lock" autoComplete="current-password" />
      </Field>
      <Checkbox label="Keep me signed in" checked={form.values.remember} onChange={(e) => form.setValue('remember', e.target.checked)} />
      <Button type="submit" block size="lg" loading={form.submitting}>
        {t('Login')}
      </Button>
    </form>
  );
}
