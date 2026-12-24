import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { ResourceScheduler } from '@/plugins/scheduler/ResourceScheduler';
import type { Resource, ScheduleItem } from '@/plugins/scheduler/schedule';
import { addDays, startOfDay } from '@/plugins/datepicker/dates';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { newId } from '@/utilities/store';

const RESOURCES: Resource[] = [
  { id: 'board', name: 'Board room', detail: '14 seats, screen', group: 'Meeting rooms' },
  { id: 'blue', name: 'Blue room', detail: '6 seats', group: 'Meeting rooms' },
  { id: 'focus', name: 'Focus booth', detail: '1 seat', group: 'Meeting rooms' },
  { id: 'van', name: 'Delivery van', detail: 'KA 01 XX 0000', group: 'Vehicles' },
  { id: 'car', name: 'Office car', detail: '5 seats', group: 'Vehicles' },
  { id: 'camera', name: 'Camera kit', detail: 'Two lenses', group: 'Equipment' },
  { id: 'projector', name: 'Projector', group: 'Equipment' },
];
const today = startOfDay(new Date());
const t = (day: number, hour: number, minute = 0) => new Date(today.getFullYear(), today.getMonth(), today.getDate() + day, hour, minute);
const START: ScheduleItem[] = [
  { id: 's1', resourceId: 'board', title: 'Quarter review', start: t(0, 10), end: t(0, 12), tone: 'primary' },
  { id: 's2', resourceId: 'board', title: 'Client visit', start: t(0, 14), end: t(0, 15, 30), tone: 'info' },
  { id: 's3', resourceId: 'blue', title: 'Design stand-up', start: t(0, 9), end: t(0, 10), tone: 'success' },
  { id: 's4', resourceId: 'blue', title: 'Interview', start: t(0, 11), end: t(0, 12), tone: 'warning' },
  { id: 's5', resourceId: 'van', title: 'Bhiwandi pickup', start: t(0, 8, 30), end: t(0, 13), tone: 'secondary' },
  { id: 's6', resourceId: 'camera', title: 'Product shoot', start: t(0, 13), end: t(0, 17), tone: 'danger' },
  { id: 's7', resourceId: 'car', title: 'Airport drop', start: t(1, 6), end: t(1, 9), tone: 'info' },
  { id: 's8', resourceId: 'board', title: 'Training', start: t(2, 9), end: t(4, 18), tone: 'success' },
  { id: 's9', resourceId: 'projector', title: 'Trade fair', start: t(3, 9), end: t(6, 18), tone: 'warning' },
];

export default function SchedulerPage() {
  const [items, setItems] = useState(START);
  const [date, setDate] = useState(today);
  const [view, setView] = useState<'day' | 'days'>('day');
  const toast = useToast();
  const dialogs = useDialogs();
  const step = view === 'day' ? 1 : 7;
  const label = view === 'day' ? date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' }) : `${date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} to ${addDays(date, 13).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`;
  return (
    <>
      <PageHeader title="Resource scheduler" description="See who or what is free. Drag a booking to another time or row, pull its end to change the length, or click free time to add one." />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button variant="outline" icon="chevron-left" iconOnly aria-label="Earlier" className="rtl:-scale-x-100" onClick={() => setDate(addDays(date, -step))} />
        <Button variant="outline" onClick={() => setDate(today)}>Today</Button>
        <Button variant="outline" icon="chevron-right" iconOnly aria-label="Later" className="rtl:-scale-x-100" onClick={() => setDate(addDays(date, step))} />
        <p aria-live="polite" className="ms-1 font-medium text-fg">{label}</p>
        <div className="ms-auto"><SegmentedControl label="View" value={view} onChange={setView} options={[{ value: 'day', label: 'Day' }, { value: 'days', label: '2 weeks' }]} /></div>
      </div>
      <ResourceScheduler
        resources={RESOURCES}
        items={items}
        date={date}
        view={view}
        onItemChange={(i) => setItems((all) => all.map((x) => (x.id === i.id ? i : x)))}
        onConflict={(i, others) => toast.error('Already booked', `${RESOURCES.find((r) => r.id === i.resourceId)?.name} is taken by ${others[0]!.title}.`)}
        onItemClick={async (i) => {
          if (await dialogs.confirm({ title: i.title, message: `${RESOURCES.find((r) => r.id === i.resourceId)?.name}, ${i.start.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}. Do you want to cancel this booking?`, confirmLabel: 'Cancel booking', cancelLabel: 'Keep it' })) setItems((all) => all.filter((x) => x.id !== i.id));
        }}
        onSlotClick={async (r, start) => {
          const from = view === 'day' ? start : new Date(start.getFullYear(), start.getMonth(), start.getDate(), 9);
          const end = new Date(+from + (view === 'day' ? 1 : 8) * 3_600_000);
          const title = await dialogs.prompt({ title: `Book ${r.name}`, message: from.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }), label: 'What for?', confirmLabel: 'Book', validate: (v) => (v.trim() ? undefined : 'Enter a title.') });
          if (!title) return;
          if (items.some((i) => i.resourceId === r.id && i.start < end && from < i.end)) return void toast.error('Not enough time', 'The next booking starts within the hour. Choose another time.');
          setItems((all) => [...all, { id: newId('s'), resourceId: r.id, title: title.trim(), start: from, end, tone: 'primary' }]);
        }}
      />
      <p className="mt-3 text-sm text-fg-muted">With the keyboard: arrow keys move a booking, Shift with left or right changes its length, Enter opens it.</p>
    </>
  );
}
