import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { FilterPills } from '@/components/buttons/FilterPills';
import { Card } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input } from '@/components/forms/Input';
import { rules, useForm } from '@/components/forms/validation';
import { Stepper } from '@/components/navigation/Stepper';
import { Icon } from '@/icons/Icon';
import { addDays } from '@/plugins/datepicker/dates';
import { SAMPLE_IMAGES } from '@/plugins/media/sampleImages';
import { SeatMap } from '@/plugins/seats/SeatMap';
import { priceOfSeats, toggleSeat } from '@/plugins/seats/seats';
import { cn } from '@/utilities/cn';
import { newId, useStore } from '@/utilities/store';
import { isoDate } from '../business/data';
import { inr } from '../dashboards/kit';
import { InfoList } from '../ecommerce/shared';
import { LandingFrame } from '../landing/kit';
import { cinemaBookings, demoReference, FILMS, hallFor, halls, MAX_SEATS, showKey, takenFor, TIMES, type CinemaBooking } from './data';

const DAYS = Array.from({ length: 5 }, (_, i) => addDays(new Date(), i)).map((d, i) => ({ value: isoDate(d), label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) }));

export default function CinemaPage() {
  const list = useStore(halls);
  const booked = useStore(cinemaBookings);
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [date, setDate] = useState(DAYS[0]!.value);
  const [filmId, setFilmId] = useState(FILMS[0]!.id);
  const [time, setTime] = useState<string>(TIMES[2]);
  const [seats, setSeats] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<CinemaBooking | null>(null);
  const form = useForm({ name: '', email: '' }, { name: [rules.required('Enter your name.')], email: [rules.required('Enter your email address.'), rules.email()] });
  const film = FILMS.find((f) => f.id === filmId)!;
  const hall = hallFor(list, filmId, time);
  const show = showKey(filmId, date, time, hall.id);
  const taken = takenFor(hall, show, booked);
  const total = priceOfSeats(hall, seats);
  const day = DAYS.find((d) => d.value === date)!.label;
  const go = (n: number) => { setStep(n); window.scrollTo({ top: 0 }); };
  const choose = (id: string, t: string) => { setFilmId(id); setTime(t); setSeats([]); go(1); };
  const toggle = (id: string) => {
    const next = toggleSeat(seats, id, MAX_SEATS);
    if (next === seats) toast.info(`You can book ${MAX_SEATS} seats at most`);
    setSeats(next);
  };
  const book = form.handleSubmit(async (v) => {
    setBusy(true);
    await new Promise((r) => setTimeout(r, 800));
    setBusy(false);
    // Somebody may have booked a seat in another tab in the meantime.
    const gone = takenFor(hall, show, cinemaBookings.get()).filter((s) => seats.includes(s));
    if (gone.length) { setSeats(seats.filter((s) => !gone.includes(s))); go(1); toast.error('Some seats were just taken', gone.join(', ')); return; }
    const made: CinemaBooking = { id: newId('cb'), show, reference: demoReference(), film: film.title, hall: hall.name, when: `${day}, ${time}`, seats, name: v.name.trim(), email: v.email.trim(), total };
    cinemaBookings.set((l) => [made, ...l]);
    setDone(made);
    window.scrollTo({ top: 0 });
  });
  const summary = <InfoList items={[['Film', film.title], ['When', `${day}, ${time}`], ['Where', hall.name], ['Seats', seats.length ? seats.join(', ') : 'None yet'], ['Total', inr(total)]]} />;
  return (
    <LandingFrame brand={{ name: 'Your cinema', icon: 'film' }} links={[{ id: 'halls', label: 'Hall builder', href: '/cinema/halls' }]} footer={[{ title: 'Contact', links: [['support@yourdomain.com', 'mailto:support@yourdomain.com']] }]}>
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        {done ? (
          <div className="mx-auto max-w-md text-center">
            <span className="mx-auto grid size-16 place-items-center rounded-full bg-success-soft text-success-soft-fg"><Icon name="ticket" size={30} /></span>
            <h1 className="mt-5 text-3xl font-bold text-fg">Enjoy the film</h1>
            <p className="mt-2 text-fg-muted">Your demo reference is <b className="text-fg">{done.reference}</b>. No payment was made and no ticket is valid.</p>
            <InfoList className="mt-6 rounded-card border border-border p-5 text-start" items={[['Film', done.film], ['When', done.when], ['Where', done.hall], ['Seats', done.seats.join(', ')], ['Total', inr(done.total)]]} />
            <Button className="mt-6" onClick={() => { setDone(null); setSeats([]); form.reset(); go(0); }}>Book again</Button>
          </div>
        ) : (
          <>
            <h1 className="text-3xl font-bold tracking-tight text-fg">Book cinema seats</h1>
            <Stepper className="mt-6 mb-8 max-w-2xl" current={step} onStepClick={(i) => i < step && go(i)} steps={[{ id: 'film', title: 'Film' }, { id: 'seats', title: 'Seats' }, { id: 'pay', title: 'Your details' }]} />
            {step === 0 && (
              <>
                <FilterPills label="Day" value={date} onChange={(d) => { setDate(d); setSeats([]); }} options={DAYS} />
                <ul className="mt-6 grid gap-5">
                  {FILMS.map((f) => (
                    <li key={f.id} className="grid overflow-hidden rounded-card border border-border bg-surface sm:grid-cols-[15rem_1fr]">
                      <img src={SAMPLE_IMAGES.find((i) => i.id === f.image)?.src} alt="" className="h-44 w-full object-cover sm:h-full" />
                      <div className="p-5 sm:p-6"><h2 className="text-xl font-bold text-fg">{f.title}</h2><p className="text-sm text-fg-muted">{f.kind}, {f.language}, {f.minutes} minutes</p><p className="mt-3 text-fg">{f.summary}</p><div className="mt-5 flex flex-wrap gap-2">{TIMES.map((t) => <Button key={t} variant="outline" aria-label={`${f.title} at ${t}, ${hallFor(list, f.id, t).name}`} onClick={() => choose(f.id, t)}>{t}</Button>)}</div></div>
                    </li>
                  ))}
                </ul>
              </>
            )}
            {step > 0 && (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
                {step === 1 ? (
                  <Card title={hall.name} subtitle={`${film.title}, ${day}, ${time}`}><SeatMap key={show} plan={hall} label={`Seats in ${hall.name}`} selected={seats} taken={taken} onToggle={toggle} format={inr} /></Card>
                ) : (
                  <Card title="Your details">
                    <form id="cinema-form" noValidate className="grid max-w-md gap-4" onSubmit={book}>
                      <Field label="Name" required error={form.error('name')}><Input {...form.bind('name')} autoComplete="name" /></Field>
                      <Field label="Email" required error={form.error('email')}><Input {...form.bind('email')} type="email" autoComplete="email" placeholder="user@example.com" /></Field>
                      <Alert tone="info">This is a demo. Nothing is charged and no email is sent.</Alert>
                    </form>
                  </Card>
                )}
                <aside aria-label="Your booking" className="lg:sticky lg:top-24"><Card title="Your booking">{summary}<div className={cn('mt-5 grid gap-2')}>{step === 1 ? <Button block disabled={!seats.length} onClick={() => go(2)}>{seats.length ? `Continue with ${seats.length} ${seats.length === 1 ? 'seat' : 'seats'}` : 'Choose a seat'}</Button> : <Button block type="submit" form="cinema-form" loading={busy} loadingStyle="line">Book for {inr(total)}</Button>}<Button block variant="ghost" onClick={() => go(step - 1)}>Back</Button></div></Card></aside>
              </div>
            )}
          </>
        )}
      </div>
    </LandingFrame>
  );
}
