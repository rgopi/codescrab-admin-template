import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '@/components/forms/Input';
import { EmptyState } from '@/components/feedback/Feedback';
import { PageHeader } from '@/components/navigation/PageHeader';
import type { ComponentDoc } from './types';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

export interface DocsIndexProps {
  docs: ComponentDoc[];
  categories: string[];
  basePath: string;
  title: string;
  description: string;
  /** Lower-case plural for search text, e.g. "components". */
  noun: string;
}

/** Searchable, filterable card grid of documented components or plugins. */
export function DocsIndexView({ docs, categories, basePath, title, description, noun }: DocsIndexProps) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('All');

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return docs.filter(
      (d) =>
        (category === 'All' || d.category === category) &&
        (!q || [d.name, d.description, d.category, ...(d.keywords ?? [])].some((s) => s.toLowerCase().includes(q))),
    );
  }, [query, category]);

  const grouped = categories.map((c) => ({ category: c, docs: results.filter((d) => d.category === c) })).filter((g) => g.docs.length);

  return (
    <>
      <PageHeader
        title={title}
        description={description}
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          icon="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${noun}…`}
          aria-label={`Search ${noun}`}
          className="sm:max-w-xs"
        />
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
          {['All', ...categories].map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={cn(
                'rounded-full px-3 py-1.5 text-sm font-medium transition-colors',
                category === c ? 'bg-primary text-on-primary' : 'bg-surface-muted text-fg-muted hover:text-fg',
              )}
            >
              {c}
              <span className="ms-1.5 opacity-70">{c === 'All' ? docs.length : docs.filter((d) => d.category === c).length}</span>
            </button>
          ))}
        </div>
      </div>

      {grouped.length === 0 ? (
        <div className="rounded-card border border-border bg-surface">
          <EmptyState icon="search" title={`No ${noun} match`} description={`Nothing found for "${query}". Try another word.`} />
        </div>
      ) : (
        <div className="space-y-10">
          {grouped.map((g) => (
            <section key={g.category} aria-labelledby={`cat-${g.category}`}>
              <h2 id={`cat-${g.category}`} className="mb-3 text-sm font-semibold tracking-wide text-fg-muted uppercase">
                {g.category}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {g.docs.map((d) => (
                  <Link
                    key={d.slug}
                    to={`${basePath}/${d.slug}`}
                    className="group flex gap-4 rounded-card border border-border bg-surface p-4 shadow-card transition hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-popover"
                  >
                    <span className="grid size-11 shrink-0 place-items-center rounded-control bg-primary-soft text-primary-soft-fg">
                      <Icon name={d.icon} size={22} />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1 font-semibold text-fg group-hover:text-link">
                        {d.name}
                        <Icon name="arrow-right" size={15} className="opacity-0 transition group-hover:opacity-100 rtl:rotate-180" />
                      </span>
                      <span className="mt-1 line-clamp-2 block text-sm text-fg-muted">{d.description}</span>
                      <span className="mt-2 block text-xs text-fg-subtle">
                        {d.examples.length} example{d.examples.length === 1 ? '' : 's'}
                        {d.playground ? ' · playground' : ''}
                      </span>
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
