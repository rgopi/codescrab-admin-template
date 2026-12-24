import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, buttonClass } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { addDays } from '@/plugins/datepicker/dates';
import { ResourceScheduler } from '@/plugins/scheduler/ResourceScheduler';
import { newId, useStore } from '@/utilities/store';
import { day } from '../business/data';
import { num } from '../dashboards/kit';
import { statGrid } from '../ecommerce/shared';
import { DOCTORS, patientLabel, patients, visitItem, VISIT_TONE, visits, type Visit, type VisitStatus } from './data';

const NEXT: Partial<Record<VisitStatus, [string, VisitStatus]>> = { Booked: ['Patient has arrived', 'Arrived'], Arrived: ['Send to the doctor', 'With the doctor'], 'With the doctor': ['Finish the visit', 'Finished'] };
const HOURS: [number, number] = [8, 18];
const time = (d: Date) => d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });

export default function AppointmentsPage() {
  const all = useStore(visits);
  const people = useStore(patients);
  const toast = useToast();
  const [date, setDate] = useState(day(0));
  const [edit, setEdit] = useState<Visit | null>(null);
  const open = all.filter((v) => v.status !== 'Cancelled');
  const here = open.filter((v) => v.start >= date && v.start < addDays(date, 1));
  const isNew = !!edit && !all.some((v) => v.id === edit.id);
  const clash = edit && edit.status !== 'Cancelled' && open.find((v) => v.id !== edit.id && v.doctorId === edit.doctorId && v.start < edit.end && edit.start < v.end);
  const minutes = edit ? (+edit.end - +edit.start) / 60_000 : 30;
  const slot = (doctorId: string, start: Date): Visit => ({ id: newId('v'), patientId: people[0]?.id ?? '', doctorId, start, end: new Date(+start + 30 * 60_000), reason: '', status: 'Booked' });
  const save = (v: Visit) => {
    visits.set((x) => (x.some((y) => y.id === v.id) ? x.map((y) => (y.id === v.id ? v : y)) : [...x, v]));
    setEdit(null);
  };
  const late = edit && (edit.end.getHours() * 60 + edit.end.getMinutes() > HOURS[1] * 60 || edit.start.getHours() < HOURS[0] || edit.end.getDate() !== edit.start.getDate());
  return (
    <>
      <PageHeader title="Appointments" description="The day of every doctor. Drag a visit to another time or doctor." actions={<Button icon="plus" onClick={() => setEdit(slot(DOCTORS[0]!.id, new Date(date.getFullYear(), date.getMonth(), date.getDate(), HOURS[0])))}>New appointment</Button>} />
      <div className={statGrid}>
        <StatCard label="Appointments" value={num(here.length)} changeLabel="On this day" icon="calendar" />
        <StatCard label="Waiting now" value={num(here.filter((v) => v.status === 'Arrived').length)} changeLabel="In the waiting room" icon="clock" tone="warning" />
        <StatCard label="With the doctor" value={num(here.filter((v) => v.status === 'With the doctor').length)} changeLabel="Now" icon="stethoscope" tone="info" />
        <StatCard label="Finished" value={num(here.filter((v) => v.status === 'Finished').length)} changeLabel="On this day" icon="check" tone="success" />
      </div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Button variant="outline" icon="chevron-left" iconOnly aria-label="Previous day" className="rtl:-scale-x-100" onClick={() => setDate(addDays(date, -1))} />
        <Button variant="outline" onClick={() => setDate(day(0))}>Today</Button>
        <Button variant="outline" icon="chevron-right" iconOnly aria-label="Next day" className="rtl:-scale-x-100" onClick={() => setDate(addDays(date, 1))} />
        <p aria-live="polite" className="ms-1 font-medium text-fg">{date.toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <div className="ms-auto flex flex-wrap gap-2">{(Object.keys(VISIT_TONE) as VisitStatus[]).slice(0, 4).map((s) => <Badge key={s} tone={VISIT_TONE[s]} dot>{s}</Badge>)}</div>
      </div>
      <ResourceScheduler
        resources={DOCTORS}
        resourceLabel="Doctor"
        items={open.map((v) => visitItem(v, people))}
        date={date}
        hours={HOURS}
        stepMinutes={15}
        columnWidth={150}
        onItemClick={(i) => setEdit(all.find((v) => v.id === i.id) ?? null)}
        onSlotClick={(r, start) => setEdit(slot(r.id, start))}
        onConflict={(i, o) => toast.error('Already booked', `${DOCTORS.find((d) => d.id === i.resourceId)?.name} sees ${o[0]!.title} then.`)}
        onItemChange={(i) => visits.set((x) => x.map((v) => (v.id === i.id ? { ...v, doctorId: i.resourceId, start: i.start, end: i.end } : v)))}
      />
      <Modal
        open={!!edit}
        onClose={() => setEdit(null)}
        title={isNew ? 'New appointment' : 'Appointment'}
        footer={edit && (
          <>
            {!isNew && edit.status !== 'Finished' && <Button variant="ghost" tone="danger" className="me-auto" onClick={() => { save({ ...edit, status: 'Cancelled' }); toast.info('Appointment cancelled'); }}>Cancel visit</Button>}
            <Button variant="outline" disabled={!!clash || !!late || !edit.patientId} onClick={() => { save(edit); toast.success(isNew ? 'Appointment booked' : 'Appointment saved'); }}>{isNew ? 'Book' : 'Save'}</Button>
            {!isNew && NEXT[edit.status] && <Button onClick={() => save({ ...edit, status: NEXT[edit.status]![1] })}>{NEXT[edit.status]![0]}</Button>}
          </>
        )}
      >
        {edit && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Patient" className="sm:col-span-2"><Select value={edit.patientId} onChange={(e) => setEdit({ ...edit, patientId: e.target.value })}>{people.map((p) => <option key={p.id} value={p.id}>{patientLabel(p)}</option>)}</Select></Field>
            <Field label="Doctor" className="sm:col-span-2"><Select value={edit.doctorId} onChange={(e) => setEdit({ ...edit, doctorId: e.target.value })}>{DOCTORS.map((d) => <option key={d.id} value={d.id}>{d.name}, {d.detail}</option>)}</Select></Field>
            <Field label="Time" error={clash ? `Taken until ${time(clash.end)}.` : late ? 'Open from 8 am to 6 pm.' : undefined}><Input type="time" step={900} value={`${String(edit.start.getHours()).padStart(2, '0')}:${String(edit.start.getMinutes()).padStart(2, '0')}`} onChange={(e) => { if (!e.target.value) return; const [h, m] = e.target.value.split(':').map(Number); const start = new Date(edit.start.getFullYear(), edit.start.getMonth(), edit.start.getDate(), h, m); setEdit({ ...edit, start, end: new Date(+start + minutes * 60_000) }); }} /></Field>
            <Field label="Length"><Select value={minutes} onChange={(e) => setEdit({ ...edit, end: new Date(+edit.start + Number(e.target.value) * 60_000) })}>{[...new Set([15, 30, 45, 60, minutes])].sort((a, b) => a - b).map((m) => <option key={m} value={m}>{m} minutes</option>)}</Select></Field>
            <Field label="Reason" className="sm:col-span-2"><Input value={edit.reason} onChange={(e) => setEdit({ ...edit, reason: e.target.value })} /></Field>
            {!isNew && <p className="flex items-center gap-3 text-sm sm:col-span-2"><Badge tone={VISIT_TONE[edit.status]} dot>{edit.status}</Badge><Link to={`/hospital/prescriptions?patient=${edit.patientId}`} className={buttonClass({ variant: 'link', size: 'sm' })}>Write a prescription</Link></p>}
          </div>
        )}
      </Modal>
    </>
  );
}
