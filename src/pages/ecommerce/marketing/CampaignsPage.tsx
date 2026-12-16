import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Radio } from '@/components/forms/Choice';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Stepper } from '@/components/navigation/Stepper';
import { Icon } from '@/icons/Icon';
import { BarChart } from '@/plugins/charts/Charts';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { cn } from '@/utilities/cn';
import { inrShort, num, pct } from '../../dashboards/kit';
import { CUSTOMER_GROUPS } from '../data';
import { statGrid, ToneBadge } from '../shared';

type Channel = 'Email' | 'SMS' | 'WhatsApp' | 'Push';
interface Campaign {
  id: string;
  name: string;
  channel: Channel;
  audience: string;
  sent: number;
  opened: number;
  clicked: number;
  orders: number;
  revenue: number;
  date: string;
  status: 'Sent' | 'Scheduled' | 'Draft' | 'Sending';
}
const CHANNEL_ICON: Record<Channel, string> = { Email: 'mail', SMS: 'chat', WhatsApp: 'chat', Push: 'bell' };
const TONE = { Sent: 'success', Scheduled: 'info', Draft: 'warning', Sending: 'primary' } as const;

const INITIAL: Campaign[] = [
  { id: 'k1', name: 'Winter sale launch', channel: 'Email', audience: 'All subscribers', sent: 48200, opened: 14460, clicked: 3374, orders: 612, revenue: 1840000, date: '10 Dec 2026', status: 'Sent' },
  { id: 'k2', name: 'Cart reminder, 24 hours', channel: 'WhatsApp', audience: 'Abandoned carts', sent: 3920, opened: 3410, clicked: 1180, orders: 402, revenue: 720000, date: 'Daily', status: 'Sending' },
  { id: 'k3', name: 'VIP early access', channel: 'Email', audience: 'VIP', sent: 1240, opened: 794, clicked: 412, orders: 188, revenue: 1120000, date: '8 Dec 2026', status: 'Sent' },
  { id: 'k4', name: 'Flash sale at 8 pm', channel: 'Push', audience: 'App users', sent: 26800, opened: 4020, clicked: 1874, orders: 296, revenue: 410000, date: '5 Dec 2026', status: 'Sent' },
  { id: 'k5', name: 'Order delivered: rate us', channel: 'SMS', audience: 'Delivered last 7 days', sent: 8400, opened: 0, clicked: 1260, orders: 0, revenue: 0, date: 'Daily', status: 'Sending' },
  { id: 'k6', name: 'New Year countdown', channel: 'Email', audience: 'All subscribers', sent: 0, opened: 0, clicked: 0, orders: 0, revenue: 0, date: '26 Dec 2026', status: 'Scheduled' },
  { id: 'k7', name: 'Win back: 90 days quiet', channel: 'WhatsApp', audience: 'Lapsed customers', sent: 0, opened: 0, clicked: 0, orders: 0, revenue: 0, date: '—', status: 'Draft' },
];

const AUDIENCES = ['All subscribers', 'Abandoned carts', 'Lapsed customers', 'App users', ...CUSTOMER_GROUPS.map((g) => g.name)];
const SIZES: Record<string, number> = { 'All subscribers': 48200, 'Abandoned carts': 3900, 'Lapsed customers': 6100, 'App users': 26800, VIP: 1240, Loyal: 4100, Regular: 12800, New: 2900, Wholesale: 140 };

export default function CampaignsPage() {
  const toast = useToast();
  const [list, setList] = useState(INITIAL);
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({ name: '', channel: 'Email' as Channel, audience: 'All subscribers', subject: '', body: '', when: 'now' as 'now' | 'later', date: '' });
  const [error, setError] = useState('');

  const columns = useMemo<DataColumn<Campaign>[]>(
    () => [
      { key: 'name', header: 'Campaign', sortable: true, cell: (c) => (<span className="flex items-center gap-3"><span className="grid size-9 place-items-center rounded-lg bg-primary-soft text-primary-soft-fg"><Icon name={CHANNEL_ICON[c.channel]} size={17} /></span><span><span className="block font-medium text-fg">{c.name}</span><span className="block text-xs text-fg-muted">{c.channel} · {c.audience}</span></span></span>) },
      { key: 'channel', header: 'Channel', filter: 'select', defaultHidden: true },
      { key: 'sent', header: 'Sent', align: 'end', sortable: true, cell: (c) => num(c.sent) },
      { key: 'open', header: 'Open rate', align: 'end', sortable: true, accessor: (c) => (c.sent && c.opened ? (c.opened / c.sent) * 100 : 0), cell: (c) => (c.sent && c.opened ? pct((c.opened / c.sent) * 100) : '—') },
      { key: 'click', header: 'Click rate', align: 'end', sortable: true, accessor: (c) => (c.sent ? (c.clicked / c.sent) * 100 : 0), cell: (c) => (c.sent ? pct((c.clicked / c.sent) * 100) : '—') },
      { key: 'orders', header: 'Orders', align: 'end', sortable: true, cell: (c) => num(c.orders) },
      { key: 'revenue', header: 'Revenue', align: 'end', sortable: true, cell: (c) => (c.revenue ? inrShort(c.revenue) : '—') },
      { key: 'date', header: 'Date' },
      { key: 'status', header: 'Status', filter: 'select', cell: (c) => <ToneBadge value={c.status} tones={TONE} /> },
    ],
    [],
  );

  const next = () => {
    if (step === 0 && !draft.name.trim()) return setError('Give the campaign a name.');
    if (step === 1 && (!draft.body.trim() || (draft.channel === 'Email' && !draft.subject.trim()))) return setError(draft.channel === 'Email' && !draft.subject.trim() ? 'Enter a subject line.' : 'Write the message.');
    if (step === 2 && draft.when === 'later' && !draft.date) return setError('Pick a date.');
    setError('');
    if (step < 2) return setStep(step + 1);
    setList((l) => [{ id: `k${Date.now()}`, name: draft.name, channel: draft.channel, audience: draft.audience, sent: 0, opened: 0, clicked: 0, orders: 0, revenue: 0, date: draft.when === 'now' ? 'Today' : draft.date, status: draft.when === 'now' ? 'Sending' : 'Scheduled' }, ...l]);
    setOpen(false);
    toast.success(draft.when === 'now' ? 'Campaign is sending' : 'Campaign scheduled', `${num(SIZES[draft.audience] ?? 0)} people will get it.`);
  };

  const sent = list.filter((c) => c.sent);
  return (
    <>
      <PageHeader
        title="Campaigns"
        description="Email, SMS, WhatsApp and push messages to your customers."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Marketing' }, { label: 'Campaigns' }]}
        actions={
          <Button
            icon="megaphone"
            onClick={() => {
              setStep(0);
              setError('');
              setDraft({ name: '', channel: 'Email', audience: 'All subscribers', subject: '', body: '', when: 'now', date: '' });
              setOpen(true);
            }}
          >
            New campaign
          </Button>
        }
      />
      <div className={statGrid}>
        <StatCard label="Messages sent" value={num(sent.reduce((a, c) => a + c.sent, 0))} icon="send" />
        <StatCard label="Average click rate" value={pct((sent.reduce((a, c) => a + c.clicked, 0) / Math.max(1, sent.reduce((a, c) => a + c.sent, 0))) * 100)} icon="mouse-pointer" tone="info" />
        <StatCard label="Orders from campaigns" value={num(sent.reduce((a, c) => a + c.orders, 0))} icon="shopping-bag" tone="warning" />
        <StatCard label="Campaign revenue" value={inrShort(sent.reduce((a, c) => a + c.revenue, 0))} icon="rupee" tone="success" />
      </div>
      <BarChart className="mb-6" title="Revenue by channel" labels={['Email', 'WhatsApp', 'Push', 'SMS']} series={[{ name: 'Revenue', data: ['Email', 'WhatsApp', 'Push', 'SMS'].map((ch) => list.filter((c) => c.channel === ch).reduce((a, c) => a + c.revenue, 0)) }]} format={inrShort} showLegend={false} height={220} />
      <DataTable data={list} columns={columns} rowKey={(c) => c.id} searchable defaultPageSize={10} exportFileName="campaigns" />
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        size="lg"
        title="New campaign"
        footer={
          <>
            {step > 0 && (
              <Button variant="ghost" tone="secondary" onClick={() => setStep(step - 1)} className="me-auto">
                Back
              </Button>
            )}
            <Button variant="ghost" tone="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={next} iconEnd={step < 2 ? 'arrow-right' : undefined} icon={step === 2 ? 'send' : undefined}>
              {step < 2 ? 'Next' : draft.when === 'now' ? 'Send now' : 'Schedule'}
            </Button>
          </>
        }
      >
        <Stepper className="mb-6" current={step} steps={[{ id: 'a', title: 'Audience' }, { id: 'm', title: 'Message' }, { id: 's', title: 'Schedule' }]} />
        {error && <p role="alert" className="mb-4 text-sm text-danger-soft-fg">{error}</p>}
        {step === 0 && (
          <div className="grid gap-4">
            <Field label="Campaign name" required>
              <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} placeholder="For example, Weekend flash sale" />
            </Field>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-fg">Channel</legend>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(['Email', 'SMS', 'WhatsApp', 'Push'] as Channel[]).map((ch) => (
                  <label key={ch} className={cn('flex cursor-pointer items-center gap-2 rounded-card border p-3 text-sm', draft.channel === ch ? 'border-primary bg-primary-soft/40' : 'border-border')}>
                    <Radio name="channel" checked={draft.channel === ch} onChange={() => setDraft({ ...draft, channel: ch })} aria-label={ch} />
                    <Icon name={CHANNEL_ICON[ch]} size={17} />
                    {ch}
                  </label>
                ))}
              </div>
            </fieldset>
            <Field label="Audience" hint={`About ${num(SIZES[draft.audience] ?? 0)} people`}>
              <Select value={draft.audience} onChange={(e) => setDraft({ ...draft, audience: e.target.value })}>
                {AUDIENCES.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </Select>
            </Field>
          </div>
        )}
        {step === 1 && (
          <div className="grid gap-4">
            {draft.channel === 'Email' && (
              <Field label="Subject line" required hint={`${draft.subject.length}/80`}>
                <Input maxLength={80} value={draft.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} />
              </Field>
            )}
            <Field label="Message" required hint={draft.channel === 'SMS' ? `${draft.body.length}/160 characters` : 'Use {first_name} to personalise'}>
              <Textarea rows={5} maxLength={draft.channel === 'SMS' ? 160 : 2000} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} />
            </Field>
            <p className="text-xs text-fg-muted">SMS and WhatsApp messages need an approved template under Indian telecom (DLT) rules.</p>
          </div>
        )}
        {step === 2 && (
          <div className="grid gap-4">
            <Radio name="when" checked={draft.when === 'now'} onChange={() => setDraft({ ...draft, when: 'now' })} label="Send now" />
            <Radio name="when" checked={draft.when === 'later'} onChange={() => setDraft({ ...draft, when: 'later' })} label="Schedule for later" />
            {draft.when === 'later' && (
              <Field label="Date and time">
                <Input type="datetime-local" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
              </Field>
            )}
            <div className="rounded-card bg-surface-muted p-4 text-sm">
              <p className="font-medium text-fg">{draft.name}</p>
              <p className="text-fg-muted">
                {draft.channel} to <Badge size="sm">{draft.audience}</Badge> · about {num(SIZES[draft.audience] ?? 0)} people
              </p>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
