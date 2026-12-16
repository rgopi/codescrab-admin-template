import { Progress } from '@/components/feedback/Feedback';
import { inr, inrShort, num } from '../../dashboards/kit';
import { EntityManager, ToneBadge } from '../shared';

type Row = { id: string; code: string; recipient: string; email: string; initial: number; balance: number; issued: string; expires: string; status: string; message: string };

const STATUS_TONE = { Active: 'success', Redeemed: 'secondary', Expired: 'danger', Disabled: 'warning' } as const;
const NAMES = ['Aarav Mehta', 'Diya Sharma', 'Meera Iyer', 'Tara Menon', 'Kabir Singh', 'Ishita Banerjee', 'Reyansh Patel', 'Anika Joshi', 'Zoya Khan', 'Dev Malhotra'];
const INITIAL: Row[] = NAMES.map((n, i) => {
  const initial = [500, 1000, 2000, 2500, 5000][i % 5]!;
  const status = i === 3 ? 'Redeemed' : i === 7 ? 'Expired' : i === 9 ? 'Disabled' : 'Active';
  return {
    id: `g${i + 1}`,
    code: `GIFT-${(4821 + i * 397).toString(36).toUpperCase().padStart(4, '0')}-${(9173 + i * 211).toString(36).toUpperCase()}`,
    recipient: n,
    email: `${n.toLowerCase().replace(' ', '.')}@yourdomain.com`,
    initial,
    balance: status === 'Redeemed' ? 0 : Math.round(initial * [1, 0.6, 0.25, 0, 0.8][i % 5]!),
    issued: `2026-${String((i % 9) + 3).padStart(2, '0')}-${String((i * 3) % 27 + 1).padStart(2, '0')}`,
    expires: `2027-${String((i % 9) + 3).padStart(2, '0')}-${String((i * 3) % 27 + 1).padStart(2, '0')}`,
    status,
    message: i % 2 ? 'Happy birthday!' : 'Happy Diwali from all of us.',
  };
});

export default function GiftCardsPage() {
  return (
    <EntityManager<Row>
      title="Gift cards"
      description="Prepaid cards shoppers buy for others or you issue as goodwill credit."
      noun="gift card"
      icon="gift"
      initial={INITIAL}
      blank={{ code: `GIFT-${Date.now().toString(36).toUpperCase().slice(-8)}`, recipient: '', email: '', initial: 1000, balance: 1000, issued: '2026-12-16', expires: '2027-12-16', status: 'Active', message: '' }}
      validate={(r) =>
        !/^\S+@\S+\.\S+$/.test(r.email) ? 'Enter the recipient email address.' : r.initial < 100 || r.initial > 10000 ? 'Gift cards can be ₹100 to ₹10,000.' : r.balance > r.initial ? 'The balance cannot be more than the value.' : undefined
      }
      stats={(rows) => [
        { label: 'Active cards', value: num(rows.filter((r) => r.status === 'Active').length), icon: 'gift' },
        { label: 'Issued value', value: inrShort(rows.reduce((a, r) => a + r.initial, 0)), icon: 'rupee', tone: 'info' },
        { label: 'Outstanding balance', value: inrShort(rows.filter((r) => r.status === 'Active').reduce((a, r) => a + r.balance, 0)), icon: 'wallet', tone: 'warning' },
        { label: 'Redeemed', value: inrShort(rows.reduce((a, r) => a + r.initial - r.balance, 0)), icon: 'check-circle', tone: 'success' },
      ]}
      columns={[
        { key: 'code', header: 'Code', cell: (r) => <span className="font-mono text-sm">{r.code}</span> },
        { key: 'recipient', header: 'Recipient', sortable: true, cell: (r) => (<span><span className="block font-medium text-fg">{r.recipient}</span><span className="block text-xs text-fg-muted">{r.email}</span></span>) },
        { key: 'initial', header: 'Value', align: 'end', sortable: true, cell: (r) => inr(r.initial) },
        {
          key: 'balance',
          header: 'Balance',
          sortable: true,
          width: '9rem',
          cell: (r) => (
            <span className="block min-w-24">
              <span className="text-sm tabular-nums">{inr(r.balance)}</span>
              <Progress value={r.balance} max={r.initial} size="sm" tone="success" />
            </span>
          ),
        },
        { key: 'issued', header: 'Issued', sortable: true, defaultHidden: true },
        { key: 'expires', header: 'Expires', sortable: true },
        { key: 'status', header: 'Status', filter: 'select', options: Object.keys(STATUS_TONE), cell: (r) => <ToneBadge value={r.status} tones={STATUS_TONE} /> },
      ]}
      fields={[
        { key: 'recipient', label: 'Recipient name', required: true },
        { key: 'email', label: 'Recipient email', required: true, placeholder: 'user@yourdomain.com' },
        { key: 'initial', label: 'Value (₹)', type: 'number', required: true },
        { key: 'balance', label: 'Balance (₹)', type: 'number' },
        { key: 'expires', label: 'Expires', type: 'date' },
        { key: 'status', label: 'Status', type: 'select', options: ['Active', 'Disabled', 'Redeemed', 'Expired'] },
        { key: 'message', label: 'Message', type: 'textarea', wide: true },
      ]}
    />
  );
}
