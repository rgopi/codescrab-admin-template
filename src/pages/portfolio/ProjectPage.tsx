import { Link, useLocation, useParams } from 'react-router-dom';
import { buttonClass } from '@/components/buttons/Button';
import { EmptyState } from '@/components/feedback/Feedback';
import { Icon } from '@/icons/Icon';
import { SwipeViewer } from '@/plugins/carousel/SwipeViewer';
import { projectBySlug, PROJECTS } from './data';
import { fromVariant, PortfolioFrame } from './kit';

export default function ProjectPage() {
  const { slug } = useParams();
  const state = useLocation().state as { from?: string } | null;
  const back = fromVariant(state?.from);
  const p = projectBySlug(slug);
  if (!p) return <PortfolioFrame className="px-4 py-20"><EmptyState heading="h1" icon="images" title="This project does not exist" description="It may have been renamed." actions={<Link to={back.path} className={buttonClass()}>All projects</Link>} /></PortfolioFrame>;
  const next = PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length]!;
  return (
    <PortfolioFrame>
      <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <Link to={back.path} className="inline-flex items-center gap-1.5 text-sm text-link hover:underline"><Icon name="arrow-left" size={15} className="rtl:rotate-180" />All projects</Link>
        <h1 className="mt-5 text-4xl font-bold tracking-tight text-balance sm:text-5xl">{p.title}</h1>
        <p className="mt-4 text-xl text-fg-muted">{p.summary}</p>
        <dl className="my-8 grid grid-cols-2 gap-5 border-y border-border py-5 text-sm sm:grid-cols-4">{[['Client', p.client], ['Year', p.year], ['Role', p.role], ['Tools', p.tools.join(', ')]].map(([k, v]) => <div key={k}><dt className="text-fg-muted">{k}</dt><dd className="mt-0.5 font-medium">{v}</dd></div>)}</dl>
        <SwipeViewer key={p.slug} items={p.images} label={`Images of ${p.title}`} ratio="3 / 2" />
        <div id="work" className="mt-12 grid gap-10">
          <section><h2 className="text-2xl font-bold">The problem</h2><p className="mt-3 text-lg leading-relaxed">{p.problem}</p></section>
          <section><h2 className="text-2xl font-bold">What I did</h2><ol className="mt-4 grid gap-4">{p.process.map((s, i) => <li key={s} className="flex gap-4 text-lg"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-soft text-sm font-semibold text-primary-soft-fg">{i + 1}</span>{s}</li>)}</ol></section>
          <section><h2 className="text-2xl font-bold">What changed</h2><dl className="mt-4 grid gap-4 sm:grid-cols-3">{p.results.map(([v, l]) => <div key={l} className="flex flex-col-reverse justify-end rounded-card bg-surface-muted p-5"><dt className="text-fg-muted">{l}</dt><dd className="text-3xl font-bold">{v}</dd></div>)}</dl></section>
        </div>
        <Link to={`/portfolio/project/${next.slug}`} state={state} className="mt-14 flex items-center justify-between gap-4 rounded-card border border-border p-6 hover:border-primary"><span><span className="text-sm text-fg-muted">Next project</span><b className="block text-xl">{next.title}</b></span><Icon name="arrow-right" className="rtl:rotate-180" /></Link>
      </article>
    </PortfolioFrame>
  );
}
