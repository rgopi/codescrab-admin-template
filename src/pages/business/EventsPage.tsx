import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { EventCalendar, type CalendarEventItem } from '@/plugins/calendar/EventCalendar';
import { day, isoDate } from './data';

type Kind = 'Holiday' | 'Company' | 'Launch' | 'Training' | 'Client';
type Ev = CalendarEventItem & { kind: Kind };
const TONE: Record<Kind, CalendarEventItem['tone']> = { Holiday: 'danger', Company: 'primary', Launch: 'success', Training: 'info', Client: 'warning' };
const mk = (id: string, title: string, kind: Kind, from: number, to = from, allDay = true, h = 10, location = ''): Ev => {
  const start = day(from);
  const end = day(to);
  if (!allDay) {
    start.setHours(h);
    end.setHours(h + 2);
  }
  return { id, title, kind, start, end, allDay, tone: TONE[kind], location };
};
const INITIAL: Ev[] = [
  mk('ev1', 'Christmas', 'Holiday', 9),
  mk('ev2', 'New Year’s Day', 'Holiday', 16),
  mk('ev3', 'Year-end sale goes live', 'Launch', 10, 16),
  mk('ev4', 'Annual day and awards', 'Company', 4, 4, false, 17, 'Bengaluru office terrace'),
  mk('ev5', 'Fire safety drill', 'Training', 2, 2, false, 15, 'All offices'),
  mk('ev6', 'Bloom Weddings delivery', 'Client', 6),
  mk('ev7', 'Team offsite, Coorg', 'Company', 22, 24, true, 10, 'Coorg'),
  mk('ev8', 'POSH refresher', 'Training', -3, -3, false, 11, 'Video call'),
  mk('ev9', 'Payroll run', 'Company', 14),
  mk('ev10', 'Hotel amenity kits handover', 'Client', -6),
  mk('ev11', 'Mobile app beta', 'Launch', 30),
  mk('ev12', 'Makar Sankranti / Pongal', 'Holiday', 29),
];

export default function EventsPage() {
  const toast = useToast();
  const [events, setEvents] = useState(INITIAL);
  const [edit, setEdit] = useState<{ id: string; title: string; kind: Kind; from: string; to: string; allDay: boolean; location: string; description: string } | null>(null);
  const [err, setErr] = useState('');
  const upcoming = useMemo(() => events.filter((e) => e.end >= day(0)).sort((a, b) => +a.start - +b.start).slice(0, 6), [events]);

  const open = (e?: Ev, start?: Date, allDay = true) => {
    setErr('');
    const s = e?.start ?? start ?? day(1);
    setEdit({ id: e?.id ?? '', title: e?.title ?? '', kind: e?.kind ?? 'Company', from: isoDate(s), to: isoDate(e?.end ?? s), allDay: e?.allDay ?? allDay, location: e?.location ?? '', description: e?.description ?? '' });
  };
  const save = () => {
    if (!edit) return;
    if (!edit.title.trim()) return setErr('Enter a title.');
    if (edit.to < edit.from) return setErr('The end date is before the start date.');
    const start = new Date(`${edit.from}T${edit.allDay ? '00:00' : '10:00'}`);
    const end = new Date(`${edit.to}T${edit.allDay ? '00:00' : '12:00'}`);
    const ev: Ev = { id: edit.id || `ev${Date.now()}`, title: edit.title.trim(), kind: edit.kind, start, end, allDay: edit.allDay, tone: TONE[edit.kind], location: edit.location, description: edit.description };
    setEvents((l) => (l.some((x) => x.id === ev.id) ? l.map((x) => (x.id === ev.id ? ev : x)) : [...l, ev]));
    setEdit(null);
    toast.success(edit.id ? 'Event updated' : 'Event added', ev.title);
  };

  return (
    <>
      <PageHeader title="Events" description="Company calendar: holidays, launches, training and client dates." breadcrumbs={[{ label: 'Business' }, { label: 'Events' }]} actions={<Button icon="plus" onClick={() => open()}>Add event</Button>} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <EventCalendar
          events={events}
          defaultDate={day(0)}
          onEventClick={(e) => open(e as Ev)}
          onSlotClick={(start, allDay) => open(undefined, start, allDay)}
          onEventChange={(e) => {
            setEvents((l) => l.map((x) => (x.id === e.id ? { ...x, ...e } : x)));
            toast.info('Event moved', e.title);
          }}
          locale="en-IN"
        />
        <div className="space-y-6">
          <Card title="Coming up">
            <ul className="space-y-3">
              {upcoming.map((e) => (
                <li key={e.id}>
                  <button type="button" onClick={() => open(e)} className="w-full text-start">
                    <span className="block text-sm font-medium text-fg hover:text-link">{e.title}</span>
                    <span className="text-xs text-fg-muted">
                      {e.start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      {+e.end !== +e.start && e.allDay && ` – ${e.end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`}
                      {e.location && ` · ${e.location}`}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Legend">
            <div className="flex flex-wrap gap-2">
              {(Object.keys(TONE) as Kind[]).map((k) => (
                <Badge key={k} tone={TONE[k]} dot>
                  {k} ({events.filter((e) => e.kind === k).length})
                </Badge>
              ))}
            </div>
          </Card>
        </div>
      </div>
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={edit?.id ? 'Edit event' : 'Add event'}
        footer={
          <>
            {edit?.id && <Button variant="ghost" tone="danger" icon="trash" className="me-auto" onClick={() => { setEvents((l) => l.filter((x) => x.id !== edit.id)); setEdit(null); toast.success('Event deleted'); }}>Delete</Button>}
            <Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </>
        }
      >
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required error={err || undefined} className="sm:col-span-2">
              <Input autoFocus value={edit.title} invalid={!!err && !edit.title.trim()} onChange={(e) => setEdit({ ...edit, title: e.target.value })} />
            </Field>
            <Field label="Type">
              <Select value={edit.kind} onChange={(e) => setEdit({ ...edit, kind: e.target.value as Kind })}>
                {Object.keys(TONE).map((k) => <option key={k}>{k}</option>)}
              </Select>
            </Field>
            <Field label="Location" optional>
              <Input value={edit.location} onChange={(e) => setEdit({ ...edit, location: e.target.value })} />
            </Field>
            <Field label="From">
              <Input type="date" value={edit.from} onChange={(e) => setEdit({ ...edit, from: e.target.value, to: edit.to < e.target.value ? e.target.value : edit.to })} />
            </Field>
            <Field label="To">
              <Input type="date" min={edit.from} value={edit.to} onChange={(e) => setEdit({ ...edit, to: e.target.value })} />
            </Field>
            <Switch checked={edit.allDay} onChange={(allDay) => setEdit({ ...edit, allDay })} label="All day" className="sm:col-span-2" />
            <Field label="Description" optional className="sm:col-span-2">
              <Textarea rows={2} value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
    </>
  );
}
