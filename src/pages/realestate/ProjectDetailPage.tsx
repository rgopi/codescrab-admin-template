import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { buttonClass } from '@/components/buttons/Button';
import { FilterPills } from '@/components/buttons/FilterPills';
import { Card } from '@/components/cards/Card';
import { Badge, EmptyState, Progress } from '@/components/feedback/Feedback';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { SwipeViewer } from '@/plugins/carousel/SwipeViewer';
import { cn } from '@/utilities/cn';
import { newId } from '@/utilities/store';
import { inr, inrShort } from '../dashboards/kit';
import { InfoList } from '../ecommerce/shared';
import { buildingBy, fromPrice, planImage, projectEnquiries, STATUS_TONE } from './data';

export default function ProjectDetailPage() {
  const { slug } = useParams();
  const b = buildingBy(slug);
  const [plan, setPlan] = useState('');
  if (!b) return <EmptyState heading="h1" icon="building" title="This project does not exist" description="It may have been removed." actions={<Link to="/real-estate/projects" className={buttonClass()}>All projects</Link>} />;
  const p = b.plans.find((x) => x.name === plan) ?? b.plans[0]!;
  const soldOut = b.status === 'Sold out';
  return (
    <>
      <PageHeader title={b.name} description={`${b.area}, ${b.city}`} breadcrumbs={[{ label: 'Building projects', to: '/real-estate/projects' }, { label: b.name }]} actions={<Badge tone={STATUS_TONE[b.status]} dot>{b.status}</Badge>} />
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="grid min-w-0 gap-6">
          <Card><SwipeViewer items={b.images} label={`Images of ${b.name}`} ratio="16 / 9" /><p className="mt-5 text-lg text-fg">{b.summary}</p></Card>
          <Card title="Floor plans" subtitle="Simple drawings that stand in for the real plans">
            {b.plans.length > 1 && <FilterPills label="Plan" className="mb-5" value={p.name} onChange={setPlan} options={b.plans.map((x) => x.name)} />}
            <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]"><img src={planImage(p)} alt={`Plan of ${p.name}: ${p.rooms.join(', ')}`} className="w-full rounded-control border border-border" /><InfoList items={[['Plan', p.name], ['Area', `${p.area.toLocaleString('en-IN')} sq ft`], ['Price', inr(p.price)], ['For each sq ft', inr(Math.round(p.price / p.area))]]} /></div>
          </Card>
          <Card title="Amenities"><ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{b.amenities.map(([icon, label]) => <li key={label} className="flex items-center gap-3 text-fg"><Icon name={icon} className="text-link" />{label}</li>)}</ul></Card>
          <Card title="Building work">
            <Progress label="Finished" value={b.progress} showValue />
            <ol className="mt-6 grid gap-4 sm:grid-cols-5">{b.timeline.map((t) => <li key={t.title} className={cn('border-t-4 pt-3', t.done ? 'border-success' : 'border-border')}><span className="flex items-center gap-1.5 text-sm font-medium text-fg">{t.done && <Icon name="check" size={15} className="text-success-soft-fg" />}{t.title}</span><span className="text-xs text-fg-muted">{t.when}</span></li>)}</ol>
          </Card>
        </div>
        <aside className="grid gap-6 xl:sticky xl:top-20" aria-label="Price and enquiry">
          <Card><p className="text-sm text-fg-muted">From</p><p className="text-3xl font-bold text-fg">{inrShort(fromPrice(b))}</p><InfoList className="mt-4" items={[['Type', b.type], ['Total', b.units], [b.status === 'Upcoming' ? 'Planned' : 'Still free', b.units - b.sold]]} /></Card>
          <Card title={soldOut ? 'Ask about resales' : 'Ask about this project'}><EnquiryForm key={b.slug} message={soldOut ? `Please tell me if a home in ${b.name} is for sale again.` : `I am interested in ${b.name}. Please send me more details.`} onSend={async (e) => { await new Promise((r) => setTimeout(r, 700)); projectEnquiries.set((l) => [{ ...e, id: newId('pe'), project: b.slug, at: new Date().toISOString() }, ...l]); }} /></Card>
        </aside>
      </div>
    </>
  );
}
