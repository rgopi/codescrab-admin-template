import { useMemo, useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Switch } from '@/components/forms/Choice';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { EventCalendar, type CalendarEventItem } from '@/plugins/calendar/EventCalendar';
import { cn } from '@/utilities/cn';
import { isoDate } from '../business/data';

type Cal = 'Personal' | 'Work' | 'Team' | 'Holidays';
type Ev = CalendarEventItem & { cal: Cal };
const CALS: { id: Cal; tone: NonNullable<CalendarEventItem['tone']>; dot: string }[] = [
  { id: 'Personal', tone: 'success', dot: 'bg-success' },
  { id: 'Work', tone: 'primary', dot: 'bg-primary' },
  { id: 'Team', tone: 'info', dot: 'bg-info' },
  { id: 'Holidays', tone: 'danger', dot: 'bg-danger' },
];
const TONE = Object.fromEntries(CALS.map((c) => [c.id, c.tone])) as Record<Cal, CalendarEventItem['tone']>;
const at = (d: number, h = 9, m = 0) => new Date(2026, 11, d, h, m);
const ev = (id: string, title: string, cal: Cal, start: Date, end: Date, allDay = false, location = ''): Ev => ({ id, title, cal, start, end, allDay, location, tone: TONE[cal] });
const INITIAL: Ev[] = [
  ev('1', 'Design review', 'Work', at(17, 11), at(17, 12), false, 'Room 2'),
  ev('2', 'Weekly team sync', 'Team', at(16, 10), at(16, 10, 45), false, 'Online'),
  ev('3', 'Gym', 'Personal', at(16, 7), at(16, 8)),
  ev('4', 'Nexa proposal call', 'Work', at(18, 15), at(18, 16), false, 'Phone'),
  ev('5', 'Checkout deploy', 'Work', at(18, 23), at(18, 23, 59)),
  ev('6', 'Christmas', 'Holidays', at(25, 0), at(25, 0), true),
  ev('7', 'Year-end sale', 'Work', at(26, 0), at(31, 0), true),
  ev('8', 'Team lunch', 'Team', at(19, 13), at(19, 14, 30), false, 'Chai Corner Cafés'),
  ev('9', 'Dentist', 'Personal', at(22, 17), at(22, 17, 45)),
  ev('10', 'GSTR-3B due', 'Work', at(20, 0), at(20, 0), true),
  ev('11', 'Quarterly planning', 'Team', at(23, 10), at(23, 13), false, 'Board room'),
];
const hm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const join = (date: string, time: string) => {
  const [y, mo, d] = date.split('-').map(Number);
  const [h, mi] = time.split(':').map(Number);
  return new Date(y!, mo! - 1, d!, h ?? 0, mi ?? 0);
};
interface Draft { id: string; title: string; cal: Cal; date: string; endDate: string; from: string; to: string; allDay: boolean; location: string; description: string }

export default function CalendarPage() {
  const toast = useToast();
  const [events, setEvents] = useState(INITIAL);
  const [shown, setShown] = useState<Cal[]>(CALS.map((c) => c.id));
  const [draft, setDraft] = useState<Draft | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const visible = useMemo(() => events.filter((e) => shown.includes(e.cal)), [events, shown]);
  const upcoming = visible.filter((e) => +e.end >= +at(16, 0)).sort((a, b) => +a.start - +b.start).slice(0, 5);

  const edit = (e?: Ev, start?: Date, allDay = false) => {
    setErrors({});
    const s = e?.start ?? start ?? at(16, 10);
    const en = e?.end ?? new Date(+s + 3_600_000);
    setDraft({ id: e?.id ?? '', title: e?.title ?? '', cal: e?.cal ?? 'Work', date: isoDate(s), endDate: isoDate(en), from: hm(s), to: hm(en), allDay: e?.allDay ?? allDay, location: e?.location ?? '', description: e?.description ?? '' });
  };
  const save = () => {
    if (!draft) return;
    const start = join(draft.date, draft.allDay ? '00:00' : draft.from);
    const end = join(draft.allDay ? draft.endDate : draft.date, draft.allDay ? '00:00' : draft.to);
    const e: Record<string, string> = {};
    if (!draft.title.trim()) e.title = 'Give the event a name.';
    if (!draft.date) e.date = 'Pick a date.';
    if (+end < +start || (!draft.allDay && +end === +start)) e.to = draft.allDay ? 'End date must be on or after the start.' : 'End time must be after the start time.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const item = ev(draft.id || `n${Date.now()}`, draft.title.trim(), draft.cal, start, end, draft.allDay, draft.location.trim());
    item.description = draft.description.trim();
    setEvents((l) => (draft.id ? l.map((x) => (x.id === draft.id ? item : x)) : [...l, item]));
    if (!shown.includes(draft.cal)) setShown((s) => [...s, draft.cal]);
    setDraft(null);
    toast.success(draft.id ? 'Event updated' : 'Event added', item.title);
  };

  return (
    <>
      <PageHeader title="Calendar" description="Your meetings, reminders and team events." breadcrumbs={[{ label: 'Applications' }, { label: 'Calendar' }]} actions={<Button icon="plus" onClick={() => edit()}>New event</Button>} />
      <div className="grid gap-6 xl:grid-cols-[16rem_minmax(0,1fr)]">
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-1 xl:content-start">
          <Card title="My calendars">
            <ul className="space-y-2">
              {CALS.map((c) => (
                <li key={c.id}>
                  <label className="flex cursor-pointer items-center gap-3 text-sm text-fg">
                    <input type="checkbox" className="accent-primary" checked={shown.includes(c.id)} onChange={(e) => setShown((s) => (e.target.checked ? [...s, c.id] : s.filter((x) => x !== c.id)))} />
                    <span className={cn('size-2.5 rounded-full', c.dot)} />
                    <span className="flex-1">{c.id}</span>
                    <span className="text-xs text-fg-muted">{events.filter((e) => e.cal === c.id).length}</span>
                  </label>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Coming up">
            {upcoming.length === 0 ? (
              <p className="text-sm text-fg-muted">Nothing planned.</p>
            ) : (
              <ul className="space-y-3">
                {upcoming.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => edit(e)} className="flex w-full gap-3 text-start">
                      <span className={cn('mt-1 size-2 shrink-0 rounded-full', CALS.find((c) => c.id === e.cal)!.dot)} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-fg">{e.title}</span>
                        <span className="text-xs text-fg-muted">
                          {e.start.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
                          {!e.allDay && ` · ${e.start.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
        <EventCalendar
          events={visible}
          defaultDate={at(16)}
          defaultView="month"
          onEventClick={(e) => edit(e as Ev)}
          onSlotClick={(start, allDay) => edit(undefined, start, allDay)}
          onEventChange={(e) => {
            setEvents((l) => l.map((x) => (x.id === e.id ? { ...x, start: e.start, end: e.end, allDay: e.allDay } : x)));
            toast.success('Event moved', e.start.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: e.allDay ? undefined : 'short' }));
          }}
          className="min-w-0"
        />
      </div>

      <Modal
        open={!!draft}
        onClose={() => setDraft(null)}
        title={draft?.id ? 'Edit event' : 'New event'}
        footer={
          <>
            {draft?.id && (
              <Button variant="ghost" tone="danger" icon="trash" className="me-auto" onClick={() => { setEvents((l) => l.filter((x) => x.id !== draft.id)); setDraft(null); toast.success('Event deleted'); }}>
                Delete
              </Button>
            )}
            <Button variant="ghost" tone="secondary" onClick={() => setDraft(null)}>Cancel</Button>
            <Button onClick={save}>Save</Button>
          </>
        }
      >
        {draft && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title" required error={errors.title} className="sm:col-span-2"><Input autoFocus value={draft.title} invalid={!!errors.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
            <Field label="Calendar">
              <Select value={draft.cal} onChange={(e) => setDraft({ ...draft, cal: e.target.value as Cal })}>{CALS.map((c) => <option key={c.id}>{c.id}</option>)}</Select>
            </Field>
            <div className="flex items-end pb-2"><Switch label="All day" checked={draft.allDay} onChange={(v) => setDraft({ ...draft, allDay: v })} /></div>
            <Field label={draft.allDay ? 'Starts' : 'Date'} required error={errors.date}><Input type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value, endDate: draft.endDate < e.target.value ? e.target.value : draft.endDate })} /></Field>
            {draft.allDay ? (
              <Field label="Ends" error={errors.to}><Input type="date" value={draft.endDate} min={draft.date} invalid={!!errors.to} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} /></Field>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Field label="From"><Input type="time" value={draft.from} onChange={(e) => setDraft({ ...draft, from: e.target.value })} /></Field>
                <Field label="To" error={errors.to}><Input type="time" value={draft.to} invalid={!!errors.to} onChange={(e) => setDraft({ ...draft, to: e.target.value })} /></Field>
              </div>
            )}
            <Field label="Location" optional className="sm:col-span-2"><Input icon="map-pin" value={draft.location} onChange={(e) => setDraft({ ...draft, location: e.target.value })} /></Field>
            <Field label="Notes" optional className="sm:col-span-2"><Textarea rows={2} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></Field>
          </div>
        )}
      </Modal>
    </>
  );
}
