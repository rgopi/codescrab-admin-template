import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { unwrapMenus, visibleNavigation, type NavItem } from '@/configuration/navigation';
import { isRegistered, LISTED_PAGES } from '@/configuration/pages';

const links = (item: NavItem): NavItem[] => (item.children ? item.children.flatMap(links) : item.path ? [item] : []);

/** Every page in the menu, grouped by section. Built from the navigation config, so it never goes stale. */
export default function SitemapPage() {
  const [q, setQ] = useState('');
  const sections = useMemo(() => visibleNavigation(isRegistered), []);
  const t = q.trim().toLowerCase();
  const match = (i: NavItem) => !t || i.label.toLowerCase().includes(t) || (i.path ?? '').includes(t);
  const total = sections.flatMap((s) => s.items.flatMap(links)).length;
  return (
    <>
      <PageHeader title="Sitemap" description={`${total} pages in the menu, plus ${LISTED_PAGES.length - total > 0 ? LISTED_PAGES.length - total : 0} reachable from inside other pages.`} breadcrumbs={[{ label: 'Pages' }, { label: 'Sitemap' }]} />
      <Input icon="search" aria-label="Filter pages" placeholder="Filter pages" value={q} onChange={(e) => setQ(e.target.value)} className="mb-6 max-w-sm" />
      <div className="space-y-10">
        {sections.map((s) => {
          const groups = unwrapMenus(s.items).map((item) => ({ item, pages: links(item).filter(match) })).filter((g) => g.pages.length);
          if (!groups.length) return null;
          return (
            <section key={s.id} aria-labelledby={`sm-${s.id}`}>
              <h2 id={`sm-${s.id}`} className="mb-4 text-xs font-semibold uppercase tracking-wide text-fg-muted">{s.title}</h2>
              <div className="columns-1 gap-6 sm:columns-2 xl:columns-3">
                {groups.map(({ item, pages }) => (
                  <div key={item.id} className="mb-6 break-inside-avoid rounded-card border border-border bg-surface p-4">
                    <h3 className="flex items-center gap-2 font-semibold text-fg">
                      {item.icon && <Icon name={item.icon} size={18} className="text-primary" />}
                      {item.children ? item.label : <Link to={item.path!} className="hover:text-link">{item.label}</Link>}
                      {item.children && <span className="ms-auto text-xs font-normal text-fg-muted">{pages.length}</span>}
                    </h3>
                    {item.children && (
                      <ul className="mt-3 space-y-1.5 text-sm">
                        {pages.map((p) => (
                          <li key={p.id}>
                            <Link to={p.path!} className="text-fg-muted hover:text-link">{p.label}</Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
