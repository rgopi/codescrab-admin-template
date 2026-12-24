import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { useStore } from '@/utilities/store';
import { isoDate } from '../business/data';
import { inr } from '../dashboards/kit';
import { active, BOOKING_STATUS, bookings, businessById, priceOf, type Booking, type BookingStatus } from './data';
import { nights } from './slots';

const toDate = (iso: string, time = '00:00') => new Date(`${iso}T${time}:00`);
const hhmm = (d: Date) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;

/** Add or change a booking. Refuses times that are already taken. */
export function BookingForm({ booking, onClose }: { booking: Booking; onClose: () => void }) {
  const all = useStore(bookings);
  const toast = useToast();
  const [b, setB] = useState(booking);
  const [tried, setTried] = useState(false);
  const business = businessById(b.business);
  const hotel = b.business === 'hotel';
  const isNew = !all.some((x) => x.id === b.id);
  const services = business.services.filter((s) => s.by.includes(b.resourceId));
  const set = (p: Partial<Booking>) => {
    let next = { ...b, ...p };
    const offered = business.services.filter((s) => s.by.includes(next.resourceId));
    if (!offered.some((s) => s.id === next.serviceId)) next = { ...next, serviceId: offered[0]!.id };
    const minutes = offered.find((s) => s.id === next.serviceId)!.minutes;
    // A new service or start time gives a new end time.
    if (!hotel && ('serviceId' in p || 'start' in p || 'resourceId' in p)) next = { ...next, end: new Date(+next.start + minutes * 60_000) };
    if (hotel && next.end <= next.start) next = { ...next, end: new Date(next.start.getFullYear(), next.start.getMonth(), next.start.getDate() + 1) };
    setB({ ...next, price: priceOf(b.business, next.serviceId, nights(next.start, next.end)) });
  };
  const clash = b.status !== 'Cancelled' && active(all).find((x) => x.id !== b.id && x.resourceId === b.resourceId && x.start < b.end && b.start < x.end);
  const closed = !hotel && (b.start.getHours() < business.hours[0] || b.end.getHours() * 60 + b.end.getMinutes() > business.hours[1] * 60);
  const timeError = clash ? `${clash.customer} has this ${hotel ? 'room' : 'time'}. Choose another.` : closed ? `Open from ${business.hours[0]}:00 to ${business.hours[1]}:00.` : undefined;
  const save = () => {
    setTried(true);
    if (!b.customer.trim() || timeError) return;
    bookings.set((x) => (isNew ? [b, ...x] : x.map((y) => (y.id === b.id ? b : y))));
    toast.success(isNew ? 'Booking added' : 'Booking saved', `${b.number}, ${b.customer}`);
    onClose();
  };
  return (
    <Modal open onClose={onClose} size="lg" title={isNew ? 'New booking' : b.number} footer={<><Button variant="ghost" tone="secondary" onClick={onClose}>Close</Button><Button icon="check" onClick={save}>{isNew ? 'Add booking' : 'Save'}</Button></>}>
      <form noValidate onSubmit={(e) => { e.preventDefault(); save(); }} className="grid gap-4 sm:grid-cols-2">
        <Field label="Customer" required error={tried && !b.customer.trim() ? 'Enter a name.' : undefined}><Input value={b.customer} onChange={(e) => setB({ ...b, customer: e.target.value })} /></Field>
        <Field label="Phone"><Input type="tel" value={b.phone} onChange={(e) => setB({ ...b, phone: e.target.value })} /></Field>
        <Field label={business.resourceLabel}><Select value={b.resourceId} onChange={(e) => set({ resourceId: e.target.value })}>{business.resources.map((r) => <option key={r.id} value={r.id}>{r.name}{r.detail && `, ${r.detail}`}</option>)}</Select></Field>
        <Field label="Service"><Select value={b.serviceId} onChange={(e) => set({ serviceId: e.target.value })}>{services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
        <Field label={hotel ? 'Arrival' : 'Date'} error={hotel ? timeError : undefined}><Input type="date" value={isoDate(b.start)} onChange={(e) => e.target.value && set({ start: toDate(e.target.value, hotel ? undefined : hhmm(b.start)) })} /></Field>
        {hotel ? (
          <Field label="Departure"><Input type="date" value={isoDate(b.end)} onChange={(e) => e.target.value && set({ end: toDate(e.target.value) })} /></Field>
        ) : (
          <Field label="Time" error={timeError}><Input type="time" step={1800} value={hhmm(b.start)} onChange={(e) => e.target.value && set({ start: toDate(isoDate(b.start), e.target.value) })} /></Field>
        )}
        <Field label="Status"><Select value={b.status} onChange={(e) => setB({ ...b, status: e.target.value as BookingStatus })}>{BOOKING_STATUS.map((s) => <option key={s}>{s}</option>)}</Select></Field>
        <div className="self-end pb-2 text-sm text-fg-muted">Price <strong className="text-base text-fg">{inr(b.price)}</strong>{hotel && `, ${nights(b.start, b.end)} ${nights(b.start, b.end) === 1 ? 'night' : 'nights'}`}</div>
        <Field label="Notes" className="sm:col-span-2"><Textarea rows={2} value={b.notes ?? ''} onChange={(e) => setB({ ...b, notes: e.target.value })} /></Field>
        <button type="submit" hidden />
      </form>
    </Modal>
  );
}
