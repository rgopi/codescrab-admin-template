import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { EmptyState, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { newId, useStore } from '@/utilities/store';
import { day, dayOffset, EMPLOYEES, fmt, isoDate } from '../business/data';
import { ToneBadge } from '../ecommerce/shared';
import { LEAVE_DAYS, LEAVE_TONE, leaves, leaveUsed, workingDays, type Leave, type LeaveKind, type LeaveStatus } from './data';

const ME = EMPLOYEES[0]!;
const person = (id: string) => EMPLOYEES.find((e) => e.id === id)!;
const range = (l: Pick<Leave, 'from' | 'to'>) => (l.from === l.to ? fmt(day(dayOffset(l.from))) : `${fmt(day(dayOffset(l.from)))} to ${fmt(day(dayOffset(l.to)))}`);
const days = (n: number) => `${n} ${n === 1 ? 'day' : 'days'}`;

export default function LeavePage() {
  const all = useStore(leaves);
  const toast = useToast();
  const dialogs = useDialogs();
  const [show, setShow] = useState<LeaveStatus | 'All'>('Waiting');
  const [form, setForm] = useState<{ kind: LeaveKind; from: string; to: string; reason: string } | null>(null);
  const [tried, setTried] = useState(false);
  const list = all.filter((l) => show === 'All' || l.status === show).sort((a, b) => a.from.localeCompare(b.from));
  const away = all.filter((l) => l.status === 'Approved' && l.from <= isoDate(day(7)) && l.to >= isoDate(day(0)));
  const left = (id: string, k: LeaveKind) => LEAVE_DAYS[k] - leaveUsed(all, id, k);

  const decide = async (l: Leave, status: LeaveStatus) => {
    let note: string | undefined;
    if (status === 'Rejected') {
      const text = await dialogs.prompt({ title: `Reject the leave of ${person(l.employeeId).name}?`, label: 'Reason', placeholder: 'We need everyone that week', confirmLabel: 'Reject', validate: (v) => (v.trim() ? undefined : 'Tell them why.') });
      if (text === null) return;
      note = text.trim();
    }
    leaves.set((x) => x.map((y) => (y.id === l.id ? { ...y, status, note } : y)));
    toast.success(status === 'Approved' ? 'Leave approved' : 'Leave rejected', `${person(l.employeeId).name} will be told.`);
  };

  const wanted = form && form.from && form.to >= form.from ? workingDays(form.from, form.to) : 0;
  const errors = form && {
    to: form.to < form.from ? 'The last day is before the first day.' : wanted === 0 ? 'There is no working day in these dates.' : form.kind !== 'Unpaid' && wanted > left(ME.id, form.kind) ? `You have ${days(left(ME.id, form.kind))} of ${form.kind.toLowerCase()} leave left.` : all.some((l) => l.employeeId === ME.id && l.status !== 'Rejected' && l.from <= form.to && form.from <= l.to) ? 'You already asked for leave in these dates.' : '',
    reason: form.reason.trim() ? '' : 'Enter a reason.',
  };
  const apply = () => {
    setTried(true);
    if (!form || !errors || errors.to || errors.reason) return;
    leaves.set((x) => [{ id: newId('lv'), employeeId: ME.id, ...form, reason: form.reason.trim(), status: 'Waiting' }, ...x]);
    toast.success('Leave requested', 'Your manager will be asked to approve it.');
    setForm(null);
    setShow('Waiting');
  };

  return (
    <>
      <PageHeader title="Leave" description="Ask for leave, approve requests and see who is away." actions={<Button icon="plus" onClick={() => { setTried(false); setForm({ kind: 'Casual', from: isoDate(day(1)), to: isoDate(day(1)), reason: '' }); }}>Ask for leave</Button>} />
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        {(['Casual', 'Sick', 'Earned'] as const).map((k) => (
          <Card key={k}>
            <div className="mb-2 flex items-baseline justify-between"><p className="text-sm text-fg-muted">Your {k.toLowerCase()} leave</p><p className="text-sm"><strong className="text-lg text-fg tabular-nums">{left(ME.id, k)}</strong> of {LEAVE_DAYS[k]} left</p></div>
            <Progress value={left(ME.id, k)} max={LEAVE_DAYS[k]} size="sm" tone="success" label={`${k} leave left`} hideLabel />
          </Card>
        ))}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
        <Card title="Requests" actions={<SegmentedControl size="sm" label="Status" value={show} onChange={setShow} options={(['Waiting', 'Approved', 'Rejected', 'All'] as const).map((v) => ({ value: v, label: v }))} />} flush>
          {!list.length && <EmptyState icon="calendar-check" title="No requests here" description="Choose another status to see more." />}
          <ul className="divide-y divide-border">
            {list.map((l) => {
              const e = person(l.employeeId);
              return (
                <li key={l.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
                  <Avatar name={e.name} />
                  <div className="min-w-0 flex-1 basis-52">
                    <p className="font-medium text-fg">{e.name} <span className="font-normal text-fg-muted">· {l.kind}</span></p>
                    <p className="text-sm text-fg-muted">{range(l)}, {days(workingDays(l.from, l.to))}</p>
                    <p className="text-sm text-fg">{l.reason}</p>
                    {l.note && <p className="text-sm text-danger-soft-fg">Reason for rejecting: {l.note}</p>}
                  </div>
                  {l.status === 'Waiting' ? (
                    <div className="flex gap-2"><Button size="sm" variant="outline" tone="danger" onClick={() => void decide(l, 'Rejected')} aria-label={`Reject leave of ${e.name}`}>Reject</Button><Button size="sm" onClick={() => void decide(l, 'Approved')} aria-label={`Approve leave of ${e.name}`}>Approve</Button></div>
                  ) : (
                    <ToneBadge value={l.status} tones={LEAVE_TONE} />
                  )}
                </li>
              );
            })}
          </ul>
        </Card>
        <Card title="Away in the next 7 days">
          {away.length ? <ul className="grid gap-3">{away.map((l) => <li key={l.id} className="flex items-center gap-3"><Avatar name={person(l.employeeId).name} size="sm" /><div className="min-w-0 text-sm"><p className="truncate font-medium text-fg">{person(l.employeeId).name}</p><p className="text-fg-muted">{range(l)}</p></div></li>)}</ul> : <p className="text-sm text-fg-muted">Everyone is in.</p>}
        </Card>
      </div>
      <Modal open={!!form} onClose={() => setForm(null)} title="Ask for leave" footer={<><Button variant="ghost" tone="secondary" onClick={() => setForm(null)}>Cancel</Button><Button onClick={apply}>Send request</Button></>}>
        {form && errors && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Kind" className="sm:col-span-2"><Select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as LeaveKind })}>{(Object.keys(LEAVE_DAYS) as LeaveKind[]).map((k) => <option key={k} value={k}>{k}{k !== 'Unpaid' ? `, ${days(left(ME.id, k))} left` : ''}</option>)}</Select></Field>
            <Field label="First day"><Input type="date" value={form.from} onChange={(e) => e.target.value && setForm({ ...form, from: e.target.value, to: form.to < e.target.value ? e.target.value : form.to })} /></Field>
            <Field label="Last day" error={errors.to || undefined}><Input type="date" value={form.to} min={form.from} onChange={(e) => e.target.value && setForm({ ...form, to: e.target.value })} /></Field>
            <Field label="Reason" required error={tried ? errors.reason : undefined} className="sm:col-span-2"><Textarea rows={3} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} /></Field>
            {wanted > 0 && <p role="status" className="text-sm text-fg-muted sm:col-span-2">This uses {days(wanted)}. Weekends do not count.</p>}
          </div>
        )}
      </Modal>
    </>
  );
}
