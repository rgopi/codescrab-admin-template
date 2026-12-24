/**
 * Centralized route configuration, generated from the page registry.
 * Pages are grouped under their layout shell and lazy-loaded.
 */
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import { Spinner } from '@/components/feedback/Spinner';
import { PageAccess } from '@/components/access/Can';
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import NotFoundPage from '@/pages/system/NotFoundPage';
import RouteError from '@/pages/system/RouteError';
import { HOME_PATH, PAGES, type PageLayout } from './pages';

export { HOME_PATH };

const routesFor = (layout: PageLayout): RouteObject[] =>
  PAGES.filter((p) => (p.layout ?? 'app') === layout).map((p) => ({
    path: p.path,
    lazy: async () => {
      const Page = (await p.load()).default;
      // Every page checks the role, so typing the address does not get around the menu.
      return {
        Component: () => (
          <PageAccess>
            <Page />
          </PageAccess>
        ),
      };
    },
  }));

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    // Shown while the first page loads.
    hydrateFallbackElement: (
      <div className="grid min-h-screen place-items-center text-primary">
        <Spinner size="lg" />
      </div>
    ),
    children: [
      { path: '/', element: <Navigate to={HOME_PATH} replace /> },
      { element: <AppLayout />, children: routesFor('app') },
      { element: <AuthLayout />, children: routesFor('auth') },
      ...routesFor('blank'),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
