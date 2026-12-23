import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '@/components/feedback/Feedback';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { forgetSearch, recentSearches, RESULTS, SUGGESTED } from './search';
import { SearchBox } from './SearchBox';

export default function SearchHomePage() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [recent, setRecent] = useState(recentSearches);
  const go = (v: string) => navigate(`/search/results?q=${encodeURIComponent(v)}`);
  return (
    <>
      <PageHeader title="Search home" description="A quiet start page for a search engine." breadcrumbs={[{ label: 'Pages' }, { label: 'Search' }, { label: 'Search home' }]} />
      <div className="mx-auto flex max-w-2xl flex-col items-center py-[8vh] text-center">
        <span className="grid size-16 place-items-center rounded-2xl bg-primary text-on-primary">
          <Icon name="search" size={32} />
        </span>
        <h2 className="mt-5 text-3xl font-bold tracking-tight text-fg sm:text-4xl">What are you looking for?</h2>
        <p className="mt-2 mb-8 text-fg-muted">
          <Badge tone="info">Demo data</Badge> Searches {RESULTS.length} sample records in this template, not the web.
        </p>
        <SearchBox value={q} onChange={setQ} onSearch={go} size="lg" autoFocus />
        <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
          <span className="text-sm text-fg-muted">Try</span>
          {SUGGESTED.map((s) => (
            <button key={s} type="button" onClick={() => go(s)} className="rounded-full border border-border bg-surface px-3 py-1 text-sm text-fg hover:border-primary hover:bg-primary-soft hover:text-primary-soft-fg">
              {s}
            </button>
          ))}
        </div>
        {recent.length > 0 && (
          <section aria-labelledby="recent" className="mt-10 w-full text-start">
            <div className="flex items-center justify-between">
              <h3 id="recent" className="text-sm font-semibold text-fg">Recent searches</h3>
              <button type="button" onClick={() => setRecent(forgetSearch())} className="text-sm text-link hover:underline">Clear all</button>
            </div>
            <ul className="mt-2 divide-y divide-border rounded-card border border-border bg-surface">
              {recent.map((r) => (
                <li key={r} className="flex items-center">
                  <button type="button" onClick={() => go(r)} className="flex min-w-0 flex-1 items-center gap-3 px-4 py-2.5 text-start text-sm text-fg hover:text-link">
                    <Icon name="clock-history" size={16} className="shrink-0 text-fg-subtle" />
                    <span className="truncate">{r}</span>
                  </button>
                  <button type="button" aria-label={`Remove ${r}`} onClick={() => setRecent(forgetSearch(r))} className="me-2 grid size-8 place-items-center rounded-control text-fg-subtle hover:bg-surface-muted hover:text-fg">
                    <Icon name="close" size={14} />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
