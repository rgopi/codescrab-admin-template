import { useState } from 'react';
import { buttonClass } from '@/components/buttons/Button';
import { Avatar, Timeline } from '@/components/data/Display';
import { EmptyState, Progress } from '@/components/feedback/Feedback';
import { Input } from '@/components/forms/Input';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { EXPERIENCE, filterProjects, OWNER, SKILLS } from './data';
import { CategoryFilter, ContactForm, PortfolioFrame, ProjectCard } from './kit';

/** Resume layout: a fixed profile column and the work beside it. */
export default function ClassicPortfolioPage() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const shown = filterProjects(category, query);
  return (
    <PortfolioFrame className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[19rem_minmax(0,1fr)]">
      <aside className="h-fit rounded-card border border-border bg-surface p-6 lg:sticky lg:top-6">
        <Avatar name={OWNER.name} size="2xl" />
        <h1 className="mt-5 text-2xl font-bold">{OWNER.name}</h1>
        <p className="text-fg-muted">{OWNER.role}</p>
        <ul className="mt-5 grid gap-2.5 text-sm">
          <li className="flex items-center gap-2.5"><Icon name="map-pin" size={16} className="text-fg-subtle" />{OWNER.place}</li>
          <li className="flex items-center gap-2.5"><Icon name="mail" size={16} className="text-fg-subtle" /><a href={`mailto:${OWNER.email}`} className="text-link hover:underline">{OWNER.email}</a></li>
        </ul>
        <a href="#contact" className={cn(buttonClass({ block: true }), 'mt-6')}>Contact me</a>
        <h2 className="mt-8 mb-3 font-semibold">Skills</h2>
        <div className="grid gap-3">{SKILLS.map(([name, v]) => <Progress key={name} label={name} value={v} size="sm" />)}</div>
      </aside>
      <div className="grid min-w-0 gap-14">
        <section aria-label="About me"><p className="max-w-3xl text-2xl leading-relaxed font-medium text-balance">{OWNER.intro}</p></section>
        <section aria-labelledby="work-title" id="work">
          <h2 id="work-title" className="text-2xl font-bold">Selected projects</h2>
          <div className="my-5 flex flex-wrap items-center justify-between gap-3">
            <CategoryFilter value={category} onChange={setCategory} />
            <Input type="search" icon="search" placeholder="Search projects" aria-label="Search projects" value={query} onChange={(e) => setQuery(e.target.value)} className="sm:w-56" />
          </div>
          {shown.length ? <div className="grid gap-6 sm:grid-cols-2">{shown.map((p) => <ProjectCard key={p.slug} project={p} />)}</div> : <EmptyState icon="search" title="No project matches" description="Try another word or choose All." />}
        </section>
        <section aria-labelledby="exp-title"><h2 id="exp-title" className="mb-5 text-2xl font-bold">Experience</h2><Timeline events={EXPERIENCE} /></section>
        <section aria-labelledby="contact" className="scroll-mt-6"><h2 id="contact" className="mb-5 text-2xl font-bold">Contact</h2><div className="max-w-2xl"><ContactForm /></div></section>
      </div>
    </PortfolioFrame>
  );
}
