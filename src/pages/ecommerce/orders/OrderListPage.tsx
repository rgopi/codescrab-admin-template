import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { StatCard } from '@/components/cards/Card';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Select } from '@/components/forms/Input';
import { Modal } from '@/components/modals/Modal';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { inr, inrShort, num } from '../../dashboards/kit';
import { getCustomer, ORDER_STATUSES, orderTotals, PAYMENT_METHODS, shop, useOrders, type Order, type OrderStatus } from '../data';
import { OrderStatusBadge, PaymentBadge, statGrid } from '../shared';

type View = 'all' | 'open' | 'Delivered' | 'Cancelled';

export default function OrderListPage() {
  const orders = useOrders();
  const navigate = useNavigate();
  const toast = useToast();
  const [view, setView] = useState<View>('all');
  const [bulk, setBulk] = useState<{ rows: Order[]; clear: () => void } | null>(null);
  const [bulkStatus, setBulkStatus] = useState<OrderStatus>('Processing');

  const rows = useMemo(
    () =>
      orders.filter((o) =>
        view === 'all' ? true : view === 'open' ? ['Pending', 'Processing', 'Shipped', 'Out for delivery'].includes(o.status) : o.status === view,
      ),
    [orders, view],
  );

  const columns = useMemo<DataColumn<Order>[]>(
    () => [
      {
        key: 'number',
        header: 'Order',
        sortable: true,
        cell: (o) => (
          <Link to={`/ecommerce/orders/details?id=${o.id}`} onClick={(e) => e.stopPropagation()} className="font-medium text-link hover:underline">
            {o.number}
          </Link>
        ),
      },
      { key: 'date', header: 'Date', sortable: true, accessor: (o) => -o.daysAgo, cell: (o) => <span className="whitespace-nowrap">{o.date}</span> },
      {
        key: 'customer',
        header: 'Customer',
        sortable: true,
        accessor: (o) => getCustomer(o.customerId)?.name ?? '',
        cell: (o) => {
          const c = getCustomer(o.customerId);
          return (
            <span>
              <span className="block font-medium text-fg">{c?.name}</span>
              <span className="block text-xs text-fg-muted">{c?.city}</span>
            </span>
          );
        },
      },
      { key: 'items', header: 'Items', align: 'end', accessor: (o) => orderTotals(o).items, sortable: true },
      { key: 'total', header: 'Total', align: 'end', sortable: true, filter: 'range', accessor: (o) => orderTotals(o).total, cell: (o) => <span className="font-medium tabular-nums">{inr(orderTotals(o).total)}</span> },
      { key: 'payment', header: 'Payment', filter: 'select', options: [...PAYMENT_METHODS], sortable: true },
      { key: 'paymentStatus', header: 'Paid', filter: 'select', options: ['Paid', 'Pending', 'Refunded', 'Failed'], cell: (o) => <PaymentBadge status={o.paymentStatus} /> },
      { key: 'channel', header: 'Channel', filter: 'select', defaultHidden: true },
      { key: 'status', header: 'Status', filter: 'select', options: [...ORDER_STATUSES], sortable: true, cell: (o) => <OrderStatusBadge status={o.status} /> },
    ],
    [],
  );

  const today = orders.filter((o) => o.daysAgo === 0);
  const pending = orders.filter((o) => o.status === 'Pending' || o.status === 'Processing').length;
  const revenue = orders.filter((o) => o.daysAgo < 30 && o.status !== 'Cancelled').reduce((a, o) => a + orderTotals(o).total, 0);
  const aov = revenue / Math.max(1, orders.filter((o) => o.daysAgo < 30 && o.status !== 'Cancelled').length);

  return (
    <>
      <PageHeader
        title="Orders"
        description="Every order, its payment and where it is now."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Orders' }]}
        actions={
          <Button icon="plus" onClick={() => navigate('/ecommerce/orders/create')}>
            Create order
          </Button>
        }
      />
      <div className={statGrid}>
        <StatCard label="Orders today" value={num(today.length)} changeLabel={inr(today.reduce((a, o) => a + orderTotals(o).total, 0))} icon="shopping-bag" />
        <StatCard label="To fulfil" value={num(pending)} changeLabel="Pending or processing" icon="package" tone="warning" />
        <StatCard label="Revenue, 30 days" value={inrShort(revenue)} icon="rupee" tone="success" />
        <StatCard label="Average order" value={inr(Math.round(aov))} icon="receipt" tone="info" />
      </div>
      <div className="mb-4 overflow-x-auto">
        <SegmentedControl
          label="Show"
          value={view}
          onChange={(v) => setView(v)}
          options={[
            { value: 'all', label: `All (${orders.length})` },
            { value: 'open', label: 'Open' },
            { value: 'Delivered', label: 'Delivered' },
            { value: 'Cancelled', label: 'Cancelled' },
          ]}
        />
      </div>
      <DataTable
        data={rows}
        columns={columns}
        rowKey={(o) => o.id}
        searchable
        selectable
        defaultPageSize={10}
        exportFileName="orders"
        onRowClick={(o) => navigate(`/ecommerce/orders/details?id=${o.id}`)}
        bulkActions={(sel, clear) => (
          <>
            <Button size="sm" variant="outline" tone="secondary" icon="refresh" onClick={() => setBulk({ rows: sel, clear })}>
              Change status
            </Button>
            <Button size="sm" variant="outline" tone="secondary" icon="printer" onClick={() => toast.info('Packing slips ready', `${sel.length} slips sent to the printer.`)}>
              Print slips
            </Button>
          </>
        )}
      />
      <Modal
        open={!!bulk}
        onClose={() => setBulk(null)}
        size="sm"
        title={`Change status of ${bulk?.rows.length ?? 0} orders`}
        footer={
          <>
            <Button variant="ghost" tone="secondary" onClick={() => setBulk(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                shop.setOrderStatus(bulk!.rows.map((r) => r.id), bulkStatus, 'Updated in bulk');
                bulk!.clear();
                setBulk(null);
                toast.success('Status updated', `${bulk!.rows.length} orders are now ${bulkStatus.toLowerCase()}.`);
              }}
            >
              Update
            </Button>
          </>
        }
      >
        <Field label="New status" hint="Customers get an SMS and email for each change.">
          <Select value={bulkStatus} onChange={(e) => setBulkStatus(e.target.value as OrderStatus)}>
            {ORDER_STATUSES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </Select>
        </Field>
      </Modal>
    </>
  );
}
