import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Alert } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select, Textarea } from '@/components/forms/Input';
import { Drawer, Modal } from '@/components/modals/Modal';
import { Logo } from '@/components/navigation/Logo';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { SignaturePad } from '@/plugins/signature/SignaturePad';
import { newId, useStore } from '@/utilities/store';
import { day, dayOffset, fmt, isoDate } from '../business/data';
import { InfoList } from '../ecommerce/shared';
import { allergyHit, amountOf, DOCTORS, MEDICINES, patientLabel, patients, prescriptions, TIMES, type Medicine, type Prescription } from './data';

const medicine = (): Medicine => ({ id: newId('m'), name: '', doses: [1, 0, 0, 1], days: 5, food: 'After food' });

export default function PrescriptionsPage() {
  const all = useStore(prescriptions);
  const people = useStore(patients);
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [edit, setEdit] = useState<Prescription | null>(null);
  const [tried, setTried] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const start = (patientId: string) => {
    setTried(false);
    setEdit({ id: newId('rx'), number: `RX-${1 + Math.max(7000, ...all.map((r) => Number(r.number.slice(3))))}`, patientId, doctorId: DOCTORS[0]!.id, date: isoDate(day(0)), diagnosis: '', medicines: [medicine()], advice: '', next: 0 });
  };
  // Opened from a patient or an appointment.
  const wanted = params.get('patient');
  useEffect(() => {
    if (!wanted) return;
    if (people.some((p) => p.id === wanted)) start(wanted);
    setParams({}, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wanted]);
  const patient = people.find((p) => p.id === edit?.patientId);
  const view = all.find((r) => r.id === openId);
  const viewed = people.find((p) => p.id === view?.patientId);
  const hits = edit && patient ? edit.medicines.filter((m) => m.name && allergyHit(patient.allergies, m.name)) : [];
  const setMed = (id: string, p: Partial<Medicine>) => setEdit((r) => r && { ...r, medicines: r.medicines.map((m) => (m.id === id ? { ...m, ...p } : m)) });
  const medError = (m: Medicine) => (!m.name.trim() ? 'Enter the medicine.' : m.doses.every((d) => !d) ? 'Choose at least one time.' : undefined);
  const save = () => {
    setTried(true);
    if (!edit || !edit.diagnosis.trim() || edit.medicines.some(medError)) return;
    prescriptions.set((x) => [edit, ...x]);
    toast.success('Prescription saved', edit.number);
    setEdit(null);
    setOpenId(edit.id);
  };
  const columns = useMemo<DataColumn<Prescription>[]>(
    () => [
      { key: 'number', header: 'Prescription', sortable: true, cell: (r) => <span className="font-medium text-fg">{r.number}</span> },
      { key: 'patient', header: 'Patient', sortable: true, accessor: (r) => people.find((p) => p.id === r.patientId)?.name ?? 'Removed patient' },
      { key: 'doctor', header: 'Doctor', filter: 'select', accessor: (r) => DOCTORS.find((d) => d.id === r.doctorId)?.name },
      { key: 'diagnosis', header: 'Diagnosis' },
      { key: 'medicines', header: 'Medicines', accessor: (r) => r.medicines.map((m) => m.name).join(', ') },
      { key: 'date', header: 'Date', sortable: true, cell: (r) => fmt(day(dayOffset(r.date))) },
    ],
    [people],
  );
  return (
    <>
      <PageHeader title="Prescriptions" description="Write, sign and print prescriptions." actions={<Button icon="plus" disabled={!people.length} onClick={() => start(people[0]!.id)}>New prescription</Button>} />
      <Card flush><DataTable data={all} columns={columns} rowKey={(r) => r.id} searchable exportFileName="prescriptions" onRowClick={(r) => setOpenId(r.id)} emptyMessage="No prescriptions yet." /></Card>

      <Drawer open={!!edit} onClose={() => setEdit(null)} size="lg" title={edit?.number ?? ''} footer={<><Button variant="ghost" tone="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button icon="check" onClick={save}>Save</Button></>}>
        {edit && (
          <div className="grid gap-4">
            <Field label="Patient"><Select value={edit.patientId} onChange={(e) => setEdit({ ...edit, patientId: e.target.value })}>{people.map((p) => <option key={p.id} value={p.id}>{patientLabel(p)}</option>)}</Select></Field>
            <Field label="Doctor"><Select value={edit.doctorId} onChange={(e) => setEdit({ ...edit, doctorId: e.target.value })}>{DOCTORS.map((d) => <option key={d.id} value={d.id}>{d.name}, {d.detail}</option>)}</Select></Field>
            {patient?.allergies && <Alert tone={hits.length ? 'danger' : 'warning'} title={`Allergic to: ${patient.allergies}`}>{hits.length ? `Check ${hits.map((m) => m.name).join(' and ')} before you save.` : 'Check every medicine against this.'}</Alert>}
            <Field label="Diagnosis" required error={tried && !edit.diagnosis.trim() ? 'Enter the diagnosis.' : undefined}><Input value={edit.diagnosis} onChange={(e) => setEdit({ ...edit, diagnosis: e.target.value })} /></Field>
            <datalist id="medicines">{MEDICINES.map((m) => <option key={m} value={m} />)}</datalist>
            {edit.medicines.map((m, i) => (
              <fieldset key={m.id} className="grid gap-3 rounded-card border border-border p-4">
                <legend className="px-1 text-sm font-medium text-fg">Medicine {i + 1}</legend>
                <Field label="Name" required error={tried ? medError(m) : undefined}><Input list="medicines" value={m.name} onChange={(e) => setMed(m.id, { name: e.target.value })} /></Field>
                <div className="grid grid-cols-4 gap-2">{TIMES.map((t, k) => <Field key={t} label={t}><Input type="number" min={0} max={9} step={0.5} value={m.doses[k]} onChange={(e) => setMed(m.id, { doses: m.doses.map((d, j) => (j === k ? Math.max(0, Number(e.target.value) || 0) : d)) as Medicine['doses'] })} /></Field>)}</div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Days"><Input type="number" min={1} value={m.days} onChange={(e) => setMed(m.id, { days: Math.max(1, Math.round(Number(e.target.value) || 1)) })} /></Field>
                  <Field label="With food"><Select value={m.food} onChange={(e) => setMed(m.id, { food: e.target.value as Medicine['food'] })}><option>After food</option><option>Before food</option><option>Any time</option></Select></Field>
                </div>
                {edit.medicines.length > 1 && <Button size="sm" variant="ghost" tone="danger" className="justify-self-start" onClick={() => setEdit({ ...edit, medicines: edit.medicines.filter((x) => x.id !== m.id) })}>Remove</Button>}
              </fieldset>
            ))}
            <Button variant="outline" icon="plus" onClick={() => setEdit({ ...edit, medicines: [...edit.medicines, medicine()] })}>Add a medicine</Button>
            <Field label="Advice"><Textarea rows={2} value={edit.advice} onChange={(e) => setEdit({ ...edit, advice: e.target.value })} /></Field>
            <Field label="Next visit"><Select value={edit.next} onChange={(e) => setEdit({ ...edit, next: Number(e.target.value) })}><option value={0}>Not needed</option>{[3, 7, 14, 30, 90].map((n) => <option key={n} value={n}>After {n} days</option>)}</Select></Field>
            <div><p className="mb-1.5 text-sm font-medium text-fg">Signature of the doctor</p><SignaturePad label="Signature of the doctor" onChange={(signature) => setEdit((r) => r && { ...r, signature: signature || undefined })} /></div>
          </div>
        )}
      </Drawer>

      <Modal open={!!view} onClose={() => setOpenId(null)} title={view?.number ?? ''} size="lg" footer={<Button icon="printer" onClick={() => window.print()}>Print</Button>}>
        {view && (
          <article className="print-area text-sm text-fg" aria-label={`Prescription ${view.number}`}>
            <header className="flex justify-between border-b border-border pb-4"><div><Logo /><p className="mt-2 font-semibold">Your Hospital Name</p></div><div className="text-end"><p className="font-semibold">{DOCTORS.find((d) => d.id === view.doctorId)?.name}</p><p className="text-fg-muted">{DOCTORS.find((d) => d.id === view.doctorId)?.detail}</p><p className="text-fg-muted">{fmt(day(dayOffset(view.date)))}</p></div></header>
            <InfoList className="py-4 sm:grid-cols-2 sm:gap-x-10" items={[['Patient', viewed?.name ?? 'Removed patient'], ['Patient number', viewed?.number ?? '—'], ['Age', viewed?.age ?? '—'], ['Allergies', viewed?.allergies || 'None'], ['Diagnosis', view.diagnosis]]} />
            <div className="overflow-x-auto">
              <table className="w-full min-w-[30rem] border-y border-border">
                <thead><tr className="border-b border-border"><th scope="col" className="py-2 text-start font-semibold">Medicine</th>{TIMES.map((t) => <th key={t} scope="col" className="py-2 text-center font-semibold">{t}</th>)}<th scope="col" className="py-2 text-end font-semibold">Days</th><th scope="col" className="py-2 text-end font-semibold">In all</th></tr></thead>
                <tbody>{view.medicines.map((m) => <tr key={m.id} className="border-b border-border last:border-0"><td className="py-2">{m.name}<span className="block text-xs text-fg-muted">{m.food}</span></td>{m.doses.map((d, i) => <td key={i} className="py-2 text-center tabular-nums">{d || '—'}</td>)}<td className="py-2 text-end">{m.days}</td><td className="py-2 text-end">{amountOf(m)}</td></tr>)}</tbody>
              </table>
            </div>
            {view.advice && <p className="mt-4"><strong>Advice:</strong> {view.advice}</p>}
            {view.next > 0 && <p className="mt-1"><strong>Next visit:</strong> {fmt(day(dayOffset(view.date) + view.next))}</p>}
            <div className="mt-8 ms-auto w-48 text-center">
              {view.signature && <img src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(view.signature)}`} alt="Signature of the doctor" className="mx-auto h-16 rounded bg-white" />}
              <p className="border-t border-border-strong pt-1 text-xs text-fg-muted">Signature of the doctor</p>
            </div>
          </article>
        )}
      </Modal>
    </>
  );
}
