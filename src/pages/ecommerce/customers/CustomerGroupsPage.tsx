import { Badge } from '@/components/feedback/Feedback';
import { inrShort, num } from '../../dashboards/kit';
import { CUSTOMER_GROUPS, useCustomers } from '../data';
import { EntityManager } from '../shared';

type Row = { id: string; name: string; description: string; rule: string; discount: number; freeShipping: boolean; customers: number; revenue: number; tone: string };

const RULES: Record<string, string> = { vip: 'Spent over ₹50,000 in 12 months', loyal: '5 or more orders', regular: '2 to 4 orders', new: 'First order in 30 days', wholesale: 'Added by staff' };

export default function CustomerGroupsPage() {
  const customers = useCustomers();
  const initial: Row[] = CUSTOMER_GROUPS.map((g) => {
    const members = customers.filter((c) => c.group === g.id);
    return { id: g.id, name: g.name, description: g.description, rule: RULES[g.id] ?? 'Added by staff', discount: g.discount, freeShipping: g.id === 'vip' || g.id === 'wholesale', customers: members.length, revenue: members.reduce((a, c) => a + c.spent, 0), tone: g.tone };
  });
  return (
    <EntityManager<Row>
      title="Customer groups"
      description="Segments with their own discount, used for pricing and campaigns."
      noun="group"
      icon="users-three"
      initial={initial}
      blank={{ name: '', description: '', rule: 'Added by staff', discount: 0, freeShipping: false, customers: 0, revenue: 0, tone: 'primary' }}
      validate={(r) => (r.discount < 0 || r.discount > 50 ? 'The discount must be between 0 and 50%.' : undefined)}
      stats={(rows) => [
        { label: 'Groups', value: num(rows.length), icon: 'users-three' },
        { label: 'Customers grouped', value: num(rows.reduce((a, r) => a + r.customers, 0)), icon: 'users', tone: 'info' },
        { label: 'With a discount', value: num(rows.filter((r) => r.discount > 0).length), icon: 'percent', tone: 'warning' },
        { label: 'Group revenue', value: inrShort(rows.reduce((a, r) => a + r.revenue, 0)), icon: 'rupee', tone: 'success' },
      ]}
      columns={[
        { key: 'name', header: 'Group', sortable: true, cell: (r) => <Badge tone={(r.tone as 'primary') ?? 'primary'}>{r.name}</Badge> },
        { key: 'description', header: 'Description', width: '18rem' },
        { key: 'rule', header: 'Who joins', width: '14rem' },
        { key: 'discount', header: 'Discount', align: 'end', sortable: true, cell: (r) => (r.discount ? `${r.discount}%` : '—') },
        { key: 'freeShipping', header: 'Free shipping', accessor: (r) => (r.freeShipping ? 'Yes' : 'No'), align: 'center' },
        { key: 'customers', header: 'Customers', align: 'end', sortable: true },
        { key: 'revenue', header: 'Revenue', align: 'end', sortable: true, cell: (r) => inrShort(r.revenue) },
      ]}
      fields={[
        { key: 'name', label: 'Name', required: true },
        { key: 'tone', label: 'Colour', type: 'select', options: ['primary', 'success', 'warning', 'danger', 'info', 'secondary'] },
        { key: 'description', label: 'Description', type: 'textarea', wide: true },
        { key: 'rule', label: 'Who joins', type: 'select', options: ['Added by staff', '5 or more orders', 'Spent over ₹50,000 in 12 months', 'First order in 30 days', 'Has a GSTIN'] },
        { key: 'discount', label: 'Discount (%)', type: 'number', hint: '0 to 50' },
        { key: 'freeShipping', label: 'Free shipping on every order', type: 'switch', wide: true },
      ]}
    />
  );
}
