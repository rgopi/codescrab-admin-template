import { Badge, Progress } from '@/components/feedback/Feedback';
import { CopyButton } from '@/components/data/CodeBlock';
import { inr, inrShort, num } from '../../dashboards/kit';
import { EntityManager, ToneBadge } from '../shared';

type Row = { id: string; code: string; type: string; value: number; minOrder: number; maxDiscount: number; used: number; limit: number; starts: string; ends: string; status: string; firstOrderOnly: boolean; revenue: number };

const STATUS_TONE = { Active: 'success', Scheduled: 'info', Expired: 'secondary', Paused: 'warning' } as const;
const INITIAL: Row[] = [
  { id: 'c1', code: 'WELCOME10', type: 'Percentage', value: 10, minOrder: 0, maxDiscount: 300, used: 1842, limit: 0, starts: '2026-01-01', ends: '2026-12-31', status: 'Active', firstOrderOnly: true, revenue: 2480000 },
  { id: 'c2', code: 'FLAT200', type: 'Fixed amount', value: 200, minOrder: 1499, maxDiscount: 200, used: 964, limit: 2000, starts: '2026-11-01', ends: '2026-12-31', status: 'Active', firstOrderOnly: false, revenue: 1920000 },
  { id: 'c3', code: 'DIWALI25', type: 'Percentage', value: 25, minOrder: 999, maxDiscount: 1000, used: 5000, limit: 5000, starts: '2026-10-15', ends: '2026-11-05', status: 'Expired', firstOrderOnly: false, revenue: 8600000 },
  { id: 'c4', code: 'FREESHIP', type: 'Free shipping', value: 0, minOrder: 299, maxDiscount: 49, used: 3120, limit: 0, starts: '2026-06-01', ends: '2027-03-31', status: 'Active', firstOrderOnly: false, revenue: 1140000 },
  { id: 'c5', code: 'NEWYEAR27', type: 'Percentage', value: 15, minOrder: 799, maxDiscount: 750, used: 0, limit: 3000, starts: '2026-12-31', ends: '2027-01-07', status: 'Scheduled', firstOrderOnly: false, revenue: 0 },
  { id: 'c6', code: 'APPONLY50', type: 'Fixed amount', value: 50, minOrder: 499, maxDiscount: 50, used: 412, limit: 1000, starts: '2026-09-01', ends: '2026-12-31', status: 'Paused', firstOrderOnly: false, revenue: 310000 },
  { id: 'c7', code: 'PONGAL20', type: 'Percentage', value: 20, minOrder: 1199, maxDiscount: 600, used: 0, limit: 1500, starts: '2027-01-13', ends: '2027-01-16', status: 'Scheduled', firstOrderOnly: false, revenue: 0 },
];

export default function CouponsPage() {
  return (
    <EntityManager<Row>
      title="Coupons"
      description="Codes shoppers enter at checkout."
      noun="coupon"
      icon="coupon"
      initial={INITIAL}
      blank={{ code: '', type: 'Percentage', value: 10, minOrder: 0, maxDiscount: 0, used: 0, limit: 0, starts: '2026-12-16', ends: '2026-12-31', status: 'Scheduled', firstOrderOnly: false, revenue: 0 }}
      validate={(r, others) =>
        !/^[A-Z0-9]{4,16}$/.test(r.code)
          ? 'Codes use 4 to 16 capital letters and numbers.'
          : others.some((o) => o.code === r.code)
            ? 'Another coupon already uses this code.'
            : r.type === 'Percentage' && (r.value <= 0 || r.value > 90)
              ? 'A percentage discount must be between 1 and 90.'
              : r.ends < r.starts
                ? 'The end date must be after the start date.'
                : undefined
      }
      stats={(rows) => [
        { label: 'Active coupons', value: num(rows.filter((r) => r.status === 'Active').length), icon: 'coupon' },
        { label: 'Times used', value: num(rows.reduce((a, r) => a + r.used, 0)), icon: 'shopping-bag', tone: 'info' },
        { label: 'Revenue with coupons', value: inrShort(rows.reduce((a, r) => a + r.revenue, 0)), icon: 'rupee', tone: 'success' },
        { label: 'Scheduled', value: num(rows.filter((r) => r.status === 'Scheduled').length), icon: 'calendar', tone: 'warning' },
      ]}
      columns={[
        {
          key: 'code',
          header: 'Code',
          sortable: true,
          cell: (r) => (
            <span className="inline-flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <span className="rounded border border-dashed border-primary px-2 py-0.5 font-mono text-sm font-semibold text-primary-soft-fg">{r.code}</span>
              <CopyButton text={r.code} label={`Copy ${r.code}`} />
            </span>
          ),
        },
        { key: 'type', header: 'Type', filter: 'select', sortable: true },
        { key: 'value', header: 'Discount', align: 'end', cell: (r) => (r.type === 'Percentage' ? `${r.value}%` : r.type === 'Free shipping' ? 'Free shipping' : inr(r.value)) },
        { key: 'minOrder', header: 'Min. order', align: 'end', sortable: true, cell: (r) => (r.minOrder ? inr(r.minOrder) : '—') },
        {
          key: 'used',
          header: 'Used',
          sortable: true,
          width: '9rem',
          cell: (r) =>
            r.limit ? (
              <span className="block min-w-24">
                <span className="text-xs tabular-nums text-fg-muted">
                  {num(r.used)} / {num(r.limit)}
                </span>
                <Progress value={r.used} max={r.limit} size="sm" tone={r.used >= r.limit ? 'danger' : 'primary'} />
              </span>
            ) : (
              <span className="tabular-nums">{num(r.used)}</span>
            ),
        },
        { key: 'ends', header: 'Valid', sortable: true, cell: (r) => <span className="whitespace-nowrap text-sm">{r.starts} to {r.ends}</span> },
        { key: 'firstOrderOnly', header: 'First order', accessor: (r) => (r.firstOrderOnly ? 'Yes' : 'No'), defaultHidden: true },
        { key: 'status', header: 'Status', filter: 'select', options: Object.keys(STATUS_TONE), cell: (r) => <ToneBadge value={r.status} tones={STATUS_TONE} /> },
      ]}
      fields={[
        { key: 'code', label: 'Code', required: true, placeholder: 'SUMMER15', hint: 'Capital letters and numbers' },
        { key: 'type', label: 'Type', type: 'select', options: ['Percentage', 'Fixed amount', 'Free shipping'] },
        { key: 'value', label: 'Discount value', type: 'number', hint: 'Per cent, or rupees for a fixed amount' },
        { key: 'maxDiscount', label: 'Maximum discount (₹)', type: 'number', hint: '0 means no cap' },
        { key: 'minOrder', label: 'Minimum order (₹)', type: 'number' },
        { key: 'limit', label: 'Total uses allowed', type: 'number', hint: '0 means unlimited' },
        { key: 'starts', label: 'Starts', type: 'date', required: true },
        { key: 'ends', label: 'Ends', type: 'date', required: true },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Scheduled', 'Paused', 'Expired'] },
        { key: 'firstOrderOnly', label: 'First order only', type: 'switch' },
      ]}
      before={() => (
        <p className="mb-4 text-sm text-fg-muted">
          <Badge tone="info" size="sm">Tip</Badge> Shoppers can use one coupon per order. Group discounts and coupons stack.
        </p>
      )}
    />
  );
}
