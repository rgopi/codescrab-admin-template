import { Avatar } from '@/components/data/Display';
import type { DataColumn } from '@/plugins/datatable/DataTable';
import { day, dayOffset, fmt, PHONE } from '../business/data';
import { num } from '../dashboards/kit';
import { EntityManager, ToneBadge } from '../ecommerce/shared';
import { CLASSES, students, type Student } from './data';

const COLUMNS: DataColumn<Student>[] = [
  { key: 'name', header: 'Student', sortable: true, cell: (s) => <span className="flex items-center gap-3"><Avatar name={s.name} size="sm" /><span><span className="block font-medium text-fg">{s.name}</span><span className="block text-xs text-fg-muted">Roll number {s.roll}</span></span></span> },
  { key: 'className', header: 'Class', sortable: true, filter: 'select' },
  { key: 'gender', header: 'Gender', filter: 'select' },
  { key: 'born', header: 'Born', sortable: true, cell: (s) => fmt(day(dayOffset(s.born))) },
  { key: 'parent', header: 'Parent', sortable: true, cell: (s) => <span><span className="block">{s.parent}</span><span className="block text-xs text-fg-muted">{s.phone}</span></span> },
  { key: 'bus', header: 'Bus', accessor: (s) => (s.bus ? 'Yes' : 'No'), filter: 'select' },
  { key: 'status', header: 'Status', filter: 'select', cell: (s) => <ToneBadge value={s.status} tones={{ Active: 'success', Left: 'secondary' }} /> },
];

export default function StudentsPage() {
  return (
    <EntityManager<Student>
      title="Students"
      description="Everyone in the school, with class, parent and bus."
      noun="student"
      icon="student"
      store={students}
      columns={COLUMNS}
      blank={{ roll: String(1001 + students.get().length), name: '', className: CLASSES[0]!, gender: 'Girl', born: '2013-06-01', parent: '', phone: PHONE, bus: false, status: 'Active' }}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'roll', label: 'Roll number', required: true },
        { key: 'className', label: 'Class', type: 'select', options: CLASSES },
        { key: 'gender', label: 'Gender', type: 'select', options: ['Girl', 'Boy', 'Other'] },
        { key: 'born', label: 'Date of birth', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Left'] },
        { key: 'parent', label: 'Parent or guardian', required: true },
        { key: 'phone', label: 'Phone', required: true },
        { key: 'bus', label: 'Uses the school bus', type: 'switch', wide: true },
      ]}
      validate={(s, others) => (others.some((o) => o.roll === s.roll) ? `Roll number ${s.roll} is already used.` : undefined)}
      stats={(rows) => {
        const now = rows.filter((s) => s.status === 'Active');
        return [
          { label: 'Students', value: num(now.length), icon: 'student' },
          { label: 'Classes', value: num(new Set(now.map((s) => s.className)).size), icon: 'school', tone: 'info' },
          { label: 'Use the bus', value: num(now.filter((s) => s.bus).length), icon: 'truck', tone: 'warning' },
          { label: 'Left', value: num(rows.length - now.length), icon: 'log-out', tone: 'danger' },
        ];
      }}
    />
  );
}
