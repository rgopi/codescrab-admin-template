import { useState } from 'react';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Avatar, Timeline } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

type Tone = 'primary' | 'success' | 'warning' | 'danger' | 'info';
const MILESTONES: { id: string; date: string; title: string; text: string; icon: string; tone: Tone; tag: string; by: string }[] = [
  { id: 'm1', date: 'Jan 2026', title: 'New year plan approved', text: 'Budget for three new categories and a second warehouse signed off.', icon: 'flag', tone: 'primary', tag: 'Planning', by: 'Gopi Ram' },
  { id: 'm2', date: 'Mar 2026', title: 'GST e-invoicing live', text: 'Every B2B invoice now gets an IRN and QR code automatically.', icon: 'file-text', tone: 'info', tag: 'Finance', by: 'Rohan Mehta' },
  { id: 'm3', date: 'May 2026', title: 'Chennai branch opened', text: 'Same-day delivery across Chennai and next-day across Tamil Nadu.', icon: 'building', tone: 'success', tag: 'Growth', by: 'Kabir Singh' },
  { id: 'm4', date: 'Jul 2026', title: 'Courier outage handled', text: 'A partner went down for 2 days; orders moved to backup couriers with no delays.', icon: 'alert-triangle', tone: 'warning', tag: 'Operations', by: 'Gopi Ram' },
  { id: 'm5', date: 'Sep 2026', title: 'Website redesign kick-off', text: 'Design sprint with customers from five cities.', icon: 'layout-top', tone: 'primary', tag: 'Product', by: 'Meera Iyer' },
  { id: 'm6', date: 'Oct 2026', title: 'Record Diwali week', text: '41,000 orders in seven days, 99.2% shipped on time.', icon: 'trending-up', tone: 'success', tag: 'Sales', by: 'Ishita Banerjee' },
  { id: 'm7', date: 'Dec 2026', title: 'Mobile app beta', text: 'Invite-only beta for 2,000 loyal customers.', icon: 'smartphone', tone: 'info', tag: 'Product', by: 'Arjun Nair' },
];

export default function TimelinePage() {
  const [layout, setLayout] = useState<'center' | 'left' | 'compact'>('center');
  return (
    <>
      <PageHeader title="Timeline" description="Milestones over the year, in three layouts you can reuse." breadcrumbs={[{ label: 'Pages' }, { label: 'Timeline' }]} />
      <div className="mb-6">
        <SegmentedControl label="Layout" value={layout} onChange={setLayout} options={[{ value: 'center', label: 'Alternating' }, { value: 'left', label: 'Cards' }, { value: 'compact', label: 'Compact' }]} />
      </div>
      {layout === 'compact' ? (
        <Card className="max-w-2xl">
          <Timeline events={MILESTONES.map((m) => ({ id: m.id, title: m.title, time: m.date, description: m.text, icon: m.icon, tone: m.tone }))} />
        </Card>
      ) : (
        <ol className={cn('relative', layout === 'center' ? 'md:mx-auto md:max-w-4xl' : 'max-w-3xl')}>
          <span aria-hidden="true" className={cn('absolute top-0 bottom-0 w-0.5 bg-border', layout === 'center' ? 'start-5 md:start-1/2 md:-ms-px' : 'start-5')} />
          {MILESTONES.map((m, i) => {
            const right = layout === 'center' && i % 2 === 1;
            return (
              <li key={m.id} className={cn('relative mb-8 flex items-start gap-4 last:mb-0', layout === 'center' && 'md:w-1/2', right && 'md:ms-auto md:ps-8', layout === 'center' && !right && 'md:flex-row-reverse md:pe-8 md:text-end')}>
                <span
                  className={cn(
                    'relative z-10 grid size-10 shrink-0 place-items-center rounded-full ring-4 ring-page',
                    { primary: 'bg-primary text-on-primary', success: 'bg-success text-on-primary', warning: 'bg-warning text-on-primary', danger: 'bg-danger text-on-primary', info: 'bg-info text-on-primary' }[m.tone],
                    layout === 'center' && (right ? 'md:absolute md:-start-5' : 'md:absolute md:-end-5'),
                  )}
                >
                  <Icon name={m.icon} size={18} />
                </span>
                <Card className="min-w-0 flex-1">
                  <div className={cn('flex flex-wrap items-center gap-2', layout === 'center' && !right && 'md:justify-end')}>
                    <span className="text-xs font-semibold uppercase text-fg-muted">{m.date}</span>
                    <Badge size="sm" tone={m.tone}>{m.tag}</Badge>
                  </div>
                  <h2 className="mt-1 font-semibold text-fg">{m.title}</h2>
                  <p className="mt-1 text-sm text-fg-muted">{m.text}</p>
                  <p className={cn('mt-3 flex items-center gap-2 text-xs text-fg-muted', layout === 'center' && !right && 'md:justify-end')}>
                    <Avatar name={m.by} size="xs" /> {m.by}
                  </p>
                </Card>
              </li>
            );
          })}
        </ol>
      )}
    </>
  );
}
