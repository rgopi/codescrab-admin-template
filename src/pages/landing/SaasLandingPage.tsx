import { useState } from 'react';
import { Link } from 'react-router-dom';
import { buttonClass } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { ReviewCard, type Review } from '@/components/data/Reviews';
import { Badge, Progress } from '@/components/feedback/Feedback';
import { Accordion } from '@/components/navigation/Accordion';
import { Icon } from '@/icons/Icon';
import { Sparkline } from '@/plugins/charts/Charts';
import { cn } from '@/utilities/cn';
import { FactRow, FeatureGrid, LandingFrame, LandingSection } from './kit';

const PLANS = [
  { name: 'Solo', price: 0, text: 'For one person and one project.', items: ['1 workspace', 'Task board', '7-day history'] },
  { name: 'Team', price: 799, text: 'For teams that plan together.', items: ['Unlimited workspaces', 'Reports and exports', 'Shared calendars', 'Email support'], best: true },
  { name: 'Company', price: 2499, text: 'For several teams under one roof.', items: ['Everything in Team', 'Roles and permissions', 'Audit log', 'Priority support'] },
];
const QUOTES: Review[] = [
  { id: 'q1', author: 'Meera Iyer', rating: 5, title: '', body: 'Our Monday meeting went from an hour to fifteen minutes.', date: '2026-11-02', subject: 'Design lead' },
  { id: 'q2', author: 'Rohan Mehta', rating: 5, title: '', body: 'I can see what is late before a customer tells me.', date: '2026-10-18', subject: 'Operations manager' },
  { id: 'q3', author: 'Ananya Rao', rating: 4, title: '', body: 'New people find their way around on the first day.', date: '2026-09-24', subject: 'People partner' },
];

export default function SaasLandingPage() {
  const [cycle, setCycle] = useState<'monthly' | 'yearly'>('monthly');
  return (
    <LandingFrame
      brand={{ name: 'Tidyboard', icon: 'layers' }}
      links={[{ id: 'features', label: 'Features', href: '#features' }, { id: 'reviews', label: 'Reviews', href: '#reviews' }, { id: 'plans', label: 'Plans', href: '#plans' }, { id: 'questions', label: 'Questions', href: '#questions' }]}
      actions={<a href="#plans" className={buttonClass({ size: 'sm' })}>Start free</a>}
      footer={[
        { title: 'Product', links: [['Features', '#features'], ['Plans', '#plans'], ['Questions', '#questions']] },
        { title: 'Company', links: [['About', '/pages/about'], ['Contact', '/landing/contact']] },
        { title: 'Legal', links: [['License', '/legal/license'], ['Notices', '/legal/third-party']] },
      ]}
    >
      <section className="px-6 pt-16 pb-12 sm:pt-24">
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">Know what your team is doing without asking</h1>
            <p className="mt-6 max-w-xl text-lg text-fg-muted">Tidyboard keeps tasks, dates and owners in one place, and shows what needs attention today.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#plans" className={buttonClass({ size: 'lg' })}>Start free</a>
              <a href="#features" className={buttonClass({ size: 'lg', variant: 'outline', tone: 'secondary' })}>See how it works</a>
            </div>
            <p className="mt-4 text-sm text-fg-muted">Fictional product, used as sample content.</p>
          </div>
          <div aria-hidden="true" className="rounded-2xl border border-border bg-page p-4 shadow-popover sm:p-6">
            <div className="flex items-center justify-between"><p className="font-semibold">This week</p><Badge tone="success">On track</Badge></div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-card border border-border bg-surface p-4"><p className="text-sm text-fg-muted">Finished</p><p className="text-2xl font-bold">34</p><Sparkline data={[4, 6, 5, 8, 7, 9, 12]} width={130} className="max-w-full" label="Finished tasks" /></div>
              <div className="rounded-card border border-border bg-surface p-4"><p className="text-sm text-fg-muted">Late</p><p className="text-2xl font-bold">2</p><Sparkline data={[6, 5, 5, 4, 3, 3, 2]} width={130} className="max-w-full" color="var(--color-danger)" label="Late tasks" /></div>
            </div>
            <ul className="mt-3 space-y-3 rounded-card border border-border bg-surface p-4 text-sm">
              {([['New website', 72], ['Supplier list', 45], ['Year-end sale', 90]] as const).map(([n, v]) => <li key={n}><p className="mb-1.5 flex justify-between"><span>{n}</span><span className="text-fg-muted">{v}%</span></p><Progress value={v} size="sm" hideLabel label={n} /></li>)}
            </ul>
          </div>
        </div>
      </section>
      <LandingSection id="features" title="Less chasing, more finishing" intro="Three habits that good teams share, built into one tool." tone="muted">
        <FeatureGrid
          items={[
            { icon: 'layout-columns', title: 'One board for everyone', text: 'Move work from idea to done. Each card has an owner and a date.' },
            { icon: 'bell', title: 'Quiet reminders', text: 'People hear about a task when it changes or is due, and not before.' },
            { icon: 'chart-line', title: 'Reports that write themselves', text: 'The weekly summary is ready every Friday, with no spreadsheet.' },
            { icon: 'lock', title: 'Private by default', text: 'Only people you invite can open a workspace.' },
            { icon: 'smartphone', title: 'Works on a phone', text: 'Tick off a task from the shop floor or the train.' },
            { icon: 'download', title: 'Your data stays yours', text: 'Export every task as CSV whenever you want.' },
          ]}
        />
      </LandingSection>
      <LandingSection tone="primary"><FactRow items={[['4,200', 'sample teams'], ['31', 'cities'], ['15 min', 'average setup'], ['4.8 / 5', 'sample rating']]} /></LandingSection>
      <LandingSection id="reviews" title="What teams say"><div className="grid gap-6 md:grid-cols-3">{QUOTES.map((r) => <ReviewCard key={r.id} variant="quote" review={r} />)}</div></LandingSection>
      <LandingSection id="plans" title="Plans" intro="Start free. Change or stop at any time." tone="muted" center>
        <div className="mb-8 flex justify-center"><SegmentedControl label="Billing" value={cycle} onChange={setCycle} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly, 2 months free' }]} /></div>
        <div className="grid gap-6 md:grid-cols-3">
          {PLANS.map((p) => (
            <div key={p.name} className={cn('flex flex-col rounded-card border bg-surface p-6', p.best ? 'border-primary ring-1 ring-primary' : 'border-border')}>
              <h3 className="flex items-center justify-between text-lg font-semibold">{p.name}{p.best && <Badge>Recommended</Badge>}</h3>
              <p className="mt-1 text-sm text-fg-muted">{p.text}</p>
              <p className="mt-5 text-4xl font-bold">₹{(cycle === 'yearly' ? p.price * 10 : p.price).toLocaleString('en-IN')}<span className="text-base font-normal text-fg-muted"> / {cycle === 'yearly' ? 'year' : 'month'}</span></p>
              <ul className="mt-5 flex-1 space-y-2">{p.items.map((i) => <li key={i} className="flex gap-2"><Icon name="check" size={18} className="mt-0.5 shrink-0 text-success" />{i}</li>)}</ul>
              <a href="#contact" className={cn(buttonClass({ variant: p.best ? 'solid' : 'outline', tone: p.best ? 'primary' : 'secondary' }), 'mt-6')}>Choose {p.name}</a>
            </div>
          ))}
        </div>
      </LandingSection>
      <LandingSection id="questions" title="Questions" className="[&>div]:max-w-3xl">
        <Accordion items={[{ id: '1', title: 'Is there a free plan?', content: 'Yes. Solo is free for one person and has no end date.' }, { id: '2', title: 'Can I bring my tasks from a spreadsheet?', content: 'Yes. Import a CSV file and match its columns to the task fields.' }, { id: '3', title: 'What happens when I cancel?', content: 'Your workspace becomes read-only for 30 days so you can export it.' }]} />
      </LandingSection>
      <LandingSection id="contact" tone="muted" center title="Plan your next week in ten minutes" intro="This is a demo page, so the button opens the sample contact page.">
        <p className="text-center"><Link to="/landing/contact" className={buttonClass({ size: 'lg' })}>Talk to us</Link></p>
      </LandingSection>
    </LandingFrame>
  );
}
