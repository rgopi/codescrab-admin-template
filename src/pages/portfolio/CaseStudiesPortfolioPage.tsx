import { useState } from 'react';
import { EmptyState } from '@/components/feedback/Feedback';
import { Input } from '@/components/forms/Input';
import { filterProjects, OWNER } from './data';
import { CategoryFilter, ContactForm, Cover, PortfolioFrame, ProjectLink } from './kit';

/** For clients: every project starts with what changed, then problem, role and tools. */
export default function CaseStudiesPortfolioPage() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const shown = filterProjects(category, query);
  return (
    <PortfolioFrame>
      <header className="border-b border-border">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <div><h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">Design work, measured by what changed</h1><p className="mt-5 max-w-xl text-lg text-fg-muted">{OWNER.name}, {OWNER.role.toLowerCase()}. Six projects with the problem, the process and the numbers. All of them are fictional.</p></div>
          <dl className="grid grid-cols-3 gap-4 rounded-card bg-surface-muted p-5 text-center">{[['7', 'years'], ['24', 'projects'], ['11', 'clients']].map(([v, l]) => <div key={l} className="flex flex-col-reverse"><dt className="text-sm text-fg-muted">{l}</dt><dd className="text-3xl font-bold">{v}</dd></div>)}</dl>
        </div>
      </header>
      <section id="work" aria-label="Case studies" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="mb-10 flex flex-wrap items-center justify-between gap-3"><CategoryFilter value={category} onChange={setCategory} /><Input type="search" icon="search" placeholder="Problem, tool or client" aria-label="Search case studies" value={query} onChange={(e) => setQuery(e.target.value)} className="sm:w-60" /></div>
        {!shown.length && <EmptyState icon="search" title="No case study matches" description="Try another word or choose All." />}
        <div className="grid gap-16">
          {shown.map((p) => (
            <article key={p.slug} className="grid gap-8 lg:grid-cols-[1fr_1.2fr]">
              <Cover project={p} className="aspect-[4/3] w-full rounded-card" />
              <div>
                <p className="text-sm text-fg-muted">{p.client}, {p.year}</p>
                <h2 className="mt-1 text-2xl font-bold">{p.title}</h2>
                <dl className="mt-5 grid grid-cols-3 divide-x divide-border border-y border-border py-4 rtl:divide-x-reverse">{p.results.map(([v, l]) => <div key={l} className="flex flex-col-reverse justify-end px-3 first:ps-0"><dt className="text-sm text-fg-muted">{l}</dt><dd className="text-2xl font-bold text-link">{v}</dd></div>)}</dl>
                <h3 className="mt-5 text-sm font-semibold">Problem</h3><p className="mt-1 text-fg-muted">{p.problem}</p>
                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2"><div><dt className="font-semibold">Role</dt><dd className="text-fg-muted">{p.role}</dd></div><div><dt className="font-semibold">Tools</dt><dd className="text-fg-muted">{p.tools.join(', ')}</dd></div></dl>
                <ProjectLink project={p} className="mt-5 inline-block font-medium text-link hover:underline">Read the case study<span className="sr-only">: {p.title}</span></ProjectLink>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section aria-labelledby="talk" className="border-t border-border bg-surface-muted"><div className="mx-auto grid max-w-6xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-2"><div><h2 id="talk" className="text-3xl font-bold">Tell me about your problem</h2><p className="mt-3 text-fg-muted">Two or three sentences are enough to start.</p></div><ContactForm /></div></section>
    </PortfolioFrame>
  );
}
