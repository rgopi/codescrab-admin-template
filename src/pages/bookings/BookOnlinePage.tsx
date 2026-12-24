import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { Stepper } from '@/components/navigation/Stepper';
import { Icon } from '@/icons/Icon';
import { addDays } from '@/plugins/datepicker/dates';
import { cn } from '@/utilities/cn';
import { newId, useStore } from '@/utilities/store';
import { isoDate } from '../business/data';
import { inr } from '../dashboards/kit';
import { InfoList } from '../ecommerce/shared';
import { LandingFrame } from '../landing/kit';
import { active, bookings, BUSINESSES, businessById, dateAt, nextNumber, priceOf, when, type Booking, type BusinessId, type Service } from './data';
import { freeRooms, freeSlots, nights } from './slots';

const choice = (on: boolean) => cn('w-full rounded-card border p-4 text-start transition-colors', on ? 'border-primary bg-primary-soft' : 'border-border hover:border-border-strong');
const toDate = (iso: string) => new Date(`${iso}T00:00:00`);

export default function BookOnlinePage() {
  const taken = active(useStore(bookings));
  const [step, setStep] = useState(0);
  const [id, setId] = useState<BusinessId>('clinic');
  const [service, setService] = useState<Service | null>(null);
  const [date, setDate] = useState(dateAt(1));
  const [leave, setLeave] = useState(dateAt(2));
  const [pick, setPick] = useState<{ resourceId: string; start: Date } | null>(null);
  const [done, setDone] = useState<Booking | null>(null);
  const form = useForm({ name: '', phone: '', notes: '' }, { name: [rules.required('Enter your name.')], phone: [rules.required('Enter your mobile number.'), rules.phoneIN()] });
  const b = businessById(id);
  const hotel = id === 'hotel';
  const people = service ? b.resources.filter((r) => service.by.includes(r.id)) : [];
  const rooms = hotel && leave > date ? freeRooms(people, taken, date, leave) : [];
  const start = hotel ? date : pick?.start;
  const end = !service || !start ? undefined : hotel ? leave : new Date(+start + service.minutes * 60_000);
  const resourceId = hotel ? rooms[0]?.id : pick?.resourceId;
  const price = service ? priceOf(id, service.id, nights(date, leave)) : 0;
  const ready = !!(service && start && end && resourceId);

  const book = form.handleSubmit((v) => {
    if (!ready) return;
    const made: Booking = { id: newId('b'), number: nextNumber(), business: id, resourceId, serviceId: service.id, customer: v.name.trim(), phone: v.phone.trim(), notes: v.notes.trim() || undefined, start, end, price, status: 'Waiting', source: 'Online' };
    bookings.set((x) => [made, ...x]);
    setDone(made);
  });
  const restart = () => { setDone(null); setStep(0); setService(null); setPick(null); form.reset(); };

  return (
    <LandingFrame brand={{ name: 'Your business', icon: 'calendar-check' }} links={[{ id: 'admin', label: 'Booking calendar', href: '/bookings/calendar' }]} footer={[{ title: 'Contact', links: [['support@yourdomain.com', 'mailto:support@yourdomain.com']] }]}>
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        {done ? (
          <div className="mx-auto max-w-md text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success-soft-fg"><Icon name="calendar-check" size={30} /></span>
            <h1 className="mt-5 text-3xl font-bold text-fg">Your booking is in</h1>
            <p className="mt-2 text-fg-muted">We will confirm it soon. Your number is {done.number}.</p>
            <InfoList className="mt-6 rounded-card border border-border p-5" items={[['What', service?.name], ['When', when(done)], [b.resourceLabel, b.resources.find((r) => r.id === done.resourceId)?.name], ['Price', inr(done.price)]]} />
            <div className="mt-6 flex justify-center gap-3"><Button onClick={restart}>Book again</Button><Link to="/bookings/list" className={buttonClass({ variant: 'outline' })}>See it in the admin</Link></div>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold tracking-tight text-fg">Book online</h1>
            <Stepper className="mt-6 mb-8" current={step} onStepClick={setStep} steps={[{ id: 'what', title: 'Service' }, { id: 'when', title: 'Date' }, { id: 'who', title: 'Your details' }]} />
            {step === 0 && (
              <>
                <div className="mb-5 grid grid-cols-3 gap-3" role="group" aria-label="Business">{BUSINESSES.map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => { setId(x.id); setService(null); setPick(null); }} className={cn(choice(x.id === id), 'text-center')}><Icon name={x.icon} className="mx-auto mb-1" /><span className="block text-center">{x.name}</span></button>)}</div>
                <ul className="grid gap-3">{b.services.map((s) => <li key={s.id}><button type="button" onClick={() => { setService(s); setPick(null); setStep(1); }} className={cn(choice(service?.id === s.id), 'flex items-center justify-between gap-4')}><span><span className="block font-medium text-fg">{s.name}</span><span className="text-sm text-fg-muted">{hotel ? 'For each night' : `${s.minutes} minutes`}</span></span><span className="font-semibold">{inr(s.price)}</span></button></li>)}</ul>
              </>
            )}
            {step === 1 && service && (
              <>
                {hotel ? (
                  <>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <Field label="Arrival"><Input type="date" min={isoDate(dateAt(0))} value={isoDate(date)} onChange={(e) => { if (!e.target.value) return; const d = toDate(e.target.value); setDate(d); if (leave <= d) setLeave(addDays(d, 1)); }} /></Field>
                      <Field label="Departure"><Input type="date" min={isoDate(addDays(date, 1))} value={isoDate(leave)} onChange={(e) => e.target.value && setLeave(toDate(e.target.value))} /></Field>
                    </div>
                    <p role="status" className={cn('mt-4 rounded-control px-4 py-3', rooms.length ? 'bg-success-soft text-success-soft-fg' : 'bg-warning-soft text-warning-soft-fg')}>{rooms.length ? `${rooms.length} ${rooms.length === 1 ? 'room is' : 'rooms are'} free. ${nights(date, leave)} ${nights(date, leave) === 1 ? 'night' : 'nights'} cost ${inr(price)}.` : 'No room is free on these dates. Try other dates or another room type.'}</p>
                  </>
                ) : (
                  <>
                    <div className="flex gap-2 overflow-x-auto pb-2" role="group" aria-label="Day">
                      {Array.from({ length: 14 }, (_, i) => dateAt(i)).map((d) => <button key={+d} type="button" aria-pressed={+d === +date} onClick={() => { setDate(d); setPick(null); }} className={cn('w-16 shrink-0 rounded-card border py-2 text-center', +d === +date ? 'border-primary bg-primary text-on-primary' : 'border-border hover:border-border-strong')}><span className="block text-xs">{d.toLocaleDateString('en-IN', { weekday: 'short' })}</span><span className="block text-lg font-semibold">{d.getDate()}</span><span className="block text-xs">{d.toLocaleDateString('en-IN', { month: 'short' })}</span></button>)}
                    </div>
                    {people.map((r) => {
                      const slots = freeSlots(taken, r.id, date, service.minutes, b.hours);
                      return (
                        <section key={r.id} aria-label={r.name} className="mt-6">
                          <h2 className="font-semibold text-fg">{r.name} <span className="font-normal text-fg-muted">{r.detail}</span></h2>
                          {slots.length ? <div className="mt-2 flex flex-wrap gap-2">{slots.map((s) => { const on = pick?.resourceId === r.id && +pick.start === +s; return <button key={+s} type="button" aria-pressed={on} onClick={() => setPick({ resourceId: r.id, start: s })} className={cn('rounded-control border px-3 py-1.5 text-sm tabular-nums', on ? 'border-primary bg-primary text-on-primary' : 'border-border hover:border-primary')}>{s.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}</button>; })}</div> : <p className="mt-2 text-sm text-fg-muted">Nothing free on this day.</p>}
                        </section>
                      );
                    })}
                  </>
                )}
                <div className="mt-8 flex gap-3"><Button variant="outline" onClick={() => setStep(0)}>Back</Button><Button disabled={!ready} onClick={() => setStep(2)}>Continue</Button></div>
              </>
            )}
            {step === 2 && ready && (
              <form noValidate onSubmit={book} className="grid gap-4">
                <InfoList className="rounded-card border border-border p-4" items={[['What', service.name], ['When', when({ business: id, start, end })], ['Price', inr(price)]]} />
                <Field label="Name" required error={form.error('name')}><Input {...form.bind('name')} autoComplete="name" /></Field>
                <Field label="Mobile number" required error={form.error('phone')}><Input {...form.bind('phone')} type="tel" autoComplete="tel" /></Field>
                <Field label="Anything we should know?" optional><Input value={form.values.notes} onChange={(e) => form.setValue('notes', e.target.value)} /></Field>
                <div className="flex gap-3"><Button variant="outline" onClick={() => setStep(1)}>Back</Button><Button type="submit">Book now</Button></div>
              </form>
            )}
          </>
        )}
      </div>
    </LandingFrame>
  );
}
