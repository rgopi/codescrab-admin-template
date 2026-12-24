import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useNavigation } from '@/hooks/useNavigation';
import { Icon } from '@/icons/Icon';
import { useI18n } from '@/i18n';
import { cn } from '@/utilities/cn';

export interface Crumb {
  label: string;
  to?: string;
}

/** Breadcrumb trail. Without `items` it is built from the navigation tree. */
export function Breadcrumbs({ items, className }: { items?: Crumb[]; className?: string }) {
  const { trail } = useNavigation();
  const { t } = useI18n();
  const crumbs: Crumb[] = items ?? [{ label: 'Home', to: '/' }, ...trail.map((t) => ({ label: t.label, to: t.path }))];
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-1 text-sm text-fg-subtle">
        {crumbs.map((c, i) => {
          const last = i === crumbs.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1">
              {i > 0 && <Icon name="chevron-right" size={14} className="opacity-60 rtl:rotate-180" />}
              {c.to && !last ? (
                <Link to={c.to} className="hover:text-link">
                  {t(c.label)}
                </Link>
              ) : (
                <span aria-current={last ? 'page' : undefined} className={cn(last && 'text-fg-muted')}>
                  {t(c.label)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Standard page header: breadcrumbs, title, description and actions. */
export function PageHeader({
  title,
  description,
  actions,
  breadcrumbs,
  className,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  breadcrumbs?: Crumb[] | false;
  className?: string;
}) {
  const { t } = useI18n();
  return (
    <div className={cn('mb-6 flex flex-wrap items-end justify-between gap-4', className)}>
      <div className="min-w-0">
        {breadcrumbs !== false && <Breadcrumbs items={breadcrumbs || undefined} className="mb-2" />}
        <h1 className="text-2xl font-bold tracking-tight text-fg sm:text-3xl">{t(title)}</h1>
        {description && <p className="mt-1.5 max-w-3xl text-fg-muted">{typeof description === 'string' ? t(description) : description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
