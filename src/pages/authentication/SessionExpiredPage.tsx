import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { HOME_PATH } from '@/configuration/routes';
import { StatusScreen } from './kit';

export default function SessionExpiredPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get('next') || HOME_PATH;
  const login = `/auth/login?reason=expired&next=${encodeURIComponent(next)}`;
  const [left, setLeft] = useState(20);

  useEffect(() => {
    if (left <= 0) {
      navigate(login);
      return;
    }
    const t = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [left, login, navigate]);

  return (
    <StatusScreen
      icon="clock-alarm"
      tone="warning"
      title="Your session expired"
      description={
        <>
          For your security, we signed you out after 30 minutes without activity. Any unsaved changes on the last page may be lost.
          <p className="mt-3" aria-live="polite">
            Going to the sign-in page in <b className="text-fg tabular-nums">{left}</b> seconds.
          </p>
        </>
      }
      actions={
        <>
          <Button block size="lg" icon="log-in" onClick={() => navigate(login)}>
            Sign in again
          </Button>
          <Button block variant="ghost" tone="secondary" onClick={() => setLeft(Number.POSITIVE_INFINITY)} disabled={!Number.isFinite(left)}>
            {Number.isFinite(left) ? 'Stay on this page' : 'Redirect cancelled'}
          </Button>
        </>
      }
    />
  );
}
