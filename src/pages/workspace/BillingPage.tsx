import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Alert, Badge, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { ChoiceGroup, Radio } from '@/components/forms/Choice';
import { Modal } from '@/components/modals/Modal';
import { Logo } from '@/components/navigation/Logo';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { DataTable } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { audit } from '@/services/audit';
import { currentUser } from '@/services/session';
import { cn } from '@/utilities/cn';
import { createStore, useStore } from '@/utilities/store';
import { day, fmt, isoDate, dayOffset } from '../business/data';
import { inr } from '../dashboards/kit';
import { InfoList } from '../ecommerce/shared';
import { SELLER } from '../ecommerce/sales/InvoicesPage';
import { changeCost, type Cycle } from './proration';

const PLANS = [
  { id: 'starter', name: 'Starter', price: 0, features: ['1 store', '100 products', '1 team member'], limits: [100, 1, 2] },
  { id: 'growth', name: 'Growth', price: 1499, features: ['1 store', 'Unlimited products', '5 team members', 'Coupons and campaigns'], limits: [Infinity, 5, 20] },
  { id: 'business', name: 'Business', price: 3999, features: ['5 stores', 'Unlimited products', '25 team members', 'Roles and audit log'], limits: [Infinity, 25, 100] },
] as const;
const planById = (id: string) => PLANS.find((p) => p.id === id)!;
const USED = [30, 4, 11.4];
const USAGE = ['Products', 'Team members', 'Storage in GB'];
const START = -12;
const LENGTH: Record<Cycle, number> = { monthly: 30, yearly: 365 };
interface Subscription {
  plan: string;
  cycle: Cycle;
  /** Stops at the end of the period. */
  ending: boolean;
  method: string;
}
const subscription = createStore<Subscription>({ plan: 'growth', cycle: 'monthly', ending: false, method: 'UPI' }, {
  key: 'codescrab:subscription',
  read: (v) => { const s = v as Subscription; return s && PLANS.some((p) => p.id === s.plan) && (s.cycle === 'monthly' || s.cycle === 'yearly') ? s : undefined; },
});
const METHODS = [['UPI', 'yourbusiness@bank'], ['Card', 'Card ending in 4242'], ['Bank transfer', 'Pay each invoice yourself']] as const;
const priceOf = (id: string, cycle: Cycle) => planById(id).price * (cycle === 'yearly' ? 10 : 1);
interface Invoice {
  id: string;
  date: string;
  plan: string;
  amount: number;
}
const INVOICES: Invoice[] = Array.from({ length: 8 }, (_, i) => ({ id: `SUB-${2048 - i}`, date: isoDate(day(START - i * 30)), plan: i < 5 ? 'Growth' : 'Starter plus', amount: i < 5 ? 1499 : 799 }));
const GST = 0.18;

export default function BillingPage() {
  const sub = useStore(subscription);
  const toast = useToast();
  const dialogs = useDialogs();
  const [cycle, setCycle] = useState<Cycle>(sub.cycle);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [paying, setPaying] = useState(false);
  const plan = planById(sub.plan);
  const left = LENGTH[sub.cycle] + START;
  const renews = fmt(day(left));
  const set = (p: Partial<Subscription>) => subscription.set((s) => ({ ...s, ...p }));
  const choose = async (id: string) => {
    const next = planById(id);
    const over = next.limits.map((l, i) => (USED[i]! > l ? `${USAGE[i]!.toLowerCase()} (${USED[i]} used, ${l} allowed)` : '')).filter(Boolean);
    if (over.length) return void dialogs.alert({ title: `${next.name} is too small`, message: `You use more than it allows: ${over.join(', ')}.`, tone: 'warning' });
    const c = changeCost(priceOf(sub.plan, sub.cycle), priceOf(id, cycle), left, LENGTH[sub.cycle]);
    const ok = await dialogs.confirm({
      title: `Change to ${next.name}?`,
      message: `${inr(c.credit)} for the ${left} days you have left is taken off. ${c.due ? `You pay ${inr(c.due)} plus GST today.` : `${inr(c.carry)} stays as credit for later invoices.`} This demo takes no payment.`,
      confirmLabel: 'Change plan', tone: 'info',
    });
    if (!ok) return;
    audit('Billing', 'Changed the plan', next.name, { level: 'warning', changes: [['Plan', plan.name, next.name], ['Billing', sub.cycle, cycle]] });
    set({ plan: id, cycle, ending: false });
    toast.success(`You are on ${next.name}`);
  };
  return (
    <>
      <PageHeader title="Subscription and billing" description="Your plan, what you use and your invoices." />
      {sub.ending && <Alert tone="warning" className="mb-6" title={`Your plan ends on ${renews}`} actions={<Button size="sm" variant="outline" onClick={() => { set({ ending: false }); toast.success('Your plan continues'); }}>Keep my plan</Button>}>You can use everything until then.</Alert>}
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-3">
        <Card title="Current plan" className="lg:col-span-1" actions={<Badge tone={sub.ending ? 'warning' : 'success'}>{sub.ending ? 'Ending' : 'Active'}</Badge>}>
          <p className="text-2xl font-bold text-fg">{plan.name}</p>
          <p className="mt-1 text-fg-muted">{inr(priceOf(sub.plan, sub.cycle))} each {sub.cycle === 'yearly' ? 'year' : 'month'}, plus GST</p>
          <InfoList className="mt-5 border-t border-border pt-4" items={[[sub.ending ? 'Ends' : 'Renews', renews], ['Pay with', sub.method]]} />
          <div className="mt-5 flex flex-wrap gap-2">
            <Button size="sm" variant="outline" icon="credit-card" onClick={() => setPaying(true)}>Payment method</Button>
            {!sub.ending && plan.price > 0 && <Button size="sm" variant="ghost" tone="danger" onClick={async () => { if (!(await dialogs.confirm({ title: 'Cancel your plan?', message: `You keep ${plan.name} until ${renews}. Your data stays.`, confirmLabel: 'Cancel plan', cancelLabel: 'Keep plan', tone: 'warning' }))) return; set({ ending: true }); audit('Billing', 'Cancelled the plan', plan.name, { level: 'danger' }); }}>Cancel plan</Button>}
          </div>
        </Card>
        <Card title="What you use" className="lg:col-span-2">
          <div className="grid gap-5">
            {USAGE.map((u, i) => {
              const max = plan.limits[i]!;
              const part = max === Infinity ? 0 : (USED[i]! / max) * 100;
              return <div key={u}><p className="mb-1.5 flex justify-between text-sm"><span className="font-medium text-fg">{u}</span><span className="text-fg-muted">{USED[i]} of {max === Infinity ? 'unlimited' : max}</span></p><Progress value={part} label={u} hideLabel size="sm" tone={part >= 90 ? 'danger' : part >= 75 ? 'warning' : 'primary'} /></div>;
            })}
          </div>
        </Card>
      </div>
      <div className="mt-8 mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold text-fg">Plans</h2><SegmentedControl label="Billing period" value={cycle} onChange={setCycle} options={[{ value: 'monthly', label: 'Monthly' }, { value: 'yearly', label: 'Yearly, 2 months free' }]} /></div>
      <div className="grid gap-4 md:grid-cols-3">
        {PLANS.map((p) => {
          const now = p.id === sub.plan && (cycle === sub.cycle || !p.price);
          return (
            <section key={p.id} aria-label={p.name} className={cn('flex flex-col rounded-card border bg-surface p-5', p.id === sub.plan ? 'border-primary' : 'border-border')}>
              <h3 className="font-semibold text-fg">{p.name}</h3>
              <p className="mt-2"><span className="text-2xl font-bold text-fg">{inr(priceOf(p.id, cycle))}</span> <span className="text-sm text-fg-muted">each {cycle === 'yearly' ? 'year' : 'month'}</span></p>
              <ul className="my-5 grid gap-2 text-sm text-fg-muted">{p.features.map((f) => <li key={f} className="flex gap-2"><Icon name="check" size={16} className="mt-0.5 text-success" />{f}</li>)}</ul>
              <Button block className="mt-auto" variant={now ? 'outline' : 'solid'} disabled={now} onClick={() => void choose(p.id)}>{now ? 'Your plan' : p.id === sub.plan ? `Pay ${cycle}` : `Change to ${p.name}`}</Button>
            </section>
          );
        })}
      </div>
      <h2 className="mt-8 mb-4 text-lg font-semibold text-fg">Invoices</h2>
      <DataTable
        data={INVOICES}
        rowKey={(i) => i.id}
        exportFileName="subscription-invoices"
        onRowClick={setInvoice}
        columns={[
          { key: 'id', header: 'Invoice', cell: (i) => <span className="font-medium text-fg">{i.id}</span> },
          { key: 'date', header: 'Date', sortable: true, cell: (i) => fmt(day(dayOffset(i.date))) },
          { key: 'plan', header: 'Plan' },
          { key: 'amount', header: 'Amount with GST', align: 'end', sortable: true, accessor: (i) => Math.round(i.amount * (1 + GST) * 100) / 100, cell: (i) => inr(i.amount * (1 + GST), 2) },
          { key: 'status', header: 'Status', accessor: () => 'Paid', cell: () => <Badge tone="success" dot>Paid</Badge> },
        ]}
      />
      <Modal open={paying} onClose={() => setPaying(false)} title="Payment method" footer={<Button onClick={() => setPaying(false)}>Done</Button>}>
        <ChoiceGroup legend="Pay with">{METHODS.map(([m, text]) => <Radio key={m} name="method" label={m} description={text} checked={sub.method === m} onChange={() => { audit('Billing', 'Changed the payment method', m, { changes: [['Pay with', sub.method, m]] }); set({ method: m }); }} />)}</ChoiceGroup>
        <p className="mt-4 text-sm text-fg-muted">Card numbers belong on the page of your payment provider, never in your own form.</p>
      </Modal>
      <Modal open={!!invoice} onClose={() => setInvoice(null)} title={invoice?.id ?? ''} footer={<Button icon="printer" onClick={() => window.print()}>Print</Button>}>
        {invoice && (
          <article className="print-area text-sm text-fg" aria-label={`Invoice ${invoice.id}`}>
            <header className="flex justify-between border-b border-border pb-4"><Logo /><div className="text-end"><p className="font-bold">Tax invoice</p><p className="text-fg-muted">{invoice.id}</p></div></header>
            <InfoList className="border-b border-border py-4" items={[['Billed to', SELLER.name], ['Contact', currentUser.email], ['Date', fmt(day(dayOffset(invoice.date)))]]} />
            <InfoList className="pt-4" items={[[`${invoice.plan} plan, one month`, inr(invoice.amount, 2)], ['GST 18%', inr(invoice.amount * GST, 2)], [<strong key="t">Total</strong>, <strong key="v">{inr(invoice.amount * (1 + GST), 2)}</strong>]]} />
          </article>
        )}
      </Modal>
    </>
  );
}
