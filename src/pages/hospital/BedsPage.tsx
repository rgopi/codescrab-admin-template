import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Card, StatCard } from '@/components/cards/Card';
import { Badge, Progress } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Icon } from '@/icons/Icon';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { cn } from '@/utilities/cn';
import { useStore } from '@/utilities/store';
import { softStatic } from '@/utilities/tones';
import { day, dayOffset, fmt, isoDate } from '../business/data';
import { inr, num, pct } from '../dashboards/kit';
import { InfoList, statGrid } from '../ecommerce/shared';
import { BED_TONE, beds, DOCTORS, patientLabel, patients, rateOf, WARDS, type Bed, type BedState } from './data';

const ICON: Record<BedState, string> = { Free: 'bed', 'In use': 'user', Cleaning: 'refresh', 'Out of service': 'lock' };

export default function BedsPage() {
  const all = useStore(beds);
  const people = useStore(patients);
  const toast = useToast();
  const dialogs = useDialogs();
  const [show, setShow] = useState<BedState | ''>('');
  const [openId, setOpenId] = useState<string | null>(null);
  const [patientId, setPatient] = useState('');
  const [doctorId, setDoctor] = useState(DOCTORS[0]!.id);
  const [target, setTarget] = useState('');
  const bed = all.find((b) => b.id === openId);
  const who = people.find((p) => p.id === bed?.patientId);
  const waiting = people.filter((p) => !all.some((b) => b.patientId === p.id));
  const free = all.filter((b) => b.state === 'Free');
  const chosen = waiting.some((p) => p.id === patientId) ? patientId : (waiting[0]?.id ?? '');
  const to = free.some((b) => b.id === target) ? target : (free[0]?.id ?? '');
  const patch = (changes: Record<string, Partial<Bed>>) => beds.set((x) => x.map((b) => (changes[b.id] ? { ...b, ...changes[b.id] } : b)));
  const nobody = { patientId: undefined, since: undefined, doctorId: undefined };
  const count = (s: BedState, ward?: string) => all.filter((b) => b.state === s && (!ward || b.ward === ward)).length;
  const usable = all.length - count('Out of service');
  const stay = bed?.since ? Math.max(1, -dayOffset(bed.since)) : 0;
  const close = () => setOpenId(null);
  return (
    <>
      <PageHeader title="Wards and beds" description="Select a bed to admit, move or discharge a patient." />
      <div className={statGrid}>
        <StatCard label="Beds in use" value={`${count('In use')} of ${usable}`} changeLabel={pct((count('In use') / usable) * 100, 0)} icon="bed" />
        <StatCard label="Free" value={num(count('Free'))} changeLabel="Ready now" icon="check" tone="success" />
        <StatCard label="Being cleaned" value={num(count('Cleaning'))} changeLabel="Ready soon" icon="refresh" tone="warning" />
        <StatCard label="Out of service" value={num(count('Out of service'))} changeLabel="Not counted" icon="lock" tone="secondary" />
      </div>
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Show beds">
        {(['', 'Free', 'In use', 'Cleaning', 'Out of service'] as const).map((s) => <button key={s} type="button" aria-pressed={show === s} onClick={() => setShow(s)} className={cn('rounded-full border px-3 py-1.5 text-sm', show === s ? 'border-primary bg-primary text-on-primary' : 'border-border bg-surface text-fg-muted hover:text-fg')}>{s || 'All beds'}</button>)}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        {WARDS.map(([ward, n, rate]) => (
          <Card key={ward} title={ward} subtitle={`${inr(rate)} for each day`} actions={<div className="w-28"><Progress value={count('In use', ward)} max={n} size="sm" label={`${ward}, beds in use`} hideLabel /><p className="mt-1 text-end text-xs text-fg-muted">{count('In use', ward)} of {n} in use</p></div>}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {all.filter((b) => b.ward === ward).map((b) => {
                const p = people.find((x) => x.id === b.patientId);
                return (
                  <li key={b.id}>
                    <button type="button" onClick={() => setOpenId(b.id)} className={cn('flex size-full flex-col rounded-control px-3 py-2.5 text-start hover:ring-2 hover:ring-ring', softStatic[BED_TONE[b.state]], show && show !== b.state && 'opacity-30')}>
                      <span className="flex items-center justify-between font-semibold">{b.name}<Icon name={ICON[b.state]} size={16} /></span>
                      <span className="mt-1 truncate text-xs">{p?.name ?? b.state}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        ))}
      </div>
      <Modal open={!!bed} onClose={close} title={bed ? `Bed ${bed.name}, ${bed.ward}` : ''}>
        {bed && (
          <div className="grid gap-4">
            <div><Badge tone={BED_TONE[bed.state]} dot>{bed.state}</Badge></div>
            {bed.state === 'In use' && who && (
              <>
                <InfoList items={[['Patient', patientLabel(who)], ['Age', who.age], ['Blood group', who.blood], ['Allergies', who.allergies || 'None'], ['Doctor', DOCTORS.find((d) => d.id === bed.doctorId)?.name], ['Admitted', fmt(day(dayOffset(bed.since!)))], ['Bed cost so far', `${inr(stay * rateOf(bed.ward))} for ${stay} ${stay === 1 ? 'day' : 'days'}`]]} />
                <div className="flex items-end gap-2 border-t border-border pt-4">
                  <Field label="Move to" className="flex-1"><Select value={to} onChange={(e) => setTarget(e.target.value)} disabled={!free.length}>{free.map((b) => <option key={b.id} value={b.id}>{b.name}, {b.ward}</option>)}</Select></Field>
                  <Button variant="outline" disabled={!to} onClick={() => { patch({ [to]: { state: 'In use', patientId: bed.patientId, since: bed.since, doctorId: bed.doctorId }, [bed.id]: { ...nobody, state: 'Cleaning' } }); toast.success(`${who.name} is now in bed ${to}`); close(); }}>Move</Button>
                </div>
                <Button tone="danger" variant="outline" onClick={async () => {
                  if (!(await dialogs.confirm({ title: `Discharge ${who.name}?`, message: `Bed ${bed.name} will be marked for cleaning.`, confirmLabel: 'Discharge', tone: 'warning' }))) return;
                  patch({ [bed.id]: { ...nobody, state: 'Cleaning' } });
                  toast.success(`${who.name} is discharged`);
                  close();
                }}>Discharge</Button>
              </>
            )}
            {bed.state === 'In use' && !who && <><p className="text-sm text-fg-muted">This patient was removed from the list.</p><Button onClick={() => patch({ [bed.id]: { ...nobody, state: 'Cleaning' } })}>Clear the bed</Button></>}
            {bed.state === 'Free' && (
              <>
                {waiting.length ? <>
                  <Field label="Patient"><Select value={chosen} onChange={(e) => setPatient(e.target.value)}>{waiting.map((p) => <option key={p.id} value={p.id}>{patientLabel(p)}</option>)}</Select></Field>
                  <Field label="Doctor"><Select value={doctorId} onChange={(e) => setDoctor(e.target.value)}>{DOCTORS.map((d) => <option key={d.id} value={d.id}>{d.name}, {d.detail}</option>)}</Select></Field>
                  <Button icon="bed" onClick={() => { patch({ [bed.id]: { state: 'In use', patientId: chosen, since: isoDate(day(0)), doctorId } }); toast.success(`${people.find((p) => p.id === chosen)?.name} is admitted`, `Bed ${bed.name}`); close(); }}>Admit</Button>
                </> : <p className="text-sm text-fg-muted">Every registered patient already has a bed.</p>}
                <Button variant="ghost" tone="secondary" onClick={() => patch({ [bed.id]: { state: 'Out of service' } })}>Take out of service</Button>
              </>
            )}
            {(bed.state === 'Cleaning' || bed.state === 'Out of service') && <Button icon="check" onClick={() => { patch({ [bed.id]: { state: 'Free' } }); toast.success(`Bed ${bed.name} is ready`); close(); }}>Ready for a patient</Button>}
          </div>
        )}
      </Modal>
    </>
  );
}
