import { useState, type ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { FilterPills } from '@/components/buttons/FilterPills';
import { Badge } from '@/components/feedback/Feedback';
import { Field } from '@/components/forms/Field';
import { Input, Textarea } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { ModeToggle } from '@/components/theme/ModeToggle';
import { cn } from '@/utilities/cn';
import { CATEGORIES, type PortfolioProject } from './data';

export const VARIANTS = [
  { path: '/portfolio/classic', label: 'Classic' },
  { path: '/portfolio/creative', label: 'Creative' },
  { path: '/portfolio/case-studies', label: 'Case studies' },
  { path: '/portfolio/minimal', label: 'Minimal' },
];
/** The layout the visitor came from, so a project page can lead back to it. */
export const fromVariant = (from: unknown) => VARIANTS.find((v) => v.path === from) ?? VARIANTS[0]!;

/** Page frame with a bar to switch between the four layouts. Remove the bar on your own site. */
export function PortfolioFrame({ children, className }: { children: ReactNode; className?: string }) {
  const { pathname } = useLocation();
  return (
    <div className="min-h-screen bg-surface text-fg">
      <a href="#work" className="fixed start-3 top-3 z-[70] -translate-y-20 rounded-control bg-primary px-4 py-2 text-sm font-medium text-on-primary focus:translate-y-0">Skip to the work</a>
      <div className="border-b border-border bg-surface-muted">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-5 gap-y-1 px-4 py-2 text-sm sm:px-6">
          <nav aria-label="Portfolio layouts" className="flex flex-wrap gap-1">
            {VARIANTS.map((v) => <Link key={v.path} to={v.path} aria-current={pathname === v.path ? 'page' : undefined} className={cn('rounded-control px-2.5 py-1', pathname === v.path ? 'bg-primary text-on-primary' : 'text-fg-muted hover:text-fg')}>{v.label}</Link>)}
          </nav>
          <span className="ms-auto flex items-center gap-3"><ModeToggle showLabels={false} /><Link to="/dashboards/default" className="text-link hover:underline">Admin</Link></span>
        </div>
      </div>
      <main className={className}>{children}</main>
    </div>
  );
}

export function CategoryFilter({ value, onChange, className }: { value: string; onChange: (v: string) => void; className?: string }) {
  return <FilterPills label="Kind of work" options={['All', ...CATEGORIES]} value={value} onChange={onChange} className={className} />;
}

/** Picture that falls back to a plain tile with the title when it cannot be loaded. */
export function Cover({ project, className, eager }: { project: PortfolioProject; className?: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);
  const img = project.images[0];
  return failed || !img ? <span className={cn('grid place-items-center bg-surface-muted p-6 text-center text-fg-muted', className)}>{project.title}</span> : <img src={img.src} alt={img.alt} loading={eager ? undefined : 'lazy'} onError={() => setFailed(true)} className={cn('object-cover', className)} />;
}

/** Links to a project and remembers which layout to go back to. */
export function ProjectLink({ project, className, children }: { project: PortfolioProject; className?: string; children: ReactNode }) {
  const { pathname } = useLocation();
  return <Link to={`/portfolio/project/${project.slug}`} state={{ from: pathname }} className={className}>{children}</Link>;
}

export function ProjectCard({ project }: { project: PortfolioProject }) {
  return (
    <article className="group relative overflow-hidden rounded-card border border-border bg-surface">
      <Cover project={project} className="aspect-[3/2] w-full" />
      <div className="p-5">
        <Badge size="sm" tone="secondary">{project.category}</Badge>
        <h3 className="mt-2 text-lg font-semibold text-fg"><ProjectLink project={project} className="group-hover:text-link after:absolute after:inset-0">{project.title}</ProjectLink></h3>
        <p className="mt-1 text-sm text-fg-muted">{project.summary}</p>
      </div>
    </article>
  );
}

export function ContactForm() {
  const [sent, setSent] = useState(false);
  const form = useForm({ name: '', email: '', message: '' }, { name: [rules.required('Enter your name.')], email: [rules.required('Enter your email address.'), rules.email()], message: [rules.required('Write a short message.')] });
  if (sent) return <p role="status" className="rounded-card bg-success-soft p-5 text-success-soft-fg">Thank you. This demo form does not send anything, so connect it to your own address first.</p>;
  return (
    <form noValidate className="grid gap-4" onSubmit={form.handleSubmit(() => setSent(true))}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required error={form.error('name')}><Input {...form.bind('name')} autoComplete="name" /></Field>
        <Field label="Email" required error={form.error('email')}><Input {...form.bind('email')} type="email" autoComplete="email" /></Field>
      </div>
      <Field label="Message" required error={form.error('message')}><Textarea {...form.bind('message')} rows={4} /></Field>
      <div><Button type="submit">Send message</Button></div>
    </form>
  );
}
