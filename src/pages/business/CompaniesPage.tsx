import { Badge } from '@/components/feedback/Feedback';
import { num } from '../dashboards/kit';
import { EntityManager, IconTile } from '../ecommerce/shared';
import { COMPANIES } from './data';

type Row = (typeof COMPANIES)[number];
const GSTIN = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

export default function CompaniesPage() {
  return (
    <EntityManager<Row>
      title="Companies"
      description="Legal entities, branches and subsidiaries in your group."
      noun="company"
      icon="building"
      initial={COMPANIES}
      blank={{ name: '', type: 'Branch', industry: '', city: '', state: '', gstin: '', employees: 0, status: 'Active', founded: '2026' }}
      validate={(r, others) => (r.gstin !== '—' && r.gstin && !GSTIN.test(r.gstin) ? 'Enter a 15-character GSTIN, or — if not registered.' : others.some((o) => o.name.toLowerCase() === r.name.toLowerCase()) ? 'A company with this name exists.' : undefined)}
      stats={(rows) => [
        { label: 'Entities', value: num(rows.length), icon: 'building' },
        { label: 'Employees', value: num(rows.reduce((a, r) => a + Number(r.employees), 0)), icon: 'users', tone: 'info' },
        { label: 'GST registrations', value: num(rows.filter((r) => r.gstin && r.gstin !== '—').length), icon: 'file-text', tone: 'success' },
        { label: 'States', value: num(new Set(rows.map((r) => r.state)).size), icon: 'map-pin', tone: 'warning' },
      ]}
      columns={[
        { key: 'name', header: 'Company', sortable: true, cell: (r) => <span className="flex items-center gap-3"><IconTile icon="building" /><span><span className="block font-medium text-fg">{r.name}</span><span className="text-xs text-fg-muted">{r.industry}</span></span></span> },
        { key: 'type', header: 'Type', filter: 'select', sortable: true },
        { key: 'city', header: 'Location', sortable: true, accessor: (r) => `${r.city}, ${r.state}` },
        { key: 'gstin', header: 'GSTIN', cell: (r) => <span className="font-mono text-xs">{r.gstin}</span> },
        { key: 'employees', header: 'People', align: 'end', sortable: true },
        { key: 'founded', header: 'Since', defaultHidden: true },
        { key: 'status', header: 'Status', filter: 'select', cell: (r) => <Badge tone={r.status === 'Active' ? 'success' : 'secondary'} dot>{r.status}</Badge> },
      ]}
      fields={[
        { key: 'name', label: 'Legal name', required: true, wide: true },
        { key: 'type', label: 'Type', type: 'select', options: ['Head office', 'Subsidiary', 'Branch', 'Trust'] },
        { key: 'industry', label: 'Industry' },
        { key: 'city', label: 'City', required: true },
        { key: 'state', label: 'State', required: true },
        { key: 'gstin', label: 'GSTIN', placeholder: '29ABCDE1234F1Z5' },
        { key: 'employees', label: 'Employees', type: 'number' },
        { key: 'founded', label: 'Year founded' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Dormant', 'Closed'] },
      ]}
    />
  );
}
