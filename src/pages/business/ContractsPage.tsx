import { Badge } from '@/components/feedback/Feedback';
import { cn } from '@/utilities/cn';
import { inr, inrShort, num } from '../dashboards/kit';
import { EntityManager } from '../ecommerce/shared';
import { CLIENTS, day, EMPLOYEES, fmt, SUPPLIERS, VENDORS } from './data';

type Row = { id: string; title: string; party: string; type: string; value: number; start: string; end: string; endsIn: number; owner: string; autoRenew: boolean; status: string };
const TYPES = ['Master services', 'Supply agreement', 'NDA', 'Lease', 'Retainer', 'Annual maintenance'];
const PARTIES = [...CLIENTS.slice(0, 5), ...VENDORS.slice(0, 4), ...SUPPLIERS.slice(0, 4)];
const INITIAL: Row[] = PARTIES.map((party, i) => {
  const endsIn = [-20, 12, 45, 200, 320, 28, 90, -5, 150, 400, 8, 60, 260][i]!;
  return {
    id: `ct${i + 1}`,
    title: `${TYPES[i % TYPES.length]} with ${party}`,
    party,
    type: TYPES[i % TYPES.length]!,
    value: TYPES[i % TYPES.length] === 'NDA' ? 0 : ((i * 7919) % 40 + 2) * 50000,
    start: fmt(day(endsIn - 365)),
    end: fmt(day(endsIn)),
    endsIn,
    owner: EMPLOYEES[(i * 3) % 8]!.name,
    autoRenew: i % 3 === 0,
    status: endsIn < 0 ? 'Expired' : i === 12 ? 'Draft' : i === 3 ? 'Awaiting signature' : 'Active',
  };
});
const TONE: Record<string, 'success' | 'warning' | 'danger' | 'secondary' | 'info'> = { Active: 'success', Expired: 'danger', Draft: 'secondary', 'Awaiting signature': 'info', Terminated: 'secondary' };

export default function ContractsPage() {
  return (
    <EntityManager<Row>
      title="Contracts"
      description="Agreements with clients, vendors and suppliers, and when they end."
      noun="contract"
      icon="file-signature"
      initial={INITIAL}
      exportFileName="contracts"
      blank={{ title: '', party: PARTIES[0]!, type: TYPES[0]!, value: 0, start: fmt(day(0)), end: fmt(day(365)), endsIn: 365, owner: 'Gopi Ram', autoRenew: false, status: 'Draft' }}
      validate={(r) => (r.value < 0 ? 'The value cannot be negative.' : undefined)}
      stats={(rows) => [
        { label: 'Active contracts', value: num(rows.filter((r) => r.status === 'Active').length), icon: 'file-signature' },
        { label: 'Ending in 30 days', value: num(rows.filter((r) => r.status === 'Active' && r.endsIn >= 0 && r.endsIn <= 30).length), icon: 'clock', tone: 'warning' },
        { label: 'Contract value', value: inrShort(rows.filter((r) => r.status === 'Active').reduce((a, r) => a + Number(r.value), 0)), icon: 'wallet', tone: 'success' },
        { label: 'Expired', value: num(rows.filter((r) => r.status === 'Expired').length), icon: 'alert-triangle', tone: 'danger' },
      ]}
      columns={[
        { key: 'title', header: 'Contract', sortable: true, width: '18rem', cell: (r) => <span><span className="block font-medium text-fg">{r.party}</span><span className="text-xs text-fg-muted">{r.type}</span></span> },
        { key: 'type', header: 'Type', filter: 'select', defaultHidden: true },
        { key: 'value', header: 'Value', align: 'end', sortable: true, cell: (r) => (r.value ? inr(r.value) : '—') },
        { key: 'start', header: 'Start', defaultHidden: true },
        {
          key: 'end',
          header: 'Ends',
          sortable: true,
          accessor: (r) => r.endsIn,
          cell: (r) => (
            <span className={cn('whitespace-nowrap', r.status === 'Active' && r.endsIn <= 30 && 'font-medium text-warning-soft-fg', r.endsIn < 0 && 'text-danger-soft-fg')}>
              {r.end}
              {r.status === 'Active' && r.endsIn <= 30 && <span className="block text-xs">in {r.endsIn} days</span>}
            </span>
          ),
        },
        { key: 'autoRenew', header: 'Auto-renew', accessor: (r) => (r.autoRenew ? 'Yes' : 'No'), filter: 'select' },
        { key: 'owner', header: 'Owner', filter: 'select' },
        { key: 'status', header: 'Status', filter: 'select', cell: (r) => <Badge tone={TONE[r.status] ?? 'secondary'}>{r.status}</Badge> },
      ]}
      fields={[
        { key: 'title', label: 'Title', required: true, wide: true },
        { key: 'party', label: 'Other party', type: 'select', options: PARTIES },
        { key: 'type', label: 'Type', type: 'select', options: TYPES },
        { key: 'value', label: 'Value (₹)', type: 'number', hint: 'Leave 0 for NDAs' },
        { key: 'owner', label: 'Owner', type: 'select', options: EMPLOYEES.map((e) => e.name) },
        { key: 'start', label: 'Start date' },
        { key: 'end', label: 'End date' },
        { key: 'status', label: 'Status', type: 'select', options: Object.keys(TONE) },
        { key: 'autoRenew', label: 'Renews automatically', type: 'switch' },
      ]}
    />
  );
}
