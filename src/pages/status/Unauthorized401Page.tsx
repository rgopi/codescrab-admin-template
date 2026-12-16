import { ErrorPage } from './ErrorPage';

export default function Unauthorized401Page() {
  return (
    <ErrorPage
      code="401"
      tone="info"
      title="Please sign in to continue"
      message="You need to be signed in to see this page. Your session may have ended after a period of inactivity."
      primary={{ label: 'Sign in', to: '/auth/login', icon: 'log-in' }}
    />
  );
}
