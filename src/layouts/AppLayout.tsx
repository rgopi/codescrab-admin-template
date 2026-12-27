import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { CommandPalette } from '@/components/navigation/CommandPalette';
import { Logo } from '@/components/navigation/Logo';
import { getPage } from '@/configuration/pages';
import { useLayout } from '@/hooks/useLayout';
import { useI18n } from '@/i18n';
import { Icon } from '@/icons/Icon';
import { useAppState } from '@/services/offline';
import { cn } from '@/utilities/cn';
import { Customizer } from './components/Customizer';
import { Footer } from './components/Footer';
import { HorizontalMenu } from './components/HorizontalMenu';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';

function PageLoading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Loading page">
      <div className="h-4 w-40 animate-pulse rounded bg-surface-muted" />
      <div className="h-8 w-72 animate-pulse rounded bg-surface-muted" />
      <div className="grid gap-4 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-32 animate-pulse rounded-card bg-surface-muted" />
        ))}
      </div>
    </div>
  );
}

/**
 * Main application shell. Renders the vertical (sidebar) or horizontal
 * (top menu + mega menu) layout from the layout settings, plus the mobile
 * drawer, command palette and customizer shared by both.
 */
export default function AppLayout() {
  const { settings, mobileOpen, setMobileOpen } = useLayout();
  const { pathname } = useLocation();
  const { online } = useAppState();
  const { t } = useI18n();
  const vertical = settings.layout === 'vertical';
  const compact = vertical && settings.sidebarCompact;
  const sidebarBar = settings.sidebarColor !== 'default' ? settings.sidebarColor : undefined;

  // Close the drawer and return to the top on navigation; set the document title.
  useEffect(() => {
    setMobileOpen(false);
    window.scrollTo({ top: 0 });
    const page = getPage(pathname);
    // Detail pages (hidden routes) set their own title.
    if (page) document.title = `${page.title} · CodeScrab Admin`;
  }, [pathname, setMobileOpen]);

  // Escape closes the mobile drawer; lock page scroll while it is open.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [mobileOpen, setMobileOpen]);

  return (
    <div className={cn('min-h-screen bg-page', settings.width === 'boxed' && 'bg-surface-muted')}>
      <a
        href="#main-content"
        className="fixed start-3 top-3 z-[70] -translate-y-20 rounded-control bg-primary px-4 py-2 text-sm font-medium text-on-primary focus:translate-y-0"
      >
        Skip to content
      </a>

      <div
        className={cn(
          'flex min-h-screen',
          settings.width === 'boxed' && 'mx-auto max-w-7xl bg-page shadow-popover ring-1 ring-border',
        )}
      >
        {/* Desktop sidebar */}
        {vertical && (
          <aside
            data-bar={sidebarBar}
            aria-label="Sidebar"
            className={cn(
              'hidden shrink-0 border-e border-sidebar-border bg-sidebar text-sidebar-fg transition-[width] duration-200 lg:block',
              compact ? 'w-sidebar-compact' : 'w-sidebar',
              settings.sidebarFixed ? 'sticky top-0 z-40 h-screen' : 'min-h-screen',
            )}
          >
            <Sidebar compact={compact} />
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar brand={!vertical ? <Logo className="me-2 hidden text-navbar-fg lg:flex" /> : undefined} />
          {!vertical && <HorizontalMenu />}
          {!online && (
            <p role="status" className="flex items-center justify-center gap-2 border-b border-border bg-warning-soft px-4 py-2 text-center text-sm text-warning-soft-fg">
              <Icon name="cloud-off" size={16} className="shrink-0" />
              {t('You are offline. Pages you opened before still work.')}
            </p>
          )}
          <main id="main-content" tabIndex={-1} className="flex-1 px-4 py-6 focus:outline-none sm:px-6 lg:px-8">
            <Suspense fallback={<PageLoading />}>
              <Outlet />
            </Suspense>
          </main>
          <Footer />
        </div>
      </div>

      {/* Mobile drawer (both layouts) */}
      <div className={cn('fixed inset-0 z-50 lg:hidden', !mobileOpen && 'pointer-events-none')} inert={!mobileOpen} aria-hidden={!mobileOpen}>
        <div
          className={cn('absolute inset-0 bg-overlay transition-opacity duration-200', mobileOpen ? 'opacity-100' : 'opacity-0')}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          data-bar={sidebarBar}
          aria-label="Menu"
          className={cn(
            'absolute inset-y-0 start-0 w-sidebar max-w-[85vw] bg-sidebar text-sidebar-fg shadow-popover transition-transform duration-300 ease-out',
            mobileOpen ? 'translate-x-0' : '-translate-x-full rtl:translate-x-full',
          )}
        >
          <Sidebar compact={false} onClose={() => setMobileOpen(false)} />
        </aside>
      </div>

      <CommandPalette />
      <Customizer />
    </div>
  );
}
