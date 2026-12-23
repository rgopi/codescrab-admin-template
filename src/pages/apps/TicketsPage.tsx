import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Drawer, Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { cn } from '@/utilities/cn';

type Status = 'Open' | 'Pending' | 'Resolved' | 'Closed';
type Priority = 'Low' | 'Medium' | 'High' | 'Urgent';
interface Reply {
  by: string;
  text: string;
  at: Date;
  internal?: boolean;
}
interface Ticket {
  id: string;
  subject: string;
  customer: string;
  email: string;
  topic: string;
  priority: Priority;
  status: Status;
  agent: string;
  created: Date;
  replies: Reply[];
}
const STATUS_TONE: Record<Status, 'primary' | 'warning' | 'success' | 'secondary'> = { Open: 'primary', Pending: 'warning', Resolved: 'success', Closed: 'secondary' };
const PRIORITY_TONE: Record<Priority, 'secondary' | 'info' | 'warning' | 'danger'> = { Low: 'secondary', Medium: 'info', High: 'warning', Urgent: 'danger' };
const SLA_HOURS: Record<Priority, number> = { Low: 48, Medium: 24, High: 8, Urgent: 2 };
const AGENTS = ['Pooja Nambiar', 'Ajay Pandey', 'Farah Khan', 'Unassigned'];
const TOPICS = ['Delivery', 'Payment', 'Return', 'Product', 'Account'];
const NOW = new Date(2026, 11, 16, 14, 30);
const hAgo = (h: number) => new Date(+NOW - h * 3_600_000);
const RAW: [string, string, string, Priority, Status, string, number][] = [
  ['Order not delivered yet', 'Ananya Rao', 'Delivery', 'High', 'Open', 'Pooja Nambiar', 5],
  ['Charged twice for one order', 'Vikram Desai', 'Payment', 'Urgent', 'Open', 'Ajay Pandey', 1],
  ['Wrong size kurta received', 'Sneha Kulkarni', 'Return', 'Medium', 'Pending', 'Farah Khan', 20],
  ['How do I add a GSTIN to invoices?', 'Sunrise Gifting Desk', 'Account', 'Low', 'Resolved', 'Ajay Pandey', 50],
  ['Coupon YEAREND not working', 'Rahul Verma', 'Payment', 'Medium', 'Open', 'Unassigned', 3],
  ['Diya set arrived broken', 'Lakshmi Menon', 'Return', 'High', 'Pending', 'Pooja Nambiar', 30],
  ['Can I change my delivery address?', 'Imran Qureshi', 'Delivery', 'Low', 'Closed', 'Farah Khan', 90],
  ['Bulk order for 600 hampers', 'Bloom Weddings', 'Product', 'Medium', 'Open', 'Unassigned', 9],
  ['OTP not received at sign-in', 'Deepa Joshi', 'Account', 'High', 'Resolved', 'Ajay Pandey', 26],
];
const INITIAL: Ticket[] = RAW.map(([subject, customer, topic, priority, status, agent, h], i) => ({
  id: `TK-${18420 + i}`,
  subject,
  customer,
  email: `${customer.split(' ')[0]!.toLowerCase()}@yourdomain.com`,
  topic,
  priority,
  status,
  agent,
  created: hAgo(h),
  replies: [
    { by: customer, text: `Hi, ${subject.toLowerCase()}. Please help. My order number is CS-4${8200 + i * 7}.`, at: hAgo(h) },
    ...(status !== 'Open' ? [{ by: agent, text: 'Thanks for writing in. I have checked this and will update you within the day.', at: hAgo(h - 1) }] : []),
  ],
}));
const ago = (d: Date) => {
  const h = Math.round((+NOW - +d) / 3_600_000);
  return h < 1 ? 'just now' : h < 24 ? `${h} h ago` : `${Math.round(h / 24)} d ago`;
};
const slaLeft = (t: Ticket) => SLA_HOURS[t.priority] - (+NOW - +t.created) / 3_600_000;

export default function TicketsPage() {
  const toast = useToast();
  const [tickets, setTickets] = useState(INITIAL);
  const [status, setStatus] = useState<'All' | Status>('All');
  const [q, setQ] = useState('');
  const [mine, setMine] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [reply, setReply] = useState('');
  const [internal, setInternal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [draft, setDraft] = useState({ subject: '', customer: '', topic: 'Delivery', priority: 'Medium' as Priority, message: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const open = tickets.find((t) => t.id === openId);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return tickets.filter((x) => (status === 'All' || x.status === status) && (!mine || x.agent === 'Pooja Nambiar') && (!t || `${x.id} ${x.subject} ${x.customer}`.toLowerCase().includes(t)));
  }, [tickets, status, q, mine]);
  const patch = (id: string, p: Partial<Ticket>) => setTickets((l) => l.map((t) => (t.id === id ? { ...t, ...p } : t)));
  const breached = tickets.filter((t) => (t.status === 'Open' || t.status === 'Pending') && slaLeft(t) < 0).length;

  const sendReply = (resolve: boolean) => {
    if (!open || !reply.trim()) return;
    patch(open.id, { replies: [...open.replies, { by: 'Gopi Ram', text: reply.trim(), at: new Date(), internal }], status: internal ? open.status : resolve ? 'Resolved' : 'Pending' });
    setReply('');
    toast.success(internal ? 'Note added' : resolve ? 'Reply sent and ticket resolved' : 'Reply sent', internal ? 'Only your team can see it.' : open.email);
  };
  const create = () => {
    const e: Record<string, string> = {};
    if (draft.subject.trim().length < 5) e.subject = 'Write a subject of at least 5 characters.';
    if (!draft.customer.trim()) e.customer = 'Enter the customer’s name.';
    if (draft.message.trim().length < 10) e.message = 'Describe the issue in at least 10 characters.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const id = `TK-${18420 + tickets.length}`;
    setTickets((l) => [{ id, subject: draft.subject.trim(), customer: draft.customer.trim(), email: `${draft.customer.trim().split(' ')[0]!.toLowerCase()}@yourdomain.com`, topic: draft.topic, priority: draft.priority, status: 'Open', agent: 'Unassigned', created: NOW, replies: [{ by: draft.customer.trim(), text: draft.message.trim(), at: NOW }] }, ...l]);
    setCreating(false);
    setDraft({ subject: '', customer: '', topic: 'Delivery', priority: 'Medium', message: '' });
    toast.success(`Ticket ${id} created`);
  };

  return (
    <>
      <PageHeader title="Support tickets" description="Customer questions, with priorities and reply-time targets." breadcrumbs={[{ label: 'Applications' }, { label: 'Support tickets' }]} actions={<Button icon="plus" onClick={() => { setErrors({}); setCreating(true); }}>New ticket</Button>} />
      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Open" value={String(tickets.filter((t) => t.status === 'Open').length)} icon="inbox" tone="primary" />
        <StatCard label="Waiting on customer" value={String(tickets.filter((t) => t.status === 'Pending').length)} icon="clock" tone="warning" />
        <StatCard label="Past reply target" value={String(breached)} icon="alert-triangle" tone="danger" changeLabel="Open and pending" />
        <StatCard label="Resolved" value={String(tickets.filter((t) => t.status === 'Resolved' || t.status === 'Closed').length)} icon="check-circle" tone="success" />
      </div>
      <div className="rounded-card border border-border bg-surface">
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-3">
          <div className="flex gap-1 overflow-x-auto" role="group" aria-label="Status">
            {(['All', 'Open', 'Pending', 'Resolved', 'Closed'] as const).map((s) => (
              <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)} className={cn('whitespace-nowrap rounded-control px-3 py-1.5 text-sm', status === s ? 'bg-primary-soft font-medium text-primary-soft-fg' : 'text-fg-muted hover:bg-surface-muted')}>
                {s} <span className="text-xs opacity-70">{s === 'All' ? tickets.length : tickets.filter((t) => t.status === s).length}</span>
              </button>
            ))}
          </div>
          <label className="ms-auto flex items-center gap-2 text-sm text-fg">
            <input type="checkbox" checked={mine} onChange={(e) => setMine(e.target.checked)} className="accent-primary" /> Assigned to Pooja
          </label>
          <Input icon="search" aria-label="Search tickets" placeholder="Search tickets" value={q} onChange={(e) => setQ(e.target.value)} size="sm" className="w-full sm:w-56" />
        </div>
        {list.length === 0 ? (
          <EmptyState icon="ticket" title="No tickets here" className="py-12" />
        ) : (
          <ul>
            {list.map((t) => {
              const left = slaLeft(t);
              const active = t.status === 'Open' || t.status === 'Pending';
              return (
                <li key={t.id} className="border-b border-border last:border-0">
                  <button type="button" onClick={() => setOpenId(t.id)} className="grid w-full gap-x-4 gap-y-1 px-4 py-3 text-start hover:bg-surface-muted sm:grid-cols-[minmax(0,1fr)_8rem_9rem_7rem] sm:items-center">
                    <span className="min-w-0">
                      <span className="flex items-center gap-2">
                        <span className="font-mono text-xs text-fg-muted">{t.id}</span>
                        <Badge size="sm" tone={PRIORITY_TONE[t.priority]}>{t.priority}</Badge>
                      </span>
                      <span className="mt-0.5 block truncate font-medium text-fg">{t.subject}</span>
                      <span className="block truncate text-xs text-fg-muted">{t.customer} · {t.topic} · {ago(t.created)}</span>
                    </span>
                    <span className="flex items-center gap-2 text-sm text-fg-muted">
                      {t.agent === 'Unassigned' ? <span className="italic">Unassigned</span> : <><Avatar name={t.agent} size="xs" /> <span className="truncate">{t.agent.split(' ')[0]}</span></>}
                    </span>
                    <span className={cn('text-xs', !active ? 'text-fg-subtle' : left < 0 ? 'font-medium text-danger' : left < 2 ? 'text-warning' : 'text-fg-muted')}>
                      {!active ? '—' : left < 0 ? `Overdue by ${Math.ceil(-left)} h` : `Reply within ${Math.max(1, Math.floor(left))} h`}
                    </span>
                    <span><Badge tone={STATUS_TONE[t.status]} dot>{t.status}</Badge></span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Drawer open={!!open} onClose={() => setOpenId(null)} title={open ? `${open.id} · ${open.subject}` : ''} size="lg">
        {open && (
          <div className="grid gap-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <Field label="Status">
                <Select size="sm" value={open.status} onChange={(e) => patch(open.id, { status: e.target.value as Status })}>
                  {Object.keys(STATUS_TONE).map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
              <Field label="Priority">
                <Select size="sm" value={open.priority} onChange={(e) => patch(open.id, { priority: e.target.value as Priority })}>
                  {Object.keys(PRIORITY_TONE).map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
              <Field label="Assigned to">
                <Select size="sm" value={open.agent} onChange={(e) => { patch(open.id, { agent: e.target.value }); toast.success(`Assigned to ${e.target.value}`); }}>
                  {AGENTS.map((s) => <option key={s}>{s}</option>)}
                </Select>
              </Field>
            </div>
            <ol className="space-y-4" aria-label="Conversation">
              {open.replies.map((r, i) => (
                <li key={i} className={cn('rounded-card border p-4', r.internal ? 'border-warning/40 bg-warning-soft/40' : r.by === open.customer ? 'border-border bg-surface' : 'border-primary/30 bg-primary-soft/40')}>
                  <p className="flex items-center gap-2 text-sm">
                    <Avatar name={r.by} size="xs" />
                    <span className="font-medium text-fg">{r.by}</span>
                    {r.internal && <Badge size="sm" tone="warning">Internal note</Badge>}
                    <span className="ms-auto text-xs text-fg-muted">{r.at.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</span>
                  </p>
                  <p className="mt-2 whitespace-pre-line text-sm text-fg">{r.text}</p>
                </li>
              ))}
            </ol>
            <div>
              <div className="mb-2 flex gap-1" role="group" aria-label="Reply type">
                {[false, true].map((v) => (
                  <button key={String(v)} type="button" aria-pressed={internal === v} onClick={() => setInternal(v)} className={cn('rounded-control px-3 py-1 text-sm', internal === v ? 'bg-surface-muted font-medium text-fg' : 'text-fg-muted')}>
                    <Icon name={v ? 'lock' : 'mail'} size={14} className="me-1 inline" />
                    {v ? 'Internal note' : `Reply to ${open.customer.split(' ')[0]}`}
                  </button>
                ))}
              </div>
              <Textarea rows={4} aria-label="Reply" value={reply} onChange={(e) => setReply(e.target.value)} placeholder={internal ? 'Only your team will see this.' : 'Write your reply…'} />
              <div className="mt-2 flex flex-wrap gap-2">
                <Button size="sm" icon="send" disabled={!reply.trim()} onClick={() => sendReply(false)}>{internal ? 'Add note' : 'Send'}</Button>
                {!internal && <Button size="sm" variant="outline" tone="success" disabled={!reply.trim()} onClick={() => sendReply(true)}>Send and resolve</Button>}
              </div>
            </div>
          </div>
        )}
      </Drawer>

      <Modal open={creating} onClose={() => setCreating(false)} title="New ticket" footer={<><Button variant="ghost" tone="secondary" onClick={() => setCreating(false)}>Cancel</Button><Button onClick={create}>Create ticket</Button></>}>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Subject" required error={errors.subject} className="sm:col-span-2"><Input autoFocus value={draft.subject} invalid={!!errors.subject} onChange={(e) => setDraft({ ...draft, subject: e.target.value })} /></Field>
          <Field label="Customer" required error={errors.customer}><Input value={draft.customer} invalid={!!errors.customer} onChange={(e) => setDraft({ ...draft, customer: e.target.value })} /></Field>
          <Field label="Topic"><Select value={draft.topic} onChange={(e) => setDraft({ ...draft, topic: e.target.value })}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</Select></Field>
          <Field label="Priority" hint={`Reply within ${SLA_HOURS[draft.priority]} hours`}><Select value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })}>{Object.keys(PRIORITY_TONE).map((t) => <option key={t}>{t}</option>)}</Select></Field>
          <Field label="Message" required error={errors.message} className="sm:col-span-2"><Textarea rows={4} value={draft.message} invalid={!!errors.message} onChange={(e) => setDraft({ ...draft, message: e.target.value })} /></Field>
        </div>
      </Modal>
    </>
  );
}
