import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { Card } from '@/components/cards/Card';
import { Avatar, Timeline } from '@/components/data/Display';
import { Alert, Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Textarea } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { Table } from '@/components/tables/Table';
import { Icon } from '@/icons/Icon';
import { LineChart } from '@/plugins/charts/Charts';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { inr, num } from '../../dashboards/kit';
import { orderTotals, shop, useCustomers, useOrders } from '../data';
import { InfoList, OrderStatusBadge, PaymentBadge } from '../shared';
import { groupOf } from './CustomerListPage';

export default function CustomerDetailsPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();
  const customers = useCustomers();
  const orders = useOrders();
  const c = customers.find((x) => x.id === params.get('id')) ?? customers[0]!;
  const own = orders.filter((o) => o.customerId === c.id);
  const [note, setNote] = useState(c.notes ?? '');
  const group = groupOf(c.group);
  const aov = c.spent / Math.max(1, c.orders);

  const toggleBlock = async () => {
    const blocking = c.status === 'Active';
    if (blocking && !(await dialogs.confirm({ title: `Block ${c.name}?`, message: 'They will not be able to place orders until you unblock them.', confirmLabel: 'Block' }))) return;
    shop.saveCustomer({ ...c, status: blocking ? 'Blocked' : 'Active' });
    toast.success(blocking ? 'Customer blocked' : 'Customer unblocked');
  };

  return (
    <>
      <PageHeader
        title={c.name}
        description={`Customer since ${c.joined}`}
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Customers', to: '/ecommerce/customers/list' }, { label: c.name }]}
        actions={
          <>
            <Button variant="outline" tone={c.status === 'Active' ? 'danger' : 'secondary'} icon={c.status === 'Active' ? 'ban' : 'lock-open'} onClick={() => void toggleBlock()}>
              {c.status === 'Active' ? 'Block' : 'Unblock'}
            </Button>
            <Button variant="outline" tone="secondary" icon="edit" onClick={() => navigate(`/ecommerce/customers/edit?id=${c.id}`)}>
              Edit
            </Button>
            <Button icon="plus" onClick={() => navigate('/ecommerce/orders/create')}>
              New order
            </Button>
          </>
        }
      />
      {c.status === 'Blocked' && (
        <Alert tone="danger" className="mb-6" title="This customer is blocked">
          They cannot place new orders.
        </Alert>
      )}
      <div className="grid gap-6 xl:grid-cols-[20rem_1fr]">
        <div className="space-y-6">
          <Card>
            <div className="flex flex-col items-center text-center">
              <Avatar name={c.name} size="xl" />
              <p className="mt-3 text-lg font-semibold text-fg">{c.name}</p>
              <p className="text-sm text-fg-muted">
                {c.city}, {c.state}
              </p>
              <Badge tone={group.tone} className="mt-2">
                {group.name}
              </Badge>
            </div>
            <ul className="mt-5 space-y-2 text-sm text-fg-muted">
              <li className="flex items-center gap-2 break-all">
                <Icon name="mail" size={16} className="shrink-0" /> {c.email}
              </li>
              <li className="flex items-center gap-2">
                <Icon name="phone" size={16} /> {c.phone}
              </li>
              <li className="flex items-center gap-2">
                <Icon name={c.marketing ? 'bell' : 'bell-off'} size={16} /> {c.marketing ? 'Subscribed to offers' : 'Not subscribed to offers'}
              </li>
            </ul>
          </Card>
          <Card title="Addresses" actions={<Link to={`/ecommerce/customers/addresses?id=${c.id}`} className="text-sm text-link hover:underline">Manage</Link>}>
            <ul className="space-y-4">
              {c.addresses.map((a) => (
                <li key={a.id} className="text-sm">
                  <p className="flex items-center gap-2 font-medium text-fg">
                    {a.label} {a.isDefault && <Badge size="sm" tone="primary">Default</Badge>}
                  </p>
                  <p className="text-fg-muted">
                    {a.line1}, {a.city}, {a.state} {a.pin}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Private note">
            <Textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only staff can see this." aria-label="Private note" />
            <Button
              size="sm"
              className="mt-3"
              variant="outline"
              tone="secondary"
              onClick={() => {
                shop.saveCustomer({ ...c, notes: note });
                toast.success('Note saved');
              }}
            >
              Save note
            </Button>
          </Card>
        </div>
        <div className="min-w-0 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              ['Orders', num(c.orders)],
              ['Total spent', inr(c.spent)],
              ['Average order', inr(Math.round(aov))],
            ].map(([l, v]) => (
              <Card key={l}>
                <p className="text-sm text-fg-muted">{l}</p>
                <p className="mt-1 text-2xl font-semibold text-fg tabular-nums">{v}</p>
              </Card>
            ))}
          </div>
          <Tabs
            tabs={[
              {
                id: 'orders',
                label: 'Orders',
                badge: own.length,
                content: (
                  <Card flush>
                    <Table
                      rowKey={(o) => o.id}
                      rows={own}
                      hover
                      stackOnMobile
                      columns={[
                        { key: 'n', header: 'Order', cell: (o) => <Link className="font-medium text-link hover:underline" to={`/ecommerce/orders/details?id=${o.id}`}>{o.number}</Link> },
                        { key: 'd', header: 'Date', cell: (o) => o.date, hideBelow: 'md' },
                        { key: 'i', header: 'Items', align: 'end', cell: (o) => orderTotals(o).items },
                        { key: 't', header: 'Total', align: 'end', cell: (o) => inr(orderTotals(o).total) },
                        { key: 'p', header: 'Payment', cell: (o) => <PaymentBadge status={o.paymentStatus} />, hideBelow: 'lg' },
                        { key: 's', header: 'Status', cell: (o) => <OrderStatusBadge status={o.status} /> },
                      ]}
                    />
                    {own.length === 0 && <p className="p-6 text-center text-sm text-fg-muted">No orders in the last 60 days.</p>}
                  </Card>
                ),
              },
              {
                id: 'spend',
                label: 'Spending',
                content: <LineChart title="Spend per month" labels={['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']} series={[{ name: 'Spend', data: [0.12, 0.2, 0.08, 0.25, 0.15, 0.2].map((f) => Math.round(c.spent * f)) }]} format={(v) => inr(v)} area showLegend={false} />,
              },
              {
                id: 'activity',
                label: 'Activity',
                content: (
                  <Card>
                    <Timeline
                      events={[
                        { id: '1', title: 'Viewed Wireless earbuds Pro X', time: 'Today, 9:12 am', icon: 'eye', tone: 'info' },
                        { id: '2', title: 'Added 2 items to the cart', time: 'Yesterday, 8:40 pm', icon: 'cart-plus', tone: 'primary' },
                        { id: '3', title: 'Used coupon WELCOME10', time: '3 Dec 2026', icon: 'coupon', tone: 'success' },
                        { id: '4', title: 'Left a 5-star review', time: '28 Nov 2026', icon: 'star', tone: 'warning' },
                        { id: '5', title: 'Created an account', time: c.joined, icon: 'user-plus', tone: 'secondary' },
                      ]}
                    />
                  </Card>
                ),
              },
              {
                id: 'info',
                label: 'Details',
                content: (
                  <Card>
                    <InfoList items={[['Customer ID', c.id.toUpperCase()], ['Group discount', `${group.discount}%`], ['Marketing', c.marketing ? 'Opted in' : 'Opted out'], ['Status', c.status], ['Joined', c.joined]]} />
                  </Card>
                ),
              },
            ]}
          />
        </div>
      </div>
    </>
  );
}
