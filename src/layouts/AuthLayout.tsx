import { LanguageMenu } from './components/LanguageMenu';
import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { Logo } from '@/components/navigation/Logo';
import { ModeToggle } from '@/components/theme/ModeToggle';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';

/**
 * Authentication layout: a split screen with a brand panel (large screens)
 * and a centered form column. Used by login, register, OTP, lock screen...
 */
export default function AuthLayout() {
  return (
    <div className="grid min-h-screen grid-cols-[minmax(0,1fr)] bg-page lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="relative hidden overflow-hidden bg-primary p-12 text-on-primary lg:flex lg:flex-col">
        <svg className="absolute -end-24 -bottom-24 size-[28rem] opacity-15" viewBox="0 0 200 200" aria-hidden="true">
          <circle cx="100" cy="100" r="98" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" strokeWidth="2" />
          <circle cx="100" cy="100" r="42" fill="none" stroke="currentColor" strokeWidth="2" />
        </svg>
        <Logo className="text-on-primary" />
        <div className="relative mt-auto max-w-md">
          <h2 className="text-3xl leading-tight font-bold">Run your business from one clean dashboard.</h2>
          <p className="mt-4 opacity-85">
            Orders, customers, projects and reports in one place, with six themes, dark mode and RTL support.
          </p>
        </div>
      </section>

      <section className="flex flex-col px-6 py-6 sm:px-10">
        <div className="flex items-center justify-between gap-3">
          <Logo className="text-fg lg:invisible" />
          <div className="flex items-center gap-2">
            <LanguageMenu triggerClassName="text-fg hover:bg-surface-muted" />
            <ModeToggle showLabels={false} />
            <ThemeSwitcher />
          </div>
        </div>
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-sm">
            <Suspense fallback={<div className="h-80 animate-pulse rounded-card bg-surface-muted" />}>
              <Outlet />
            </Suspense>
          </div>
        </main>
        <p className="text-center text-xs text-fg-subtle">© {new Date().getFullYear()} CodeScrab Admin</p>
      </section>
    </div>
  );
}
