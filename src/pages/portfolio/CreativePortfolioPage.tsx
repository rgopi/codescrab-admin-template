import { useState } from 'react';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { filterProjects, OWNER, PROJECTS } from './data';
import { CategoryFilter, Cover, PortfolioFrame, ProjectLink } from './kit';

/** Pictures first: a full-width cover, a mosaic and one large story. */
export default function CreativePortfolioPage() {
  const [category, setCategory] = useState('All');
  const shown = filterProjects(category, '');
  const hero = PROJECTS[2]!;
  const story = PROJECTS[1]!;
  return (
    <PortfolioFrame>
      <section aria-label="Introduction" className="relative">
        <Cover project={hero} eager className="h-[75vh] min-h-112 w-full" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl rounded-t-card bg-surface p-7 sm:p-10">
            <h1 className="text-4xl leading-tight font-black tracking-tight text-balance sm:text-6xl">Pictures that explain things.</h1>
            <p className="mt-4 text-lg text-fg-muted">{OWNER.name} draws, designs and builds in {OWNER.place}.</p>
          </div>
        </div>
      </section>
      <section id="work" aria-label="Work" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <CategoryFilter value={category} onChange={setCategory} className="mb-8" />
        <ul className="grid grid-flow-dense auto-rows-[15rem] gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {shown.map((p, i) => (
            <li key={p.slug} className={cn('group relative overflow-hidden rounded-card', i % 6 === 0 && 'sm:col-span-2 lg:row-span-2', i % 6 > 2 && 'lg:col-span-2')}>
              <Cover project={p} className="size-full transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none" />
              <ProjectLink project={p} className="absolute inset-0 flex items-end p-4 focus-visible:outline-4 focus-visible:-outline-offset-4 focus-visible:outline-ring">
                <span className="rounded-control bg-surface px-4 py-2.5 text-fg"><b className="block">{p.title}</b><span className="text-sm text-fg-muted">{p.category}, {p.year}</span></span>
              </ProjectLink>
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="story" className="bg-primary text-on-primary">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <Cover project={story} className="aspect-[4/3] w-full rounded-card" />
          <div>
            <h2 id="story" className="text-4xl font-black tracking-tight">{story.title}</h2>
            <p className="mt-4 text-xl leading-relaxed">{story.problem}</p>
            <ol className="mt-6 grid gap-3">{story.process.map((s, i) => <li key={s} className="flex gap-3"><b className="tabular-nums">{i + 1}</b>{s}</li>)}</ol>
            <ProjectLink project={story} className="mt-7 inline-flex items-center gap-2 font-semibold underline underline-offset-4">Read the story<Icon name="arrow-right" size={18} className="rtl:rotate-180" /></ProjectLink>
          </div>
        </div>
      </section>
      <footer className="mx-auto max-w-7xl px-4 py-16 sm:px-6"><p className="text-3xl font-black sm:text-5xl">Have an idea? <a href={`mailto:${OWNER.email}`} className="text-link underline decoration-4 underline-offset-8">Write to me</a>.</p></footer>
    </PortfolioFrame>
  );
}
