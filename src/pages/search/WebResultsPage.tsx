import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Highlight } from '@/components/data/Highlight';
import { Badge, EmptyState, Skeleton } from '@/components/feedback/Feedback';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { pageCount, Pagination } from '@/components/navigation/Pagination';
import { useDemoLoading } from '@/hooks/useDemoLoading';
import { Icon } from '@/icons/Icon';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { cn } from '@/utilities/cn';
import { formatDate } from '@/utilities/format';
import { queryWords, rememberSearch, searchResults, SUGGESTED, type ResultType, type SearchResult } from './search';
import { SearchBox } from './SearchBox';

const PER_PAGE = 8;
type Tab = 'all' | ResultType;
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'all', label: 'All', icon: 'search' },
  { id: 'image', label: 'Images', icon: 'images' },
  { id: 'news', label: 'News', icon: 'newspaper' },
  { id: 'video', label: 'Videos', icon: 'video' },
];
const picture = (id?: string) => SAMPLE_IMAGES.find((i) => i.id === id);

export default function WebResultsPage() {
  const [params, setParams] = useSearchParams();
  const q = (params.get('q') ?? 'dashboard').trim();
  const tab = (TABS.find((t) => t.id === params.get('type'))?.id ?? 'all') as Tab;
  const [draft, setDraft] = useState(q);
  const [open, setOpen] = useState<SearchResult | null>(null);
  const [loading, reload] = useDemoLoading(400);
  const hits = useMemo(() => searchResults(q), [q]);
  const words = queryWords(q);
  const count = (t: Tab) => (t === 'all' ? hits.length : hits.filter((h) => h.type === t).length);
  const shown = tab === 'all' ? hits : hits.filter((h) => h.type === tab);
  const pages = pageCount(shown.length, PER_PAGE);
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.get('page'))) || 1));

  useEffect(() => {
    setDraft(q);
    if (q) rememberSearch(q);
  }, [q]);
  const set = (next: { q?: string; type?: Tab; page?: number }) => {
    const v = { q, type: tab, page: 1, ...next };
    setParams({ q: v.q, ...(v.type !== 'all' && { type: v.type }), ...(v.page > 1 && { page: String(v.page) }) });
  };

  const text = (r: SearchResult) => (
    <div className="min-w-0 flex-1">
      <p className="truncate text-xs text-fg-muted">{r.url}</p>
      <h3>
        <button type="button" onClick={() => setOpen(r)} className="text-start text-lg font-medium text-link hover:underline">
          <Highlight text={r.title} words={words} />
        </button>
      </h3>
      <p className="mt-0.5 text-sm text-fg-muted"><Highlight text={r.description} words={words} /></p>
      <p className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-fg-muted">
        <Badge size="sm" tone="secondary">{r.category}</Badge>
        {r.date && <time dateTime={r.date}>{formatDate(r.date)}</time>}
        {r.type !== 'web' && tab === 'all' && <span className="capitalize">{r.type}</span>}
      </p>
    </div>
  );
  const thumb = (r: SearchResult, cls: string) => {
    const p = picture(r.image);
    return p && (
      <span className={cn('relative block overflow-hidden rounded-control bg-surface-muted', cls)}>
        <img src={p.src} alt={p.alt} loading="lazy" className="size-full object-cover" />
        {r.duration && <span className="absolute end-1.5 bottom-1.5 rounded bg-fg px-1.5 py-0.5 text-xs font-medium text-surface">{r.duration}</span>}
      </span>
    );
  };
  const slice = shown.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <PageHeader title="Search engine results" description="Results from a local JSON file. This is not a live web search." breadcrumbs={[{ label: 'Pages' }, { label: 'Search', to: '/search' }, { label: 'Results' }]} />
      <div className="max-w-3xl">
        <SearchBox value={draft} onChange={setDraft} onSearch={(v) => { set({ q: v, type: 'all' }); reload(); }} />
        <nav aria-label="Result type" className="mt-4 overflow-x-auto border-b border-border">
          <ul className="flex gap-1">
            {TABS.map((t) => (
              <li key={t.id}>
                <button type="button" aria-current={tab === t.id ? 'page' : undefined} onClick={() => set({ type: t.id })} className={cn('-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium whitespace-nowrap', tab === t.id ? 'border-primary text-link' : 'border-transparent text-fg-muted hover:text-fg')}>
                  <Icon name={t.icon} size={16} />
                  {t.label}
                  <span className="text-xs tabular-nums">({count(t.id)})</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {loading ? (
        <div className="mt-6 max-w-3xl space-y-8" aria-busy="true" aria-label="Loading results">
          {[0, 1, 2, 3].map((i) => <Skeleton key={i} lines={3} />)}
        </div>
      ) : !shown.length ? (
        <Card className="mt-6 max-w-3xl">
          <EmptyState
            icon="search"
            title={hits.length ? `No ${TABS.find((t) => t.id === tab)!.label.toLowerCase()} for “${q}”` : q ? `No results for “${q}”` : 'Type something to search'}
            description={hits.length ? 'Other result types have matches.' : 'Check the spelling, use fewer words, or try one of these.'}
            actions={
              hits.length ? (
                <Button variant="outline" tone="secondary" onClick={() => set({ type: 'all' })}>Show all results</Button>
              ) : (
                SUGGESTED.slice(0, 4).map((s) => <Button key={s} size="sm" variant="outline" tone="secondary" onClick={() => set({ q: s, type: 'all' })}>{s}</Button>)
              )
            }
          />
        </Card>
      ) : (
        <>
          <p className="mt-4 text-sm text-fg-muted" role="status">
            {shown.length} demo {shown.length === 1 ? 'result' : 'results'} for “{q}”{pages > 1 && `, page ${page} of ${pages}`}
          </p>
          {tab === 'image' ? (
            <ul className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {slice.map((r) => (
                <li key={r.id}>
                  <button type="button" onClick={() => setOpen(r)} className="block w-full rounded-control text-start">
                    {thumb(r, 'aspect-[4/3]')}
                    <span className="mt-2 block text-sm font-medium text-fg"><Highlight text={r.title} words={words} /></span>
                    <span className="block truncate text-xs text-fg-muted">{r.url}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <ol className="mt-4 max-w-3xl space-y-7">
              {slice.map((r) => (
                <li key={r.id} className="flex flex-wrap gap-4 sm:flex-nowrap">
                  {r.type === 'video' && thumb(r, 'aspect-video w-full shrink-0 sm:w-44')}
                  {text(r)}
                  {r.type === 'image' && thumb(r, 'size-20 shrink-0')}
                </li>
              ))}
            </ol>
          )}
          {pages > 1 && <Pagination className="mt-8" page={page} total={pages} onChange={(p) => { set({ page: p }); window.scrollTo({ top: 0 }); }} responsive />}
        </>
      )}
      <p className="mt-10 text-sm text-fg-muted">
        To search the pages, products and people of this template, use <Link to="/pages/search" className="text-link hover:underline">app search</Link>.
      </p>

      <Modal open={!!open} onClose={() => setOpen(null)} title={open?.title} description={open?.url} footer={<Button onClick={() => setOpen(null)}>Close</Button>}>
        {open && (
          <>
            {thumb(open, 'mb-4 aspect-video')}
            <p className="text-sm text-fg">{open.description}</p>
            <p className="mt-3 text-sm text-fg-muted">This is a demo record, so there is no page behind the address. In your project, link the title to the real URL.</p>
          </>
        )}
      </Modal>
    </>
  );
}
