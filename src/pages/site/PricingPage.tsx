import { Fragment, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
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
  ['Products', ['100', 'Unlimited', 'Unlimited', 'Unlimited']],
  ['Team members', ['1', '5', '25', 'Custom']],
  ['Transaction fee', ['2%', '1%', '0.5%', 'Custom']],
  ['GST invoices', [true, true, true, true]],
  ['Abandoned cart recovery', [false, true, true, true]],
  ['Multiple warehouses', [false, false, true, true]],
  ['Audit log', [false, false, true, true]],
  ['Single sign-on', [false, false, false, true]],
];
const FAQ = [
  { id: 'q1', title: 'Are prices inclusive of GST?', content: 'Prices are shown without GST. 18% GST is added at checkout, and you get a GST invoice for input tax credit.' },
  { id: 'q2', title: 'Can I change plans later?', content: 'Yes. Upgrades apply at once with a pro-rated charge. Downgrades apply from your next billing date.' },
  { id: 'q3', title: 'Which payment methods do you accept?', content: 'UPI AutoPay, credit and debit cards, and net banking. Yearly plans can also be paid by bank transfer.' },
  { id: 'q4', title: 'What happens when the trial ends?', content: 'You choose a plan, or the store moves to Starter. No data is deleted.' },
];
const inr = (v: number) => `₹${v.toLocaleString('en-IN')}`;

export default function PricingPage() {
  const toast = useToast();
  const [cycle, setCycle] = useState<Cycle>('yearly');
  const price = (p: number) => (cycle === 'yearly' ? Math.round((p * 10) / 12) : p);
  return (
    <>
      <PageHeader title="Pricing" description="Simple plans that grow with your business." breadcrumbs={[{ label: 'Pages' }, { label: 'Pricing' }]} />
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight text-fg sm:text-4xl">Pick the plan that fits today</h2>
          <p className="mt-3 text-fg-muted">Every plan includes a free SSL certificate, daily backups and Indian payment methods.</p>
          <div className="mt-6 inline-flex items-center gap-3">
            <SegmentedControl label="Billing cycle" value={cycle} onChange={setCycle} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly' }]} />
            <Badge tone="success">2 months free yearly</Badge>
          </div>
        </div>
        <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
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
              <Button className="mt-6" block variant={p.popular ? 'solid' : 'outline'} tone={p.popular ? 'primary' : 'secondary'} onClick={() => toast.success(p.price < 0 ? 'Our team will call you' : `${p.name} plan selected`, p.price < 0 ? 'Within one working day.' : `${cycle === 'yearly' ? 'Yearly' : 'Monthly'} billing.`)}>
                {p.cta}
              </Button>
            </section>
          ))}
        </div>

        <h2 className="mt-16 text-xl font-semibold text-fg">Compare plans</h2>
        <div className="mt-4 overflow-x-auto rounded-card border border-border bg-surface">
          <table className="w-full min-w-[40rem] text-sm">
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="px-4 py-3 text-start font-semibold text-fg">Feature</th>
                {PLANS.map((p) => (
                  <th key={p.id} scope="col" className={cn('px-4 py-3 text-center font-semibold', p.popular ? 'text-primary' : 'text-fg')}>{p.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map(([label, vals]) => (
                <tr key={label} className="border-b border-border last:border-0">
                  <th scope="row" className="px-4 py-3 text-start font-normal text-fg">{label}</th>
                  {vals.map((v, i) => (
                    <td key={i} className="px-4 py-3 text-center">
                      {typeof v === 'string' ? (
                        <span className="text-fg">{v}</span>
                      ) : (
                        <Fragment>
                          <Icon name={v ? 'check' : 'minus'} size={16} className={cn('inline', v ? 'text-success' : 'text-fg-subtle')} />
                          <span className="sr-only">{v ? 'Included' : 'Not included'}</span>
                        </Fragment>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="mt-16 text-xl font-semibold text-fg">Billing questions</h2>
        <Accordion className="mt-4" items={FAQ} />
      </div>
    </>
  );
}
