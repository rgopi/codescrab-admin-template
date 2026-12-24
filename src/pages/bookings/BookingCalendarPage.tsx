import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { addDays } from '@/plugins/datepicker/dates';
import { ResourceScheduler } from '@/plugins/scheduler/ResourceScheduler';
import { newId, useStore } from '@/utilities/store';
import { PHONE } from '../business/data';
import { inr, num, pct } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { BookingForm } from './BookingForm';
import { active, BOOKING_STATUS, bookings, BUSINESSES, businessById, dateAt, nextNumber, priceOf, STATUS_TONE, toItem, type Booking, type BusinessId } from './data';
import { nights } from './slots';

export default function BookingCalendarPage() {
  const all = useStore(bookings);
  const toast = useToast();
  const [id, setId] = useState<BusinessId>('hotel');
  const [date, setDate] = useState(dateAt(0));
  const [edit, setEdit] = useState<Booking | null>(null);
  const b = businessById(id);
  const hotel = id === 'hotel';
  const mine = active(all).filter((x) => x.business === id);
  const from = dateAt(0);
  const today = mine.filter((x) => x.start < dateAt(1) && x.end > from);
  const busy = hotel ? today.length / b.resources.length : today.reduce((n, x) => n + (+x.end - +x.start) / 3_600_000, 0) / (b.resources.length * (b.hours[1] - b.hours[0]));
  const start = (resourceId: string, at: Date): Booking => {
    const s = b.services.find((x) => x.by.includes(resourceId))!;
    return { id: newId('b'), number: nextNumber(), business: id, resourceId, serviceId: s.id, customer: '', phone: PHONE, start: at, end: hotel ? addDays(at, 1) : new Date(+at + s.minutes * 60_000), price: s.price, status: 'Confirmed', source: 'Front desk' };
  };
  const step = hotel ? 7 : 1;
  return (
    <>
      <PageHeader
        title="Booking calendar"
        description="Drag a booking to move it, or click free time to add one."
        actions={<><Link to="/book" className={buttonClass({ variant: 'outline' })}>Public booking page</Link><Button icon="plus" onClick={() => setEdit(start(b.resources[0]!.id, hotel ? date : new Date(date.getFullYear(), date.getMonth(), date.getDate(), b.hours[0])))}>New booking</Button></>}
      />
      <SegmentedControl label="Business" value={id} onChange={setId} options={BUSINESSES.map((x) => ({ value: x.id, label: x.name, icon: x.icon }))} />
      <div className={`${statGrid} mt-4`}>
        <StatCard label={hotel ? 'Guests in the house' : 'Bookings today'} value={num(today.length)} changeLabel="Today" icon="users" />
        <StatCard label={hotel ? 'Rooms in use' : 'Time booked'} value={pct(Math.min(1, busy) * 100, 0)} changeLabel="Today" icon="clock" tone="info" />
        <StatCard label="Waiting for an answer" value={num(mine.filter((x) => x.status === 'Waiting').length)} changeLabel="To confirm" icon="calendar-clock" tone="warning" />
        <StatCard label="Worth of bookings" value={inr(mine.reduce((n, x) => n + x.price, 0))} changeLabel="All dates" icon="rupee" tone="success" />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button variant="outline" icon="chevron-left" iconOnly aria-label="Earlier" className="rtl:-scale-x-100" onClick={() => setDate(addDays(date, -step))} />
        <Button variant="outline" onClick={() => setDate(dateAt(0))}>Today</Button>
        <Button variant="outline" icon="chevron-right" iconOnly aria-label="Later" className="rtl:-scale-x-100" onClick={() => setDate(addDays(date, step))} />
        <p aria-live="polite" className="ms-1 font-medium text-fg">{date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <div className="ms-auto flex flex-wrap gap-2">{BOOKING_STATUS.slice(0, 4).map((s) => <Badge key={s} tone={STATUS_TONE[s]} dot>{s}</Badge>)}</div>
      </div>
      <ResourceScheduler
        key={id}
        resources={b.resources}
        resourceLabel={b.resourceLabel}
        items={mine.map(toItem)}
        date={date}
        view={hotel ? 'days' : 'day'}
        hours={b.hours}
        onItemClick={(i) => setEdit(all.find((x) => x.id === i.id) ?? null)}
        onSlotClick={(r, at) => setEdit(start(r.id, at))}
        onConflict={(i, other) => toast.error('Already booked', `${b.resources.find((r) => r.id === i.resourceId)?.name} is taken by ${other[0]!.title}.`)}
        onItemChange={(i) => {
          const before = all.find((x) => x.id === i.id)!;
          const offers = b.services.filter((s) => s.by.includes(i.resourceId));
          // A deluxe booking dropped on a suite becomes a suite booking; a doctor or stylist must offer the service.
          const service = offers.find((s) => s.id === before.serviceId) ?? (hotel ? offers[0] : undefined);
          if (!service) return void toast.error('Not possible', `${b.resources.find((r) => r.id === i.resourceId)?.name} does not offer ${i.detail?.toLowerCase()}.`);
          bookings.set((x) => x.map((y) => (y.id === i.id ? { ...y, resourceId: i.resourceId, start: i.start, end: i.end, serviceId: service.id, price: priceOf(id, service.id, nights(i.start, i.end)) } : y)));
          toast.success('Booking moved', before.customer);
        }}
      />
      {edit && <BookingForm key={edit.id} booking={edit} onClose={() => setEdit(null)} />}
    </>
  );
}
