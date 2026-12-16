import { useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Card, StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { inr, num } from '../../dashboards/kit';
import { orderTotals, useCustomers, useOrders, type Order } from '../data';
import { OrderStatusBadge, PaymentBadge, statGrid } from '../shared';

/** Orders of one customer: /ecommerce/customers/orders?id=c001. */
export default function CustomerOrdersPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const customers = useCustomers();
  const orders = useOrders();
  const ranked = useMemo(() => [...customers].sort((a, b) => orders.filter((o) => o.customerId === b.id).length - orders.filter((o) => o.customerId === a.id).length), [customers, orders]);
  const c = customers.find((x) => x.id === params.get('id')) ?? ranked[0]!;
  const own = orders.filter((o) => o.customerId === c.id);
  const spent = own.filter((o) => o.status !== 'Cancelled').reduce((a, o) => a + orderTotals(o).total, 0);

  const columns: DataColumn<Order>[] = [
    { key: 'number', header: 'Order', sortable: true, cell: (o) => <Link className="font-medium text-link hover:underline" onClick={(e) => e.stopPropagation()} to={`/ecommerce/orders/details?id=${o.id}`}>{o.number}</Link> },
    { key: 'date', header: 'Date', sortable: true, accessor: (o) => -o.daysAgo, cell: (o) => o.date },
    { key: 'items', header: 'Products', accessor: (o) => o.lines.map((l) => l.name).join(', '), width: '18rem' },
    { key: 'total', header: 'Total', align: 'end', sortable: true, accessor: (o) => orderTotals(o).total, cell: (o) => inr(orderTotals(o).total) },
    { key: 'payment', header: 'Payment', filter: 'select' },
    { key: 'paymentStatus', header: 'Paid', cell: (o) => <PaymentBadge status={o.paymentStatus} /> },
    { key: 'status', header: 'Status', filter: 'select', cell: (o) => <OrderStatusBadge status={o.status} /> },
  ];

  return (
    <>
      <PageHeader title="Customer orders" description="Order history for one customer." breadcrumbs={[{ label: 'E-commerce' }, { label: 'Customers', to: '/ecommerce/customers/list' }, { label: 'Orders' }]} />
      <Card className="mb-6">
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name={c.name} size="lg" />
          <div className="min-w-0 flex-1">
            <Link to={`/ecommerce/customers/details?id=${c.id}`} className="text-lg font-semibold text-fg hover:text-link">{c.name}</Link>
            <p className="text-sm text-fg-muted">{c.email} · {c.city}</p>
          </div>
          <label className="flex items-center gap-2 text-sm text-fg-muted">
            Customer
            <Select value={c.id} onChange={(e) => setParams({ id: e.target.value })} className="w-56">
              {ranked.map((x) => (
                <option key={x.id} value={x.id}>{x.name}</option>
              ))}
            </Select>
          </label>
        </div>
      </Card>
      <div className={statGrid}>
        <StatCard label="Orders, 60 days" value={num(own.length)} icon="shopping-bag" />
        <StatCard label="Spent, 60 days" value={inr(spent)} icon="rupee" tone="success" />
        <StatCard label="Lifetime orders" value={num(c.orders)} icon="receipt" tone="info" />
        <StatCard label="Lifetime spend" value={inr(c.spent)} icon="wallet" tone="warning" />
      </div>
      <DataTable data={own} columns={columns} rowKey={(o) => o.id} searchable defaultPageSize={10} exportFileName={`orders-${c.id}`} onRowClick={(o) => navigate(`/ecommerce/orders/details?id=${o.id}`)} emptyMessage="No orders in the last 60 days." />
    </>
  );
}
