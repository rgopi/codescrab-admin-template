import { Link } from 'react-router-dom';
import { isRegistered } from '@/configuration/pages';
import { useLayout } from '@/hooks/useLayout';
import { useI18n } from '@/i18n';
import { cn } from '@/utilities/cn';

const LINKS = [
  { path: '/documentation', label: 'Documentation' },
  { path: '/pages/sitemap', label: 'Sitemap' },
  { path: '/settings/layout', label: 'Layout settings' },
  { path: '/system/theme-preview', label: 'Themes' },
];

export function Footer() {
  const { settings } = useLayout();
  const { t } = useI18n();
  return (
    <footer
      className={cn(
        'z-20 border-t border-border bg-surface px-4 py-3 text-sm text-fg-muted sm:px-6',
        settings.footerFixed && 'sticky bottom-0',
      )}
    >
      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p>
          © {new Date().getFullYear()} <span className="font-medium text-fg">CodeScrab Admin</span>. {t('Built with Tailwind CSS.')}
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-1">
          {LINKS.filter((l) => isRegistered(l.path)).map((l) => (
            <Link key={l.path} to={l.path} className="hover:text-link">
              {t(l.label)}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
