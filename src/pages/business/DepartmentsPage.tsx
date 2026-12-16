import { Avatar } from '@/components/data/Display';
import { inr, inrShort, num } from '../dashboards/kit';
import { EntityManager } from '../ecommerce/shared';
import { DEPARTMENTS, deptHead, EMPLOYEES } from './data';

type Row = { id: string; name: string; head: string; headcount: number; budget: number; location: string; costCentre: string };

export default function DepartmentsPage() {
  const initial: Row[] = DEPARTMENTS.map((d, i) => {
    const people = EMPLOYEES.filter((e) => e.department === d);
    return { id: d, name: d, head: deptHead(d), headcount: people.length, budget: people.reduce((a, e) => a + e.ctc, 0) + (i + 2) * 1500000, location: i % 3 ? 'Bengaluru' : 'Pune', costCentre: `CC-${100 + i * 10}` };
  });
  return (
    <EntityManager<Row>
      title="Departments"
      description="Functions, their heads, people and yearly budget."
      noun="department"
      icon="sitemap"
      initial={initial}
      blank={{ name: '', head: 'Gopi Ram', headcount: 0, budget: 0, location: 'Bengaluru', costCentre: '' }}
      validate={(r, others) => (others.some((o) => o.name.toLowerCase() === r.name.toLowerCase()) ? 'This department exists.' : others.some((o) => o.costCentre === r.costCentre && r.costCentre) ? 'Another department uses this cost centre.' : undefined)}
      stats={(rows) => [
        { label: 'Departments', value: num(rows.length), icon: 'sitemap' },
        { label: 'People', value: num(rows.reduce((a, r) => a + Number(r.headcount), 0)), icon: 'users', tone: 'info' },
        { label: 'Total budget', value: inrShort(rows.reduce((a, r) => a + Number(r.budget), 0)), icon: 'wallet', tone: 'success' },
        { label: 'Largest', value: rows.slice().sort((a, b) => b.headcount - a.headcount)[0]?.name ?? '—', icon: 'trending-up', tone: 'warning' },
      ]}
      columns={[
        { key: 'name', header: 'Department', sortable: true, cell: (r) => <span className="font-medium text-fg">{r.name}</span> },
        { key: 'head', header: 'Head', sortable: true, cell: (r) => <span className="flex items-center gap-2 whitespace-nowrap"><Avatar name={r.head} size="xs" />{r.head}</span> },
        { key: 'headcount', header: 'People', align: 'end', sortable: true },
        { key: 'budget', header: 'Yearly budget', align: 'end', sortable: true, cell: (r) => inr(r.budget) },
        { key: 'location', header: 'Location', filter: 'select' },
        { key: 'costCentre', header: 'Cost centre', defaultHidden: true },
      ]}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'head', label: 'Head', type: 'select', options: EMPLOYEES.map((e) => e.name) },
        { key: 'budget', label: 'Yearly budget (₹)', type: 'number' },
        { key: 'location', label: 'Location', type: 'select', options: ['Bengaluru', 'Pune', 'Gurugram', 'Chennai', 'Remote'] },
        { key: 'costCentre', label: 'Cost centre', placeholder: 'CC-180' },
      ]}
    />
  );
}
