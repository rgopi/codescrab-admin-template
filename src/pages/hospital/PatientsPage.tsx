import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import type { DataColumn } from '@/plugins/datatable/DataTable';
import { useStore } from '@/utilities/store';
import { day, dayOffset, fmt, isoDate, PHONE } from '../business/data';
import { num } from '../dashboards/kit';
import { EntityManager } from '../ecommerce/shared';
import { beds, BLOOD, patients, visits, type Patient } from './data';

export default function PatientsPage() {
  const navigate = useNavigate();
  const wards = useStore(beds);
  const today = useStore(visits);
  const columns = useMemo<DataColumn<Patient>[]>(
    () => [
      { key: 'name', header: 'Patient', sortable: true, cell: (p) => <span className="flex items-center gap-3"><Avatar name={p.name} size="sm" /><span><span className="block font-medium text-fg">{p.name}</span><span className="block text-xs text-fg-muted">{p.number}</span></span></span> },
      { key: 'age', header: 'Age', sortable: true, filter: 'range', align: 'end' },
      { key: 'gender', header: 'Gender', filter: 'select' },
      { key: 'blood', header: 'Blood group', filter: 'select' },
      { key: 'condition', header: 'Condition', sortable: true },
      { key: 'allergies', header: 'Allergies', cell: (p) => (p.allergies ? <Badge tone="danger">{p.allergies}</Badge> : <span className="text-fg-muted">None</span>) },
      { key: 'ward', header: 'Bed', accessor: (p) => wards.find((b) => b.patientId === p.id)?.name ?? '' },
      { key: 'lastVisit', header: 'Last visit', sortable: true, cell: (p) => fmt(day(dayOffset(p.lastVisit))) },
    ],
    [wards],
  );
  const actions = useMemo(() => (p: Patient) => [{ id: 'rx', label: 'Write a prescription', icon: 'pill', onSelect: () => navigate(`/hospital/prescriptions?patient=${p.id}`) }], [navigate]);
  return (
    <EntityManager<Patient>
      title="Patients"
      description="Everyone registered here, with allergies and current bed."
      noun="patient"
      icon="user-plus"
      store={patients}
      columns={columns}
      rowActions={actions}
      blank={{ number: `UH-${5001 + patients.get().length}`, name: '', age: 30, gender: 'Female', blood: 'O+', phone: PHONE, city: '', allergies: '', condition: '', lastVisit: isoDate(day(0)) }}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'number', label: 'Patient number', required: true },
        { key: 'age', label: 'Age', type: 'number', required: true },
        { key: 'gender', label: 'Gender', type: 'select', options: ['Female', 'Male', 'Other'] },
        { key: 'blood', label: 'Blood group', type: 'select', options: BLOOD },
        { key: 'phone', label: 'Phone', required: true },
        { key: 'city', label: 'City' },
        { key: 'condition', label: 'Condition' },
        { key: 'allergies', label: 'Allergies', wide: true, hint: 'Shown as a warning when someone writes a prescription.' },
      ]}
      validate={(p, others) => (others.some((o) => o.number === p.number) ? `Patient number ${p.number} is already used.` : p.age < 0 || p.age > 120 ? 'Enter an age from 0 to 120.' : undefined)}
      stats={(rows) => [
        { label: 'Patients', value: num(rows.length), icon: 'users' },
        { label: 'In a bed now', value: num(wards.filter((b) => b.state === 'In use').length), icon: 'bed', tone: 'info' },
        { label: 'Visits today', value: num(today.filter((v) => +day(0) <= +v.start && +v.start < +day(1) && v.status !== 'Cancelled').length), icon: 'stethoscope', tone: 'success' },
        { label: 'With allergies', value: num(rows.filter((p) => p.allergies).length), icon: 'alert-triangle', tone: 'warning' },
      ]}
    />
  );
}
