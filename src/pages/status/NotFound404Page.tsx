import { Link } from 'react-router-dom';
import { ErrorPage } from './ErrorPage';

const POPULAR = [
  ['Dashboard', '/dashboards/default'],
  ['Orders', '/ecommerce/orders/list'],
  ['Projects', '/projects/list'],
  ['Help and FAQ', '/pages/faq'],
];

export default function NotFound404Page() {
  return (
    <ErrorPage
      code="404"
      title="Page not found"
      message="The page you are looking for does not exist, or it has moved. Check the address or search for it."
      search
      extra={
        <nav aria-label="Popular pages" className="mt-8 border-t border-border pt-6">
          <p className="text-xs font-semibold uppercase text-fg-muted">Popular pages</p>
          <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            {POPULAR.map(([l, to]) => (
              <li key={to}>
                <Link to={to!} className="text-link hover:underline">{l}</Link>
              </li>
            ))}
          </ul>
        </nav>
      }
    />
  );
}
