import { useState } from 'react';
import { cn } from '@/utilities/cn';
import { CATEGORIES, filterProjects, OWNER } from './data';
import { PortfolioFrame, ProjectLink } from './kit';

/** Words only: one column, one list. */
export default function MinimalPortfolioPage() {
  const [category, setCategory] = useState('All');
  return (
    <PortfolioFrame className="mx-auto max-w-2xl px-5 py-20 sm:py-32">
      <h1 className="text-xl font-semibold">{OWNER.name}</h1>
      <p className="mt-6 text-2xl leading-relaxed text-fg-muted sm:text-3xl sm:leading-relaxed">{OWNER.role} in {OWNER.place}. <span className="text-fg">{OWNER.intro}</span></p>
      <section id="work" aria-labelledby="list" className="mt-24">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
          <h2 id="list" className="me-auto font-semibold">Work</h2>
          {['All', ...CATEGORIES].map((c) => <button key={c} type="button" aria-pressed={category === c} onClick={() => setCategory(c)} className={cn('py-1 text-sm underline-offset-8', category === c ? 'text-fg underline' : 'text-fg-muted hover:text-fg')}>{c}</button>)}
        </div>
        <ul className="mt-6 border-t border-border">
          {filterProjects(category, '').map((p) => (
            <li key={p.slug} className="border-b border-border"><ProjectLink project={p} className="grid grid-cols-[1fr_auto] gap-x-6 py-5 hover:text-link"><span className="text-lg">{p.title}</span><span className="text-fg-muted tabular-nums">{p.year}</span><span className="col-span-2 mt-1 text-sm text-fg-muted">{p.summary}</span></ProjectLink></li>
          ))}
        </ul>
      </section>
      <p className="mt-24">Write to <a href={`mailto:${OWNER.email}`} className="text-link underline underline-offset-4">{OWNER.email}</a>.</p>
    </PortfolioFrame>
  );
}
