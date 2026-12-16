/**
 * Centralized route configuration, generated from the page registry.
 * Pages are grouped under their layout shell and lazy-loaded.
 */
import { createBrowserRouter, Navigate, type RouteObject } from 'react-router-dom';
import AppLayout from '@/layouts/AppLayout';
import AuthLayout from '@/layouts/AuthLayout';
import NotFoundPage from '@/pages/system/NotFoundPage';
import RouteError from '@/pages/system/RouteError';
import { PAGES, type PageLayout } from './pages';

export const HOME_PATH = '/dashboards/default';

const routesFor = (layout: PageLayout): RouteObject[] =>
  PAGES.filter((p) => (p.layout ?? 'app') === layout).map((p) => ({
    path: p.path,
    lazy: async () => ({ Component: (await p.load()).default }),
  }));

export const router = createBrowserRouter([
  {
    errorElement: <RouteError />,
    children: [
      { path: '/', element: <Navigate to={HOME_PATH} replace /> },
      { element: <AppLayout />, children: routesFor('app') },
      { element: <AuthLayout />, children: routesFor('auth') },
      ...routesFor('blank'),
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
