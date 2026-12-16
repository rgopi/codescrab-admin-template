import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Switch } from '@/components/forms/Choice';
import { Input, Select } from '@/components/forms/Input';
import { CodeBlock } from '@/components/data/CodeBlock';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { PageHeader } from '@/components/navigation/PageHeader';
import { ExampleFrame } from './ExampleFrame';
import type { ComponentDoc, ControlValue, Playground, PropRow } from './types';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

function PlaygroundPanel({ playground }: { playground: Playground }) {
  const initial = Object.fromEntries(playground.controls.map((c) => [c.name, c.default])) as Record<string, ControlValue>;
  const [values, setValues] = useState(initial);
  const set = (k: string, v: ControlValue) => setValues((s) => ({ ...s, [k]: v }));

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17rem]">
      <ExampleFrame render={() => playground.render(values)} code={playground.code(values)} center />
      <div className="rounded-card border border-border bg-surface p-4 shadow-card">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold text-fg">Controls</p>
          <button type="button" onClick={() => setValues(initial)} className="text-xs font-medium text-link hover:text-link-hover">
            Reset
          </button>
        </div>
        <div className="space-y-3">
          {playground.controls.map((c) => {
            const id = `pg-${c.name}`;
            const label = c.label ?? c.name;
            if (c.type === 'boolean') {
              return <Switch key={c.name} size="sm" checked={Boolean(values[c.name])} onChange={(v) => set(c.name, v)} label={<span className="font-mono text-xs">{label}</span>} />;
            }
            return (
              <div key={c.name}>
                <label htmlFor={id} className="mb-1 block font-mono text-xs text-fg-muted">
                  {label}
                </label>
                {c.type === 'select' ? (
                  <Select id={id} size="sm" value={String(values[c.name])} onChange={(e) => set(c.name, e.target.value)} options={c.options.map((o) => ({ value: o, label: o || '(none)' }))} />
                ) : c.type === 'number' ? (
                  <Input id={id} size="sm" type="number" min={c.min} max={c.max} step={c.step} value={Number(values[c.name])} onChange={(e) => set(c.name, Number(e.target.value))} />
                ) : (
                  <Input id={id} size="sm" value={String(values[c.name])} onChange={(e) => set(c.name, e.target.value)} />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Toc({ doc, propsTitle }: { doc: ComponentDoc; propsTitle: string }) {
  const items = [
    ...doc.examples.map((e) => ({ id: slugify(e.title), label: e.title })),
    ...(doc.playground ? [{ id: 'playground', label: 'Playground' }] : []),
    ...(doc.props ? [{ id: 'props', label: propsTitle }] : []),
    ...(doc.api ? [{ id: 'api', label: 'API' }] : []),
    ...(doc.a11y ? [{ id: 'accessibility', label: 'Accessibility' }] : []),
  ];
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-80px 0px -60% 0px' },
    );
    items.forEach((i) => {
      const el = document.getElementById(i.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [doc.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <nav aria-label="On this page" className="sticky top-24 hidden max-h-[calc(100vh-7rem)] overflow-y-auto xl:block">
      <p className="mb-2 text-xs font-semibold tracking-wide text-fg-subtle uppercase">On this page</p>
      <ul className="space-y-1 border-s border-border text-sm">
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(i.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setActive(i.id);
              }}
              className={cn('-ms-px block border-s-2 py-1 ps-3', active === i.id ? 'border-primary font-medium text-link' : 'border-transparent text-fg-muted hover:text-fg')}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function PropTable({ rows, first }: { rows: PropRow[]; first: string }) {
  return (
    <div className="overflow-x-auto rounded-card border border-border bg-surface">
      <table className="w-full text-sm">
        <thead className="bg-surface-muted text-start text-xs font-semibold tracking-wide text-fg-muted uppercase">
          <tr>
            <th scope="col" className="px-4 py-2.5 text-start">{first}</th>
            <th scope="col" className="px-4 py-2.5 text-start">Type</th>
            <th scope="col" className="px-4 py-2.5 text-start">Default</th>
            <th scope="col" className="px-4 py-2.5 text-start">Description</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((p) => (
            <tr key={p.name}>
              <td className="px-4 py-2.5 align-top font-mono text-xs font-semibold whitespace-nowrap text-link">{p.name}</td>
              <td className="max-w-xs px-4 py-2.5 align-top font-mono text-xs text-fg-muted">{p.type}</td>
              <td className="px-4 py-2.5 align-top font-mono text-xs whitespace-nowrap text-fg-muted">{p.default ?? '—'}</td>
              <td className="px-4 py-2.5 align-top text-fg">{p.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface DocCollection {
  docs: ComponentDoc[];
  /** Route prefix, e.g. "/ui/components". */
  basePath: string;
  /** Plural label, e.g. "Components". */
  label: string;
  /** Singular label, e.g. "component". */
  singular: string;
  /** Heading for the props table ("Props" or "Options"). */
  propsTitle?: string;
}

/** Documentation page for one component or plugin. */
export function DocPageView({ slug, collection }: { slug: string; collection: DocCollection }) {
  const { docs, basePath, label, singular, propsTitle = 'Props' } = collection;
  const doc = docs.find((d) => d.slug === slug);

  useEffect(() => {
    document.title = `${doc ? doc.name : `${singular[0]!.toUpperCase()}${singular.slice(1)} not found`} · ${label} · CodeScrab Admin`;
  }, [doc, label, singular]);

  if (!doc) {
    return (
      <div className="rounded-card border border-border bg-surface">
        <EmptyState
          icon="search"
          title={`Not found`}
          description={`There is no ${singular} called "${slug}".`}
          actions={
            <Link to={basePath} className="font-medium text-link">
              Browse all {label.toLowerCase()}
            </Link>
          }
        />
      </div>
    );
  }

  const index = docs.indexOf(doc);
  const prev = docs[index - 1];
  const next = docs[index + 1];

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_13rem]">
      <div className="min-w-0">
        <PageHeader
          title={doc.name}
          description={doc.description}
          breadcrumbs={[{ label: 'Home', to: '/' }, { label, to: basePath }, { label: doc.name }]}
          actions={<Badge tone="secondary">{doc.category}</Badge>}
        />

        <CodeBlock code={doc.importCode} language="tsx" title="Import" className={doc.source ? 'mb-3' : 'mb-10'} />
        {doc.source && (
          <p className="mb-10 flex items-center gap-1.5 text-xs text-fg-muted">
            <Icon name="file-code" size={14} /> Source: <code className="min-w-0 break-all font-mono text-fg">{doc.source}</code>
          </p>
        )}

        <div className="space-y-10">
          {doc.examples.map((ex) => (
            <section key={ex.title} id={slugify(ex.title)} className="scroll-mt-24">
              <h2 className="text-lg font-semibold text-fg">{ex.title}</h2>
              {ex.description && <p className="mt-1 text-sm text-fg-muted">{ex.description}</p>}
              <div className="mt-3">
                <ExampleFrame render={ex.render} code={ex.code} noHtml={ex.noHtml} />
              </div>
            </section>
          ))}

          {doc.playground && (
            <section id="playground" className="scroll-mt-24">
              <h2 className="text-lg font-semibold text-fg">Playground</h2>
              <p className="mt-1 mb-3 text-sm text-fg-muted">Change the controls; the TSX tab updates with the matching code.</p>
              <PlaygroundPanel key={doc.slug} playground={doc.playground} />
            </section>
          )}

          {doc.props && (
            <section id="props" className="scroll-mt-24">
              <h2 className="mb-3 text-lg font-semibold text-fg">{propsTitle}</h2>
              <PropTable rows={doc.props} first={propsTitle === 'Props' ? 'Prop' : 'Option'} />
            </section>
          )}

          {doc.api && (
            <section id="api" className="scroll-mt-24">
              <h2 className="mb-3 text-lg font-semibold text-fg">API</h2>
              <PropTable rows={doc.api} first="Member" />
            </section>
          )}

          {doc.a11y && (
            <section id="accessibility" className="scroll-mt-24">
              <h2 className="mb-3 text-lg font-semibold text-fg">Accessibility</h2>
              <ul className="space-y-2 text-sm text-fg">
                {doc.a11y.map((a) => (
                  <li key={a} className="flex gap-2">
                    <Icon name="check-circle" size={18} className="mt-px shrink-0 text-success" />
                    {a}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <nav aria-label={`More ${label.toLowerCase()}`} className="mt-12 grid gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {prev ? (
            <Link to={`${basePath}/${prev.slug}`} className="rounded-card border border-border p-4 hover:border-primary/50">
              <span className="text-xs text-fg-subtle">Previous</span>
              <span className="mt-0.5 flex items-center gap-1 font-medium text-fg">
                <Icon name="arrow-left" size={16} className="rtl:rotate-180" /> {prev.name}
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link to={`${basePath}/${next.slug}`} className="rounded-card border border-border p-4 text-end hover:border-primary/50">
              <span className="text-xs text-fg-subtle">Next</span>
              <span className="mt-0.5 flex items-center justify-end gap-1 font-medium text-fg">
                {next.name} <Icon name="arrow-right" size={16} className="rtl:rotate-180" />
              </span>
            </Link>
          )}
        </nav>
      </div>
      <Toc doc={doc} propsTitle={propsTitle} />
    </div>
  );
}
