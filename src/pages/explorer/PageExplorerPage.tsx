import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { Input } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { LISTED_PAGES, type PageEntry } from '@/configuration/pages';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { PagePreview } from './PagePreview';

const LAYOUT_TONE = { app: 'secondary', auth: 'info', blank: 'warning' } as const;

/** A searchable directory of every page in the template, with live previews. */
export default function PageExplorerPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [view, setView] = useState<'grid' | 'list'>('grid');
  const [preview, setPreview] = useState<PageEntry | null>(null);
  const category = params.get('category') ?? 'All';
  const pages = LISTED_PAGES.filter((p) => !p.path.includes(':'));
  const categories = useMemo(() => {
    const m = new Map<string, number>();
    pages.forEach((p) => m.set(p.category, (m.get(p.category) ?? 0) + 1));
    return [...m.entries()];
  }, [pages]);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return pages.filter((p) => (category === 'All' || p.category === category) && (!t || `${p.title} ${p.description} ${p.path} ${(p.keywords ?? []).join(' ')}`.toLowerCase().includes(t)));
  }, [pages, q, category]);
  const setCategory = (c: string) => setParams(c === 'All' ? {} : { category: c });

  return (
    <>
      <PageHeader title="Page explorer" description={`All ${pages.length} pages in the template. Search, preview at desktop, tablet or phone size, and open.`} breadcrumbs={[{ label: 'UI kit' }, { label: 'Page explorer' }]} />
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Categories" className="min-w-0 lg:sticky lg:top-24 lg:self-start">
          <ul className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:pb-0">
            {[['All', pages.length] as const, ...categories].map(([c, n]) => (
              <li key={c}>
                <button type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={cn('flex w-full items-center gap-2 whitespace-nowrap rounded-control px-3 py-1.5 text-start text-sm', category === c ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg hover:bg-surface-muted')}>
                  <span className="flex-1">{c}</span>
                  <span className="text-xs text-fg-muted">{n}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <Input icon="search" aria-label="Search pages" placeholder="Search by name, path or keyword" value={q} onChange={(e) => setQ(e.target.value)} className="min-w-0 flex-1 sm:max-w-sm" />
            <span className="text-sm text-fg-muted">{list.length} pages</span>
            <span className="ms-auto">
              <SegmentedControl label="View" value={view} onChange={setView} options={[{ value: 'grid', label: 'Grid', icon: 'grid' }, { value: 'list', label: 'List', icon: 'list' }]} />
            </span>
          </div>
          {list.length === 0 ? (
            <EmptyState icon="search" title="No pages match" description="Try a shorter word or another category." />
          ) : view === 'grid' ? (
            <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
              {list.map((p) => (
                <article key={p.path} className="flex flex-col rounded-card border border-border bg-surface p-4 hover:border-border-strong">
                  <div className="flex items-start gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-fg"><Icon name={p.icon ?? 'file'} size={20} /></span>
                    <div className="min-w-0 flex-1">
                      <h2 className="truncate font-semibold text-fg"><Link to={p.path} className="hover:text-link">{p.title}</Link></h2>
                      <p className="truncate font-mono text-xs text-fg-muted">{p.path}</p>
                    </div>
                  </div>
                  <p className="mt-3 line-clamp-2 flex-1 text-sm text-fg-muted">{p.description}</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <Badge size="sm" tone="secondary" variant="outline">{p.category}</Badge>
                    {p.layout && p.layout !== 'app' && <Badge size="sm" tone={LAYOUT_TONE[p.layout]}>{p.layout} layout</Badge>}
                    <Button size="xs" variant="ghost" icon="eye" className="ms-auto" onClick={() => setPreview(p)}>Preview</Button>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <ul className="divide-y divide-border rounded-card border border-border bg-surface">
              {list.map((p) => (
                <li key={p.path} className="flex items-center gap-3 px-4 py-3">
                  <Icon name={p.icon ?? 'file'} size={18} className="shrink-0 text-primary" />
                  <span className="min-w-0 flex-1">
                    <Link to={p.path} className="block truncate font-medium text-fg hover:text-link">{p.title}</Link>
                    <span className="block truncate text-xs text-fg-muted">{p.description}</span>
                  </span>
                  <span className="hidden font-mono text-xs text-fg-muted md:block">{p.path}</span>
                  <Badge size="sm" tone="secondary" variant="outline" className="hidden sm:inline-flex">{p.category}</Badge>
                  <Button size="xs" variant="ghost" icon="eye" aria-label={`Preview ${p.title}`} onClick={() => setPreview(p)} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <PagePreview page={preview} onClose={() => setPreview(null)} />
    </>
  );
}
