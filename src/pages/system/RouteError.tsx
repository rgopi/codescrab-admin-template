import { isRouteErrorResponse, Link, useRouteError } from 'react-router-dom';

/** Shown when a route throws or fails to load (for example a lost network chunk). */
export default function RouteError() {
  const error = useRouteError();
  // A page that was never opened before is not saved on this device.
  const offline = typeof navigator !== 'undefined' && !navigator.onLine;
  const message = offline
    ? 'Connect to the internet and reload. Pages you opened before also work without a connection.'
    : isRouteErrorResponse(error)
    ? `${error.status} ${error.statusText}`
    : error instanceof Error
      ? error.message
      : 'Unknown error';
  return (
    <main className="grid min-h-screen place-items-center bg-page px-6">
      <div className="max-w-md text-center">
        <p className="text-sm font-semibold text-danger">{offline ? 'You are offline' : 'Something went wrong'}</p>
        <h1 className="mt-2 text-2xl font-bold text-fg">{offline ? 'This page is not saved on your device' : 'This page could not be displayed'}</h1>
        <p className="mt-3 rounded-control bg-surface-muted px-3 py-2 text-sm break-words text-fg-muted" style={offline ? undefined : { fontFamily: 'monospace' }}>{message}</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="rounded-control bg-primary px-4 py-2 text-sm font-medium text-on-primary hover:bg-primary-hover"
          >
            Reload
          </button>
          <Link to="/" className="rounded-control border border-border px-4 py-2 text-sm font-medium text-fg hover:bg-surface-muted">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
