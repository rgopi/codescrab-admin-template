import { useState, type FormEvent } from 'react';
import { Button } from '@/components/buttons/Button';
import { FilterPills } from '@/components/buttons/FilterPills';
import { Card } from '@/components/cards/Card';
import { Alert, Badge, EmptyState, Skeleton } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { Stepper } from '@/components/navigation/Stepper';
import { Icon } from '@/icons/Icon';
import { addDays } from '@/plugins/datepicker/dates';
import { SeatMap } from '@/plugins/seats/SeatMap';
import { planTotals, priceOfSeats, toggleSeat } from '@/plugins/seats/seats';
import { newId, useStore } from '@/utilities/store';
import { isoDate } from '../business/data';
import { demoReference } from '../cinema/data';
import { inr } from '../dashboards/kit';
import { InfoList } from '../ecommerce/shared';
import { LandingFrame } from '../landing/kit';
import { arrival, busBookings, CITIES, duration, findTrips, MAX_PASSENGERS, passengerErrors, takenOn, tripKey, type BusBooking, type Trip } from './data';

const today = () => isoDate(new Date());
const nice = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
type Kind = 'All' | Trip['kind'];

export default function BusPage() {
  const booked = useStore(busBookings);
  const toast = useToast();
  const [search, setSearch] = useState({ from: 'Chennai', to: 'Coimbatore', date: isoDate(addDays(new Date(), 1)), people: 1 });
  const [asked, setAsked] = useState<typeof search | null>(null);
  const [loading, setLoading] = useState(false);
  const [tried, setTried] = useState(false);
  const [kind, setKind] = useState<Kind>('All');
  const [order, setOrder] = useState<'early' | 'cheap' | 'fast'>('early');
  const [step, setStep] = useState(0);
  const [trip, setTrip] = useState<Trip | null>(null);
  const [seats, setSeats] = useState<string[]>([]);
  const [people, setPeople] = useState<{ name: string; age: string }[]>([]);
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<BusBooking | null>(null);
  const contact = useForm({ email: '', phone: '' }, { email: [rules.required('Enter your email address.'), rules.email()], phone: [rules.required('Enter your mobile number.'), rules.phoneIN()] });

  const problem = search.from === search.to ? 'Choose two different places.' : !search.date || search.date < today() ? 'Choose today or a later day.' : undefined;
  const go = (n: number) => { setStep(n); window.scrollTo({ top: 0 }); };
  const find = (e: FormEvent) => {
    e.preventDefault();
    setTried(true);
    if (problem) return;
    setAsked(search);
    setLoading(true);
    // Stands in for the request to your API.
    setTimeout(() => setLoading(false), 600);
  };
  const trips = asked ? findTrips(asked.from, asked.to).filter((t) => kind === 'All' || t.kind === kind).sort((a, b) => (order === 'cheap' ? a.price - b.price : order === 'fast' ? a.minutes - b.minutes : a.departs.localeCompare(b.departs))) : [];
  const choose = (t: Trip) => { setTrip(t); setSeats([]); go(1); };
  const count = asked?.people ?? 1;
  const taken = trip && asked ? takenOn(trip, asked.date, booked) : [];
  const total = trip ? priceOfSeats(trip.plan, seats) : 0;
  const toggle = (id: string) => {
    const next = toggleSeat(seats, id, count);
    if (next === seats) toast.info(`You chose ${count} ${count === 1 ? 'passenger' : 'passengers'}`, 'Take back a seat first, or search again for more people.');
    setSeats(next);
  };
  const book = contact.handleSubmit(async (v) => {
    if (!trip || !asked || people.some((p) => { const e = passengerErrors(p); return e.name || e.age; })) return;
    setBusy(true);
    await new Promise((r) => setTimeout(r, 800));
    setBusy(false);
    const gone = takenOn(trip, asked.date, busBookings.get()).filter((s) => seats.includes(s));
    if (gone.length) { setSeats(seats.filter((s) => !gone.includes(s))); go(1); toast.error('Some seats were just taken', gone.join(', ')); return; }
    const made: BusBooking = { id: newId('bb'), trip: tripKey(trip, asked.date), reference: demoReference(), route: `${asked.from} to ${asked.to}`, when: `${nice(asked.date)}, ${trip.departs}`, passengers: people.map((p, i) => ({ name: p.name.trim(), age: p.age.trim(), seat: seats[i]! })), email: v.email.trim(), phone: v.phone.trim(), total };
    busBookings.set((l) => [made, ...l]);
    setDone(made);
    window.scrollTo({ top: 0 });
  });
  const restart = () => { setDone(null); setTrip(null); setSeats([]); setPeople([]); setChecked(false); contact.reset(); go(0); };
  return (
    <LandingFrame brand={{ name: 'Your bus company', icon: 'bus' }} links={[{ id: 'search', label: 'Find a bus', href: '/bus' }]} footer={[{ title: 'Contact', links: [['support@yourdomain.com', 'mailto:support@yourdomain.com']] }]}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {done ? (
          <div className="mx-auto max-w-lg text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success-soft-fg"><Icon name="bus" size={30} /></span>
            <h1 className="mt-5 text-3xl font-bold text-fg">Your seats are booked</h1>
            <p className="mt-2 text-fg-muted">Your demo reference is <b className="text-fg">{done.reference}</b>. No payment was made and no ticket is valid.</p>
            <InfoList className="mt-6 rounded-card border border-border p-5 text-start" items={[['Route', done.route], ['Leaves', done.when], ...done.passengers.map((p): [string, string] => [`Seat ${p.seat}`, `${p.name}, ${p.age}`]), ['Total', inr(done.total)]]} />
            <Button className="mt-6" onClick={restart}>Book another trip</Button>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold tracking-tight text-fg">Find a bus</h1>
            <Stepper className="mt-6 mb-8 max-w-2xl" current={step} onStepClick={(i) => i < step && go(i)} steps={[{ id: 'bus', title: 'Bus' }, { id: 'seats', title: 'Seats' }, { id: 'people', title: 'Passengers' }]} />
            {step === 0 && (
              <>
                <Card>
                  <form noValidate onSubmit={find} className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_1fr_8rem_auto]">
                    <Field label="From"><Select value={search.from} onChange={(e) => setSearch({ ...search, from: e.target.value })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
                    <Button variant="ghost" tone="secondary" icon="transfer" iconOnly aria-label="Swap the places" className="justify-self-start" onClick={() => setSearch({ ...search, from: search.to, to: search.from })} />
                    <Field label="To"><Select value={search.to} onChange={(e) => setSearch({ ...search, to: e.target.value })}>{CITIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
                    <Field label="Day"><Input type="date" min={today()} value={search.date} onChange={(e) => setSearch({ ...search, date: e.target.value })} /></Field>
                    <Field label="Passengers"><Select value={search.people} onChange={(e) => setSearch({ ...search, people: Number(e.target.value) })}>{Array.from({ length: MAX_PASSENGERS }, (_, i) => <option key={i}>{i + 1}</option>)}</Select></Field>
                    <Button type="submit" icon="search">Search</Button>
                  </form>
                  {tried && problem && <p role="alert" className="mt-3 text-sm text-danger-soft-fg">{problem}</p>}
                </Card>
                {!asked ? <p className="mt-10 text-center text-fg-muted">Choose two places and a day to see the buses.</p> : loading ? <div role="status" aria-label="Loading buses" className="mt-8 grid gap-4">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-28" />)}</div> : (
                  <section aria-labelledby="buses" className="mt-8">
                    <div className="mb-5 flex flex-wrap items-center gap-3"><h2 id="buses" className="me-auto text-lg font-semibold text-fg">{asked.from} to {asked.to}, {nice(asked.date)}</h2><FilterPills label="Kind of bus" value={kind} onChange={setKind} options={['All', 'Seats', 'Sleeper']} /><Select aria-label="Order" value={order} onChange={(e) => setOrder(e.target.value as typeof order)} className="w-40"><option value="early">Earliest first</option><option value="cheap">Lowest price</option><option value="fast">Shortest trip</option></Select></div>
                    {trips.length ? <ul className="grid gap-4">{trips.map((t) => {
                      const free = planTotals(t.plan).seats - takenOn(t, asked.date, booked).length;
                      const end = arrival(t);
                      return (
                        <li key={t.id}><Card><div className="flex flex-wrap items-center gap-x-8 gap-y-4">
                          <div className="min-w-40 flex-1"><h3 className="font-semibold text-fg">{t.operator}</h3><p className="text-sm text-fg-muted">{t.kind}, {t.ac ? 'air conditioned' : 'no air conditioning'}</p><div className="mt-2 flex flex-wrap gap-1.5">{t.extras.map((x) => <Badge key={x} size="sm" tone="secondary">{x}</Badge>)}</div></div>
                          <p className="flex items-center gap-4 tabular-nums"><b className="text-xl text-fg">{t.departs}</b><span className="text-center text-xs text-fg-muted">{duration(t.minutes)}<span aria-hidden="true" className="mt-0.5 block w-16 border-t border-border-strong" /></span><span><b className="text-xl text-fg">{end.time}</b>{end.nextDay && <span className="block text-xs text-fg-muted">next day</span>}</span></p>
                          <div className="ms-auto flex items-center gap-5"><p className="text-end"><b className="block text-xl text-fg">{inr(t.price)}</b><span className="text-sm text-fg-muted">{free} free</span></p><Button disabled={free < asked.people} onClick={() => choose(t)} aria-label={`Choose seats, ${t.operator} at ${t.departs}`}>{free < asked.people ? 'Too few seats' : 'Choose seats'}</Button></div>
                        </div></Card></li>
                      );
                    })}</ul> : <EmptyState icon="bus" title="No bus matches" description="Choose another kind of bus." />}
                  </section>
                )}
              </>
            )}
            {step > 0 && trip && asked && (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
                {step === 1 ? (
                  <Card title={`Choose ${count} ${count === 1 ? 'seat' : 'seats'}`} subtitle={`${trip.operator}, ${trip.kind.toLowerCase()}`}><SeatMap plan={trip.plan} label="Seats in the bus" selected={seats} taken={taken} onToggle={toggle} format={inr} /></Card>
                ) : (
                  <form id="bus-form" noValidate className="grid gap-6" onSubmit={(e) => { setChecked(true); void book(e); }}>
                    <Card title="Passengers"><div className="grid gap-5">{people.map((p, i) => {
                      const err = passengerErrors(p);
                      const set = (x: Partial<typeof p>) => setPeople(people.map((o, k) => (k === i ? { ...o, ...x } : o)));
                      return <fieldset key={seats[i]} className="grid gap-4 sm:grid-cols-[1fr_8rem]"><legend className="mb-2 font-medium text-fg">Seat {seats[i]}</legend><Field label="Name" required error={checked && err.name}><Input value={p.name} onChange={(e) => set({ name: e.target.value })} /></Field><Field label="Age" required error={checked && err.age}><Input inputMode="numeric" value={p.age} onChange={(e) => set({ age: e.target.value })} /></Field></fieldset>;
                    })}</div></Card>
                    <Card title="Where can we reach you?"><div className="grid gap-4 sm:grid-cols-2"><Field label="Email" required error={contact.error('email')}><Input {...contact.bind('email')} type="email" autoComplete="email" placeholder="user@example.com" /></Field><Field label="Mobile number" required error={contact.error('phone')}><Input {...contact.bind('phone')} type="tel" autoComplete="tel" placeholder="+91 9876XXXXXX" /></Field></div><Alert tone="info" className="mt-5">This is a demo. Nothing is charged and no message is sent.</Alert></Card>
                  </form>
                )}
                <aside aria-label="Your trip" className="lg:sticky lg:top-24"><Card title="Your trip"><InfoList items={[['Route', `${asked.from} to ${asked.to}`], ['Leaves', `${nice(asked.date)}, ${trip.departs}`], ['Arrives', arrival(trip).time], ['Seats', seats.length ? seats.join(', ') : 'None yet'], ['Total', inr(total)]]} /><div className="mt-5 grid gap-2">{step === 1 ? <Button block disabled={seats.length !== count} onClick={() => { setPeople(seats.map((_, i) => people[i] ?? { name: '', age: '' })); setChecked(false); go(2); }}>{seats.length === count ? 'Continue' : `Choose ${count - seats.length} more`}</Button> : <Button block type="submit" form="bus-form" loading={busy} loadingStyle="line">Book for {inr(total)}</Button>}<Button block variant="ghost" onClick={() => go(step - 1)}>Back</Button></div></Card></aside>
              </div>
            )}
          </>
        )}
      </div>
    </LandingFrame>
  );
}
