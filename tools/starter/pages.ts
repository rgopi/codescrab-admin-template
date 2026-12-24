/**
 * Page registry: every page, registered once. Routes, menus, breadcrumbs and
 * the command palette read this list. Pages are lazy-loaded per route.
 */
import type { ComponentType } from 'react';

export type PageLayout = 'app' | 'auth' | 'blank';

export interface PageEntry {
  path: string;
  title: string;
  category: string;
  description: string;
  /** Which shell wraps the page. Default "app". */
  layout?: PageLayout;
  icon?: string;
  /** Extra words for search. */
  keywords?: string[];
  /** Detail routes (with params) stay out of menus, search and lists. */
  hidden?: boolean;
  load: () => Promise<{ default: ComponentType }>;
}

/** Shown for "/" and after sign-in. */
export const HOME_PATH = '/home';

export const PAGES: PageEntry[] = [
  {
    path: '/home',
    title: 'Home',
    category: 'Main',
    description: 'Your first page.',
    icon: 'home',
    load: () => import('@/pages/HomePage'),
  },
  {
    path: '/auth/login',
    title: 'Login',
    category: 'Authentication',
    description: 'Email and password sign-in.',
    layout: 'auth',
    icon: 'log-in',
    load: () => import('@/pages/authentication/LoginPage'),
  },
];

const byPath = new Map(PAGES.map((p) => [p.path, p]));

/** Pages that appear in lists, menus and search. */
export const LISTED_PAGES = PAGES.filter((p) => !p.hidden);

/** Routes with a parameter, such as /orders/:id, as patterns. */
const patterns = PAGES.filter((p) => p.path.includes(':')).map((p) => new RegExp(`^${p.path.replace(/:[^/]+/g, '[^/]+')}$`));

export const isRegistered = (path: string): boolean => byPath.has(path) || patterns.some((re) => re.test(path));
export const getPage = (path: string): PageEntry | undefined => byPath.get(path);
