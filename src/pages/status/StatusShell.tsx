import type { ReactNode } from 'react';
import { Logo } from '@/components/navigation/Logo';
import { ModeToggle } from '@/components/theme/ModeToggle';
import { ThemeSwitcher } from '@/components/theme/ThemeSwitcher';

/** Full-screen shell for error and status pages: logo, theme controls, centred content, footer. */
export function StatusShell({ children, footer = true }: { children: ReactNode; footer?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col bg-page">
      <header className="flex items-center justify-between gap-3 px-6 py-4 sm:px-10">
        <Logo className="text-fg" />
        <div className="flex items-center gap-2">
          <ModeToggle showLabels={false} />
          <ThemeSwitcher />
        </div>
      </header>
      <main className="flex flex-1 items-center justify-center px-6 py-10">{children}</main>
      {footer && (
        <footer className="px-6 py-4 text-center text-xs text-fg-subtle">
          Need help? <a href="mailto:support@yourdomain.com" className="text-link hover:underline">support@yourdomain.com</a> · +91 9876XXXXXX
        </footer>
      )}
    </div>
  );
}

/** Large status code drawn with soft shapes behind it. Original artwork, no images. */
export function CodeArt({ code, tone = 'primary' }: { code: string; tone?: 'primary' | 'danger' | 'warning' | 'info' }) {
  const fill = { primary: 'text-primary', danger: 'text-danger', warning: 'text-warning', info: 'text-info' }[tone];
  return (
    <svg viewBox="0 0 320 160" className={`mx-auto w-full max-w-sm ${fill}`} role="img" aria-label={`Error ${code}`}>
      <circle cx="60" cy="40" r="28" fill="currentColor" opacity="0.12" />
      <circle cx="270" cy="120" r="36" fill="currentColor" opacity="0.1" />
      <rect x="230" y="18" width="34" height="34" rx="8" fill="currentColor" opacity="0.15" transform="rotate(18 247 35)" />
      <path d="M20 132 q40 -24 80 0 t80 0 t80 0 t60 0" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" strokeLinecap="round" />
      <text x="160" y="108" textAnchor="middle" fontSize="96" fontWeight="800" fill="currentColor" style={{ fontFamily: 'inherit', letterSpacing: '-0.04em' }}>
        {code}
      </text>
    </svg>
  );
}
