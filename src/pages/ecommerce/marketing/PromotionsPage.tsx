import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';
import { inrShort, num } from '../../dashboards/kit';

interface Promo {
  id: string;
  title: string;
  subtitle: string;
  placement: string;
  starts: string;
  ends: string;
  status: 'Live' | 'Scheduled' | 'Ended' | 'Draft';
  views: number;
  clicks: number;
  revenue: number;
  gradient: string;
  icon: string;
}

const GRADIENTS = [
  'from-primary to-accent',
  'from-warning to-danger',
  'from-success to-info',
  'from-info to-primary',
  'from-danger to-accent',
];

const INITIAL: Promo[] = [
  { id: 'pr1', title: 'Winter sale', subtitle: 'Up to 50% off jackets, shawls and blankets', placement: 'Home page hero', starts: '10 Dec', ends: '10 Jan', status: 'Live', views: 284000, clicks: 19400, revenue: 3820000, gradient: GRADIENTS[3]!, icon: 'snowflake' },
  { id: 'pr2', title: 'Kitchen days', subtitle: 'Cookware bundles from ₹999', placement: 'Category banner', starts: '15 Nov', ends: '31 Dec', status: 'Live', views: 96200, clicks: 5800, revenue: 1240000, gradient: GRADIENTS[2]!, icon: 'kitchen' },
  { id: 'pr3', title: 'New Year countdown', subtitle: 'Midnight deals every day this week', placement: 'Top bar', starts: '26 Dec', ends: '1 Jan', status: 'Scheduled', views: 0, clicks: 0, revenue: 0, gradient: GRADIENTS[0]!, icon: 'sparkles' },
  { id: 'pr4', title: 'Pongal specials', subtitle: 'Traditional wear and brass ware', placement: 'Home page hero', starts: '12 Jan', ends: '16 Jan', status: 'Draft', views: 0, clicks: 0, revenue: 0, gradient: GRADIENTS[1]!, icon: 'sun' },
  { id: 'pr5', title: 'Diwali dhamaka', subtitle: 'Gifts for everyone', placement: 'Home page hero', starts: '15 Oct', ends: '5 Nov', status: 'Ended', views: 612000, clicks: 48100, revenue: 9640000, gradient: GRADIENTS[4]!, icon: 'gift' },
];
const TONE = { Live: 'success', Scheduled: 'info', Ended: 'secondary', Draft: 'warning' } as const;

/** Banners and sale events shown in the storefront. */
export default function PromotionsPage() {
  const toast = useToast();
  const [promos, setPromos] = useState(INITIAL);
  const [editing, setEditing] = useState<Promo | null>(null);
  const [error, setError] = useState('');
  const isNew = editing ? !promos.some((p) => p.id === editing.id) : false;

  const save = () => {
    if (!editing!.title.trim()) return setError('Enter a headline.');
    setPromos((ps) => (isNew ? [editing!, ...ps] : ps.map((p) => (p.id === editing!.id ? editing! : p))));
    toast.success(isNew ? 'Promotion created' : 'Promotion saved');
    setEditing(null);
  };

  return (
    <>
      <PageHeader
        title="Promotions"
        description="Sale events and banners in your store, with their results."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Marketing' }, { label: 'Promotions' }]}
        actions={
          <Button
            icon="plus"
            onClick={() => {
              setError('');
              setEditing({ id: `pr${Date.now()}`, title: '', subtitle: '', placement: 'Home page hero', starts: '', ends: '', status: 'Draft', views: 0, clicks: 0, revenue: 0, gradient: GRADIENTS[0]!, icon: 'megaphone' });
            }}
          >
            New promotion
          </Button>
        }
      />
      <ul className="grid gap-6 md:grid-cols-2 2xl:grid-cols-3">
        {promos.map((p) => {
          const ctr = p.views ? (p.clicks / p.views) * 100 : 0;
          return (
            <li key={p.id}>
              <Card flush className="h-full overflow-hidden">
                <div className={cn('relative flex min-h-36 flex-col justify-end bg-gradient-to-br p-5 text-white', p.gradient)}>
                  <Icon name={p.icon} size={64} className="absolute end-4 top-4 opacity-25" />
                  <Badge tone={TONE[p.status]} variant="solid" className="absolute start-4 top-4">
                    {p.status}
                  </Badge>
                  <p className="text-xl font-bold drop-shadow-sm">{p.title}</p>
                  <p className="text-sm opacity-90">{p.subtitle}</p>
                </div>
                <div className="p-5">
                  <p className="flex items-center justify-between text-sm text-fg-muted">
                    <span className="inline-flex items-center gap-1">
                      <Icon name="layout-top" size={15} /> {p.placement}
                    </span>
                    <span>
                      {p.starts || '—'} to {p.ends || '—'}
                    </span>
                  </p>
                  <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
                    {[
                      ['Views', num(p.views)],
                      ['Clicks', num(p.clicks)],
                      ['Revenue', inrShort(p.revenue)],
                    ].map(([l, v]) => (
                      <div key={l} className="rounded-lg bg-surface-muted p-2">
                        <dt className="text-xs text-fg-muted">{l}</dt>
                        <dd className="font-semibold text-fg tabular-nums">{v}</dd>
                      </div>
                    ))}
                  </dl>
                  {p.views > 0 && <Progress className="mt-4" value={ctr} max={10} label="Click-through rate" showValue={false} size="sm" />}
                  {p.views > 0 && <p className="mt-1 text-xs text-fg-muted">{ctr.toFixed(1)}% of viewers clicked</p>}
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" tone="secondary" icon="edit" onClick={() => { setError(''); setEditing({ ...p }); }}>
                      Edit
                    </Button>
                    {p.status === 'Live' ? (
                      <Button size="sm" variant="ghost" icon="pause" onClick={() => { setPromos((ps) => ps.map((x) => (x.id === p.id ? { ...x, status: 'Ended' } : x))); toast.success('Promotion ended'); }}>
                        End now
                      </Button>
                    ) : p.status !== 'Ended' ? (
                      <Button size="sm" variant="ghost" icon="play" onClick={() => { setPromos((ps) => ps.map((x) => (x.id === p.id ? { ...x, status: 'Live' } : x))); toast.success('Promotion is live'); }}>
                        Go live
                      </Button>
                    ) : null}
                  </div>
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
      <Modal
        open={!!editing}
        onClose={() => setEditing(null)}
        size="lg"
        title={isNew ? 'New promotion' : 'Edit promotion'}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button onClick={save}>{isNew ? 'Create' : 'Save'}</Button>
          </>
        }
      >
        {editing && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className={cn('relative flex min-h-28 flex-col justify-end rounded-card bg-gradient-to-br p-4 text-white sm:col-span-2', editing.gradient)} aria-label="Preview">
              <p className="text-lg font-bold">{editing.title || 'Headline'}</p>
              <p className="text-sm opacity-90">{editing.subtitle || 'Supporting line'}</p>
            </div>
            <Field label="Headline" required error={error}>
              <Input value={editing.title} invalid={!!error} onChange={(e) => { setEditing({ ...editing, title: e.target.value }); setError(''); }} />
            </Field>
            <Field label="Placement">
              <Select value={editing.placement} onChange={(e) => setEditing({ ...editing, placement: e.target.value })}>
                {['Home page hero', 'Top bar', 'Category banner', 'Checkout', 'App pop-up'].map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </Select>
            </Field>
            <Field label="Supporting line" className="sm:col-span-2">
              <Textarea rows={2} value={editing.subtitle} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
            </Field>
            <Field label="Starts">
              <Input value={editing.starts} onChange={(e) => setEditing({ ...editing, starts: e.target.value })} placeholder="26 Dec" />
            </Field>
            <Field label="Ends">
              <Input value={editing.ends} onChange={(e) => setEditing({ ...editing, ends: e.target.value })} placeholder="1 Jan" />
            </Field>
            <fieldset className="sm:col-span-2">
              <legend className="mb-2 text-sm font-medium text-fg">Colours</legend>
              <div className="flex gap-2">
                {GRADIENTS.map((g, i) => (
                  <button
                    key={g}
                    type="button"
                    aria-label={`Colour ${i + 1}`}
                    aria-pressed={editing.gradient === g}
                    onClick={() => setEditing({ ...editing, gradient: g })}
                    className={cn('size-9 rounded-full bg-gradient-to-br ring-offset-2 ring-offset-surface', g, editing.gradient === g && 'ring-2 ring-primary')}
                  />
                ))}
              </div>
            </fieldset>
          </div>
        )}
      </Modal>
    </>
  );
}
