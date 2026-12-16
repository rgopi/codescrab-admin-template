import { Badge } from '@/components/feedback/Feedback';
import { num } from '../../dashboards/kit';
import { EntityManager, ToneBadge } from '../shared';

type Row = { id: string; name: string; kind: string; appliesTo: string; value: string; priority: number; starts: string; ends: string; status: string; automatic: boolean };

const STATUS_TONE = { Active: 'success', Scheduled: 'info', Ended: 'secondary', Paused: 'warning' } as const;
const INITIAL: Row[] = [
  { id: 'd1', name: 'Buy 2 get 1 free on tea', kind: 'Buy X get Y', appliesTo: 'Grocery: tea and coffee', value: 'Buy 2, get 1 free', priority: 1, starts: '2026-12-01', ends: '2026-12-31', status: 'Active', automatic: true },
  { id: 'd2', name: 'Winter wear 30% off', kind: 'Percentage', appliesTo: 'Fashion', value: '30%', priority: 2, starts: '2026-12-10', ends: '2027-01-10', status: 'Active', automatic: true },
  { id: 'd3', name: 'Bulk saver', kind: 'Tiered', appliesTo: 'All products', value: '5% over ₹5,000 · 10% over ₹10,000', priority: 3, starts: '2026-04-01', ends: '2027-03-31', status: 'Active', automatic: true },
  { id: 'd4', name: 'Kitchen bundle', kind: 'Bundle', appliesTo: 'Pressure cooker + tawa', value: '₹399 off the pair', priority: 4, starts: '2026-11-15', ends: '2026-12-31', status: 'Active', automatic: true },
  { id: 'd5', name: 'Weekend electronics', kind: 'Fixed amount', appliesTo: 'Electronics over ₹1,999', value: '₹250 off', priority: 5, starts: '2026-12-19', ends: '2026-12-20', status: 'Scheduled', automatic: true },
  { id: 'd6', name: 'Book fair', kind: 'Percentage', appliesTo: 'Books', value: '20%', priority: 6, starts: '2026-08-01', ends: '2026-08-31', status: 'Ended', automatic: true },
  { id: 'd7', name: 'Staff discount', kind: 'Percentage', appliesTo: 'Customer group: Staff', value: '15%', priority: 7, starts: '2026-01-01', ends: '2026-12-31', status: 'Paused', automatic: false },
];

export default function DiscountsPage() {
  return (
    <EntityManager<Row>
      title="Discounts"
      description="Automatic price rules: no code needed. Lower priority numbers apply first."
      noun="discount"
      icon="percent"
      initial={INITIAL}
      blank={{ name: '', kind: 'Percentage', appliesTo: 'All products', value: '10%', priority: INITIAL.length + 1, starts: '2026-12-16', ends: '2026-12-31', status: 'Scheduled', automatic: true }}
      validate={(r) => (r.ends < r.starts ? 'The end date must be after the start date.' : undefined)}
      stats={(rows) => [
        { label: 'Running now', value: num(rows.filter((r) => r.status === 'Active').length), icon: 'percent' },
        { label: 'Scheduled', value: num(rows.filter((r) => r.status === 'Scheduled').length), icon: 'calendar', tone: 'info' },
        { label: 'Paused', value: num(rows.filter((r) => r.status === 'Paused').length), icon: 'pause', tone: 'warning' },
        { label: 'Discount given, 30 days', value: '₹4.8L', icon: 'rupee', tone: 'success' },
      ]}
      columns={[
        { key: 'priority', header: '#', sortable: true, align: 'end' },
        { key: 'name', header: 'Discount', sortable: true, cell: (r) => <span className="font-medium text-fg">{r.name}</span> },
        { key: 'kind', header: 'Type', filter: 'select', cell: (r) => <Badge tone="secondary" variant="outline">{r.kind}</Badge> },
        { key: 'appliesTo', header: 'Applies to', width: '14rem' },
        { key: 'value', header: 'Value', width: '12rem' },
        { key: 'ends', header: 'Runs', sortable: true, cell: (r) => <span className="whitespace-nowrap text-sm">{r.starts} to {r.ends}</span> },
        { key: 'automatic', header: 'Automatic', accessor: (r) => (r.automatic ? 'Yes' : 'No'), defaultHidden: true },
        { key: 'status', header: 'Status', filter: 'select', options: Object.keys(STATUS_TONE), cell: (r) => <ToneBadge value={r.status} tones={STATUS_TONE} /> },
      ]}
      fields={[
        { key: 'name', label: 'Name', required: true, wide: true },
        { key: 'kind', label: 'Type', type: 'select', options: ['Percentage', 'Fixed amount', 'Buy X get Y', 'Tiered', 'Bundle'] },
        { key: 'value', label: 'Value', required: true, placeholder: '10% or ₹200 off' },
        { key: 'appliesTo', label: 'Applies to', type: 'select', options: ['All products', 'Electronics', 'Fashion', 'Footwear', 'Home and kitchen', 'Beauty', 'Grocery', 'Books', 'Toys and baby', 'Customer group: VIP', 'Customer group: Staff'] },
        { key: 'priority', label: 'Priority', type: 'number', hint: '1 applies first' },
        { key: 'starts', label: 'Starts', type: 'date', required: true },
        { key: 'ends', label: 'Ends', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Scheduled', 'Paused', 'Ended'] },
        { key: 'automatic', label: 'Apply automatically', type: 'switch' },
      ]}
    />
  );
}
