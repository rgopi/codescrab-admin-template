import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Select } from '@/components/forms/Input';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { Accordion } from '@/components/navigation/Accordion';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

type Cycle = 'monthly' | 'yearly';
const PLANS = [
  { id: 'starter', name: 'Starter', price: 0, blurb: 'For a new store finding its feet.', cta: 'Start free', features: ['1 store, 100 products', 'UPI and card payments', 'Basic reports', 'Email support'] },
  { id: 'growth', name: 'Growth', price: 1499, blurb: 'For growing brands with a small team.', cta: 'Start 14-day trial', popular: true, features: ['Unlimited products', '5 team members', 'GST invoices and e-way bills', 'Coupons and campaigns', 'WhatsApp and chat support'] },
  { id: 'business', name: 'Business', price: 3999, blurb: 'For multi-warehouse operations.', cta: 'Start 14-day trial', features: ['Everything in Growth', '25 team members', 'Multiple warehouses', 'Roles and audit log', 'Priority support'] },
  { id: 'enterprise', name: 'Enterprise', price: -1, blurb: 'Custom limits, SSO and an account manager.', cta: 'Talk to sales', features: ['Everything in Business', 'Single sign-on', 'Custom integrations', '99.9% uptime SLA', 'Dedicated manager'] },
];
const ROWS: [string, (string | boolean)[]][] = [
  ['Stores', ['1', '1', '5', 'Custom']],
  ['Products', ['100', 'Unlimited', 'Unlimited', 'Unlimited']],
  ['Team members', ['1', '5', '25', 'Custom']],
  ['Transaction fee', ['2%', '1%', '0.5%', 'Custom']],
  ['GST invoices', [true, true, true, true]],
  ['Abandoned cart recovery', [false, true, true, true]],
  ['Multiple warehouses', [false, false, true, true]],
  ['Scheduled reports', [false, false, true, true]],
  ['API access', [false, true, true, true]],
  ['Audit log', [false, false, true, true]],
  ['Single sign-on', [false, false, false, true]],
  ['Support', ['Email', 'Chat', 'Priority', 'Dedicated manager']],
];
const FAQ = [
  { id: 'q1', title: 'Are prices inclusive of GST?', content: 'Prices are shown without GST. 18% GST is added at checkout, and you get a GST invoice for input tax credit.' },
  { id: 'q2', title: 'Can I change plans later?', content: 'Yes. Upgrades apply at once with a pro-rated charge. Downgrades apply from your next billing date.' },
  { id: 'q3', title: 'Which payment methods do you accept?', content: 'UPI AutoPay, credit and debit cards, and net banking. Yearly plans can also be paid by bank transfer.' },
  { id: 'q4', title: 'What happens when the trial ends?', content: 'You choose a plan, or the store moves to Starter. No data is deleted.' },
];
const Mark = ({ v }: { v: string | boolean }) =>
  typeof v === 'string' ? (
    <span className="text-fg">{v}</span>
  ) : (
    <>
      <Icon name={v ? 'check' : 'minus'} size={16} className={cn('inline', v ? 'text-success' : 'text-fg-subtle')} />
      <span className="sr-only">{v ? 'Included' : 'Not included'}</span>
    </>
  );
const inr = (v: number) => `₹${v.toLocaleString('en-IN')}`;

export default function PricingPage() {
  const toast = useToast();
  const [cycle, setCycle] = useState<Cycle>('yearly');
  const dialogs = useDialogs();
  const [view, setView] = useState<'cards' | 'list'>('cards');
  const [plan, setPlan] = useState('growth');
  const [contained, setContained] = useState(false);
  const [mobilePlan, setMobilePlan] = useState(1);
  const chosen = PLANS.find((p) => p.id === plan)!;
  const checkout = async (p: (typeof PLANS)[number]) => {
    const custom = p.price < 0;
    const ok = await dialogs.confirm({
      tone: 'primary',
      title: custom ? 'Ask for a quote' : `Choose ${p.name}`,
      message: custom ? 'In your project, open your contact form here.' : `${p.price ? `${inr(cycle === 'yearly' ? p.price * 10 : p.price)} per ${cycle === 'yearly' ? 'year' : 'month'}, plus GST.` : 'Free plan.'} This is a demo, so no order is placed and no payment is taken.`,
      confirmLabel: 'Finish demo',
    });
    if (ok) toast.success(custom ? 'Demo request finished' : `${p.name} chosen`, 'Demo only. Connect your checkout here.');
  };
  const price = (p: number) => (cycle === 'yearly' ? Math.round((p * 10) / 12) : p);
  return (
    <>
      <PageHeader title="Pricing" description="Plan cards, a compact list and a comparison table with monthly and yearly prices." breadcrumbs={[{ label: 'Pages' }, { label: 'Pricing' }]} />
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl">Pick the plan that fits today</h2>
          <p className="mt-3 text-fg-muted">Every plan includes a free SSL certificate, daily backups and Indian payment methods.</p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <SegmentedControl label="Billing cycle" value={cycle} onChange={setCycle} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} />
            <Badge tone="success">2 months free yearly</Badge>
            <SegmentedControl label="Plan style" value={view} onChange={setView} options={[{ value: 'cards', label: 'Cards', icon: 'grid' }, { value: 'list', label: 'Compact list', icon: 'list' }]} />
          </div>
          <p className="mt-3 text-sm text-fg-muted">Demo prices for a fictional product. The buttons do not start a real checkout.</p>
        </div>
        {view === 'list' && (
          <div className="mx-auto mt-10 max-w-3xl">
            <div role="radiogroup" aria-label="Plan" className="divide-y divide-border overflow-hidden rounded-card border border-border bg-surface">
              {PLANS.map((p) => (
                <label key={p.id} className={cn('flex cursor-pointer flex-wrap items-center gap-x-4 gap-y-1 p-4 has-focus-visible:outline-2 has-focus-visible:-outline-offset-2 has-focus-visible:outline-ring', plan === p.id ? 'bg-primary-soft' : 'hover:bg-surface-muted')}>
                  <input type="radio" name="plan" value={p.id} checked={plan === p.id} onChange={() => setPlan(p.id)} className="size-4 accent-primary" />
                  <span className="min-w-40 flex-1">
                    <span className="flex flex-wrap items-center gap-2 font-medium text-fg">{p.name}{p.popular && <Badge size="sm" variant="solid">Most popular</Badge>}</span>
                    <span className="block text-sm text-fg-muted">{p.blurb}</span>
                  </span>
                  <span className="ps-8 text-end sm:ps-0">
                    <span className="font-semibold tabular-nums text-fg">{p.price < 0 ? 'Custom' : inr(price(p.price))}</span>
                    {p.price >= 0 && <span className="text-sm text-fg-muted"> / month</span>}
                  </span>
                </label>
              ))}
            </div>
            <Button size="lg" block className="mt-4" onClick={() => void checkout(chosen)}>{chosen.price < 0 ? chosen.cta : `Continue with ${chosen.name}`}</Button>
          </div>
        )}
        <div hidden={view !== 'cards'} className={cn('mt-10 gap-6 sm:grid-cols-2 xl:grid-cols-4', view === 'cards' && 'grid')}>
          {PLANS.map((p) => (
            <section key={p.id} aria-labelledby={`plan-${p.id}`} className={cn('relative flex flex-col rounded-card border bg-surface p-6', p.popular ? 'border-primary shadow-lg ring-1 ring-primary' : 'border-border')}>
              {p.popular && <Badge tone="primary" className="absolute -top-3 start-6">Most popular</Badge>}
              <h3 id={`plan-${p.id}`} className="text-lg font-semibold text-fg">{p.name}</h3>
              <p className="mt-1 text-sm text-fg-muted">{p.blurb}</p>
              <p className="mt-5">
                {p.price < 0 ? (
                  <span className="text-3xl font-bold text-fg">Custom</span>
                ) : (
                  <>
                    <span className="text-4xl font-bold tabular-nums text-fg">{inr(price(p.price))}</span>
                    <span className="text-sm text-fg-muted"> / month</span>
                  </>
                )}
              </p>
              <p className="h-5 text-xs text-fg-muted">{p.price > 0 && cycle === 'yearly' ? `${inr(p.price * 10)} billed yearly` : p.price === 0 ? 'Free forever' : ''}</p>
              <ul className="mt-5 flex-1 space-y-2 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <Icon name="check" size={16} className="mt-0.5 shrink-0 text-success" />
                    <span className="text-fg">{f}</span>
                  </li>
                ))}
              </ul>
              <Button className="mt-6" block variant={p.popular ? 'solid' : 'outline'} tone={p.popular ? 'primary' : 'secondary'} onClick={() => void checkout(p)}>
                {p.cta}
              </Button>
            </section>
          ))}
        </div>

        <div className="mt-16 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold text-fg">Compare plans</h2>
          <div className="max-md:hidden">
            <SegmentedControl label="Table height" value={contained ? 'box' : 'page'} onChange={(v) => setContained(v === 'box')} options={[{ value: 'page', label: 'Full height' }, { value: 'box', label: 'Scroll in a box' }]} />
          </div>
        </div>
        {/* Phones: one plan at a time instead of five narrow columns. */}
        <div className="mt-4 md:hidden">
          <Select aria-label="Plan to show" value={String(mobilePlan)} onChange={(e) => setMobilePlan(Number(e.target.value))} options={PLANS.map((p, i) => ({ value: String(i), label: p.name }))} />
          <dl className="mt-3 divide-y divide-border rounded-card border border-border bg-surface text-sm">
            {ROWS.map(([label, vals]) => (
              <div key={label} className="flex justify-between gap-4 px-4 py-3">
                <dt className="text-fg-muted">{label}</dt>
                <dd className="text-end"><Mark v={vals[mobilePlan]!} /></dd>
              </div>
            ))}
          </dl>
        </div>
        <div tabIndex={contained ? 0 : undefined} role={contained ? 'region' : undefined} aria-label={contained ? 'Plan comparison, scrollable' : undefined} className={cn('mt-4 overflow-x-auto rounded-card border border-border bg-surface max-md:hidden', contained && 'max-h-80 overflow-y-auto')}>
          <table className="w-full min-w-[40rem] border-separate border-spacing-0 text-sm">
            <caption className="sr-only">Features of each plan</caption>
            <thead>
              <tr>
                <th scope="col" className="sticky start-0 top-0 z-20 border-b border-border bg-surface-muted px-4 py-3 text-start font-semibold text-fg">Feature</th>
                {PLANS.map((p) => (
                  <th key={p.id} scope="col" className={cn('sticky top-0 z-10 border-b border-border bg-surface-muted px-4 py-3 text-center font-semibold', p.popular ? 'text-link' : 'text-fg')}>{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, vals]) => (
                <tr key={label} className="[&>*]:border-b [&>*]:border-border last:[&>*]:border-b-0">
                  <th scope="row" className="sticky start-0 bg-surface px-4 py-3 text-start font-normal text-fg">{label}</th>
                  {vals.map((v, i) => (
                    <td key={i} className="px-4 py-3 text-center"><Mark v={v} /></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Alert tone="info" className="mt-6">Plans, limits and prices on this page are examples. Replace them with your own.</Alert>

        <h2 className="mt-16 text-xl font-semibold text-fg">Billing questions</h2>
        <Accordion className="mt-4" items={FAQ} />
      </div>
    </>
  );
}
