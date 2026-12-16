import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CopyButton } from '@/components/data/CodeBlock';
import { AvatarGroup } from '@/components/data/Display';
import { Badge, EmptyState } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { TagInput } from '@/plugins/inputs/Combobox';
import { day, EMPLOYEES, isoDate } from './data';

interface Meeting {
  id: string;
  title: string;
  date: Date;
  minutes: number;
  where: 'Video call' | 'Board room' | 'Client office' | 'Phone';
  host: string;
  attendees: string[];
  agenda: string;
  notes: string;
  status: 'Scheduled' | 'Done' | 'Cancelled';
}
const at = (offset: number, h: number, m = 0) => {
  const d = day(offset);
  d.setHours(h, m);
  return d;
};
const names = (...i: number[]) => i.map((k) => EMPLOYEES[k]!.name);
const INITIAL: Meeting[] = [
  { id: 'm1', title: 'Weekly operations stand-up', date: at(0, 10), minutes: 30, where: 'Video call', host: 'Gopi Ram', attendees: names(0, 4, 6, 14), agenda: 'Dispatch backlog, courier SLAs, returns', notes: '', status: 'Scheduled' },
  { id: 'm2', title: 'Bloom Weddings: favours sign-off', date: at(0, 15, 30), minutes: 45, where: 'Client office', host: 'Kabir Singh', attendees: names(4, 1, 0), agenda: 'Final samples, delivery dates, advance payment', notes: '', status: 'Scheduled' },
  { id: 'm3', title: 'Website redesign design review', date: at(1, 11), minutes: 60, where: 'Board room', host: 'Meera Iyer', attendees: names(1, 2, 10, 18), agenda: 'Product page, checkout, dark mode', notes: '', status: 'Scheduled' },
  { id: 'm4', title: 'Month-end finance close', date: at(3, 16), minutes: 60, where: 'Video call', host: 'Rohan Mehta', attendees: names(5, 13, 0), agenda: 'GST returns, vendor payments, cash flow', notes: '', status: 'Scheduled' },
  { id: 'm5', title: 'Hiring panel: frontend engineer', date: at(4, 14), minutes: 45, where: 'Video call', host: 'Arjun Nair', attendees: names(2, 6), agenda: 'Technical round for shortlisted candidate', notes: '', status: 'Scheduled' },
  { id: 'm6', title: 'Quarterly business review', date: at(-2, 11), minutes: 90, where: 'Board room', host: 'Gopi Ram', attendees: names(0, 1, 2, 3, 4, 5), agenda: 'Q3 results, Q4 plan, budget', notes: 'Agreed to open a Chennai dark store in February. Marketing budget up 12% for Pongal.', status: 'Done' },
  { id: 'm7', title: 'Courier rate negotiation', date: at(-5, 12), minutes: 30, where: 'Phone', host: 'Gopi Ram', attendees: names(0, 14), agenda: 'Zone-wise rates for 2027', notes: 'New rates from 1 January; COD fee down to 1.5%.', status: 'Done' },
  { id: 'm8', title: 'Vendor demo: packaging', date: at(-1, 15), minutes: 30, where: 'Video call', host: 'Meera Iyer', attendees: names(1, 9), agenda: 'Recycled mailer options', notes: '', status: 'Cancelled' },
];
const WHERE_ICON = { 'Video call': 'video', 'Board room': 'building', 'Client office': 'map-pin', Phone: 'phone' } as const;
const time = (d: Date) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
const dayLabel = (d: Date) => {
  const diff = Math.round((new Date(d).setHours(0, 0, 0, 0) - day(0).getTime()) / 864e5);
  return diff === 0 ? 'Today' : diff === 1 ? 'Tomorrow' : diff === -1 ? 'Yesterday' : d.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'short' });
};

export default function MeetingsPage() {
  const toast = useToast();
  const [items, setItems] = useState(INITIAL);
  const [tab, setTab] = useState<'upcoming' | 'past'>('upcoming');
  const [edit, setEdit] = useState<(Meeting & { when: string }) | null>(null);
  const [notes, setNotes] = useState<Meeting | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const now = at(0, 10, 30);
  const list = useMemo(() => {
    const l = items.filter((m) => (tab === 'upcoming' ? m.date >= day(0) && m.status === 'Scheduled' : m.date < day(0) || m.status !== 'Scheduled'));
    return l.sort((a, b) => (tab === 'upcoming' ? +a.date - +b.date : +b.date - +a.date));
  }, [items, tab]);
  const groups = list.reduce<Record<string, Meeting[]>>((g, m) => ((g[dayLabel(m.date)] ??= []).push(m), g), {});

  const save = () => {
    if (!edit) return;
    const e: Record<string, string> = {};
    if (!edit.title.trim()) e.title = 'Enter a title.';
    const d = new Date(edit.when);
    if (!edit.when || isNaN(+d)) e.when = 'Pick a date and time.';
    else if (d < now) e.when = 'Pick a time in the future.';
    else {
      const clash = items.find((m) => m.id !== edit.id && m.status === 'Scheduled' && m.host === edit.host && Math.abs(+m.date - +d) < Math.max(m.minutes, edit.minutes) * 6e4);
      if (clash) e.when = `${edit.host} has "${clash.title}" at ${time(clash.date)}.`;
    }
    if (!edit.attendees.length) e.attendees = 'Invite at least one person.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const { when: _w, ...m } = edit;
    void _w;
    const saved = { ...m, date: d, id: m.id || `m${Date.now()}` };
    setItems((l) => (l.some((x) => x.id === saved.id) ? l.map((x) => (x.id === saved.id ? saved : x)) : [...l, saved]));
    setEdit(null);
    setTab('upcoming');
    toast.success(m.id ? 'Meeting updated' : 'Meeting scheduled', `Invites sent to ${saved.attendees.length} people.`);
  };
  const openNew = () => {
    setErrors({});
    const d = at(1, 11);
    setEdit({ id: '', title: '', date: d, minutes: 30, where: 'Video call', host: 'Gopi Ram', attendees: [], agenda: '', notes: '', status: 'Scheduled', when: `${isoDate(d)}T11:00` });
  };

  return (
    <>
      <PageHeader title="Meetings" description="Upcoming and past meetings, with agenda and notes." breadcrumbs={[{ label: 'Business' }, { label: 'Meetings' }]} actions={<Button icon="plus" onClick={openNew}>Schedule</Button>} />
      <div className="mb-4">
        <SegmentedControl label="Show" value={tab} onChange={setTab} options={[{ value: 'upcoming', label: 'Upcoming' }, { value: 'past', label: 'Past and cancelled' }]} />
      </div>
      {list.length === 0 ? (
        <EmptyState icon="calendar" title="Nothing here" description="Schedule a meeting to see it here." />
      ) : (
        <div className="space-y-6">
          {Object.entries(groups).map(([label, ms]) => (
            <section key={label}>
              <h2 className="mb-2 text-sm font-semibold text-fg-muted">{label}</h2>
              <div className="space-y-3">
                {ms.map((m) => {
                  const live = m.status === 'Scheduled' && +now >= +m.date && +now < +m.date + m.minutes * 6e4;
                  return (
                    <Card key={m.id}>
                      <div className="flex flex-wrap items-start gap-4">
                        <div className="w-20 shrink-0 text-sm">
                          <p className="font-semibold text-fg">{time(m.date)}</p>
                          <p className="text-fg-muted">{m.minutes} min</p>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="flex flex-wrap items-center gap-2">
                            <span className={m.status === 'Cancelled' ? 'font-medium text-fg-muted line-through' : 'font-medium text-fg'}>{m.title}</span>
                            {live && <Badge tone="danger" dot>Now</Badge>}
                            {m.status !== 'Scheduled' && <Badge size="sm" tone={m.status === 'Done' ? 'success' : 'secondary'}>{m.status}</Badge>}
                          </p>
                          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
                            <span className="inline-flex items-center gap-1"><Icon name={WHERE_ICON[m.where]} size={14} />{m.where}</span>
                            <span>Host: {m.host}</span>
                          </p>
                          {m.agenda && <p className="mt-2 text-sm text-fg">{m.agenda}</p>}
                          {m.notes && <p className="mt-2 rounded-control bg-surface-muted px-3 py-2 text-sm text-fg">{m.notes}</p>}
                        </div>
                        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:flex-col sm:items-end">
                          <AvatarGroup people={m.attendees.map((name) => ({ name }))} max={4} size="xs" />
                          <span className="flex gap-1">
                            {m.status === 'Scheduled' && m.where === 'Video call' && <CopyButton text={`https://yourdomain.com/meet/${m.id}`} label="Copy link" />}
                            {m.status === 'Scheduled' ? (
                              <>
                                <Button size="xs" variant="ghost" icon="edit" aria-label={`Edit ${m.title}`} onClick={() => { setErrors({}); setEdit({ ...m, when: `${isoDate(m.date)}T${String(m.date.getHours()).padStart(2, '0')}:${String(m.date.getMinutes()).padStart(2, '0')}` }); }} />
                                <Button size="xs" variant="ghost" tone="danger" icon="close" aria-label={`Cancel ${m.title}`} onClick={() => { setItems((l) => l.map((x) => (x.id === m.id ? { ...x, status: 'Cancelled' } : x))); toast.info('Meeting cancelled', 'Attendees were told.'); }} />
                              </>
                            ) : (
                              m.status === 'Done' && <Button size="xs" variant="outline" tone="secondary" icon="file-text" onClick={() => setNotes(m)}>Notes</Button>
                            )}
                          </span>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        size="lg"
        title={edit?.id ? 'Edit meeting' : 'Schedule a meeting'}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button icon="send" onClick={save}>{edit?.id ? 'Save and notify' : 'Send invites'}</Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required error={errors.title} className="sm:col-span-2">
              <Input autoFocus value={edit.title} invalid={!!errors.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            </Field>
            <Field label="Date and time" required error={errors.when}>
              <Input type="datetime-local" value={edit.when} invalid={!!errors.when} onChange={(e) => setEdit({ ...edit, when: e.target.value })} />
            </Field>
            <Field label="Length">
              <Select value={edit.minutes} onChange={(e) => setEdit({ ...edit, minutes: Number(e.target.value) })}>
                {[15, 30, 45, 60, 90, 120].map((n) => <option key={n} value={n}>{n} minutes</option>)}
              </Select>
            </Field>
            <Field label="Where">
              <Select value={edit.where} onChange={(e) => setEdit({ ...edit, where: e.target.value as Meeting['where'] })}>
                {Object.keys(WHERE_ICON).map((w) => <option key={w}>{w}</option>)}
              </Select>
            </Field>
            <Field label="Host">
              <Select value={edit.host} onChange={(e) => setEdit({ ...edit, host: e.target.value })}>
                {EMPLOYEES.map((e) => <option key={e.id}>{e.name}</option>)}
              </Select>
            </Field>
            <Field label="Attendees" required error={errors.attendees} hint="Type a name and press Enter" className="sm:col-span-2">
              <TagInput value={edit.attendees} onChange={(attendees) => setEdit({ ...edit, attendees })} suggestions={EMPLOYEES.map((e) => e.name)} placeholder="Add people" />
            </Field>
            <Field label="Agenda" className="sm:col-span-2">
              <Textarea rows={3} value={edit.agenda} onChange={(e) => setEdit({ ...edit, agenda: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
      <Modal open={!!notes} onClose={() => setNotes(null)} title={notes ? `Notes: ${notes.title}` : ''} footer={<Button onClick={() => { if (notes) setItems((l) => l.map((x) => (x.id === notes.id ? notes : x))); setNotes(null); toast.success('Notes saved'); }}>Save notes</Button>}>
        {notes && <Textarea rows={6} autoFocus value={notes.notes} onChange={(e) => setNotes({ ...notes, notes: e.target.value })} aria-label="Meeting notes" placeholder="Decisions, owners and next steps" />}
      </Modal>
    </>
  );
}
