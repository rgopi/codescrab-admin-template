import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { Field } from '@/components/forms/Field';
import { PasswordInput } from '@/components/forms/Input';
import { HOME_PATH } from '@/configuration/routes';
import { DEMO_USER, DemoHint, fakeRequest, TextLink } from './kit';

export default function LockScreenPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  const unlock = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 8) return setError(password ? 'Passwords have at least 8 characters.' : 'Enter your password to unlock.');
    setError('');
    setBusy(true);
    await fakeRequest(700);
    setBusy(false);
    navigate(HOME_PATH);
  };

  return (
    <div className="text-center">
      <p className="text-5xl font-light tracking-tight text-fg tabular-nums">{now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</p>
      <p className="mt-1 text-sm text-fg-muted">{now.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>

      <div className="mt-10 flex flex-col items-center">
        <Avatar name={DEMO_USER.name} size="xl" status="away" />
        <h1 className="mt-4 text-xl font-semibold text-fg">{DEMO_USER.name}</h1>
        <p className="text-sm text-fg-muted">Locked after 15 minutes of inactivity</p>
      </div>

      <form noValidate onSubmit={unlock} className="mt-6 grid gap-3 text-start">
        <input type="email" autoComplete="username" value={DEMO_USER.email} readOnly hidden />
        <Field label="Password" error={error}>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} icon="lock" autoComplete="current-password" invalid={!!error} autoFocus />
        </Field>
        <Button type="submit" block size="lg" icon="lock-open" loading={busy} loadingText="Unlocking">
          Unlock
        </Button>
      </form>
      <p className="mt-6 text-sm text-fg-muted">
        Not you? <TextLink to="/auth/login">Sign in as someone else</TextLink>
      </p>
      <DemoHint>Any password of 8 or more characters unlocks the screen.</DemoHint>
    </div>
  );
}
