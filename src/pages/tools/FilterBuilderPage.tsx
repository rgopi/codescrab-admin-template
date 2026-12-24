import { useMemo, useState } from 'react';
import { Card } from '@/components/cards/Card';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable } from '@/plugins/datatable/DataTable';
import { describeFilter, emptyFilter, matchesFilter, normalizeFilter, type FilterField, type FilterGroup } from '@/plugins/filters/filter';
import { FilterBuilder } from '@/plugins/filters/FilterBuilder';
import { SavedViews, type SavedView } from '@/plugins/filters/SavedViews';
import { formatCurrency } from '@/utilities/format';
import { fmtDate, ORDER_STATUSES, orderTotals, PAYMENT_METHODS, useCustomers, useOrders } from '../ecommerce/data';
import { OrderStatusBadge, PaymentBadge } from '../ecommerce/shared';

const FIELDS: FilterField[] = [
  { key: 'customer', label: 'Customer', type: 'text' },
  { key: 'city', label: 'City', type: 'text' },
  { key: 'status', label: 'Status', type: 'select', options: [...ORDER_STATUSES] },
  { key: 'payment', label: 'Payment', type: 'select', options: ['Paid', 'Pending', 'Refunded', 'Failed'] },
  { key: 'method', label: 'Method', type: 'select', options: [...PAYMENT_METHODS] },
  { key: 'total', label: 'Total', type: 'number' },
  { key: 'date', label: 'Order date', type: 'date' },
];
const DEFAULTS: SavedView[] = [
  { id: 'to-ship', name: 'To ship', filter: normalizeFilter({ join: 'or', items: [{ field: 'status', op: 'is', value: 'Pending' }, { field: 'status', op: 'is', value: 'Processing' }] }, FIELDS) },
  { id: 'large-unpaid', name: 'Large and unpaid', filter: normalizeFilter({ join: 'and', items: [{ field: 'total', op: 'gt', value: '3000' }, { join: 'or', items: [{ field: 'payment', op: 'is', value: 'Pending' }, { field: 'payment', op: 'is', value: 'Failed' }] }] }, FIELDS) },
];

export default function FilterBuilderPage() {
  const orders = useOrders();
  const customers = useCustomers();
  const [filter, setFilter] = useState<FilterGroup>(emptyFilter);
  const rows = useMemo(() => {
    const byId = new Map(customers.map((c) => [c.id, c]));
    return orders.map((o) => {
      const c = byId.get(o.customerId);
      return { id: o.id, number: o.number, customer: c?.name ?? 'Guest', city: c?.city ?? '', status: o.status, payment: o.paymentStatus, method: o.payment, total: orderTotals(o).total, date: new Date(o.date) };
    });
  }, [orders, customers]);
  const shown = useMemo(() => rows.filter((r) => matchesFilter(filter, r, FIELDS)), [rows, filter]);
  const text = describeFilter(filter, FIELDS);
  return (
    <>
      <PageHeader title="Filter builder" description="Combine rules with and/or, then save the result as a view." />
      <Card className="mb-6">
        <SavedViews storageKey="codescrab:views:orders" fields={FIELDS} value={filter} onChange={setFilter} defaults={DEFAULTS} className="mb-4" />
        <FilterBuilder fields={FIELDS} value={filter} onChange={setFilter} />
        <p role="status" className="mt-3 text-sm text-fg-muted">
          {shown.length.toLocaleString('en-IN')} of {rows.length.toLocaleString('en-IN')} orders{text && <>: {text}</>}
        </p>
      </Card>
      <Card flush>
        <DataTable
          data={shown}
          rowKey={(r) => r.id}
          exportFileName="filtered-orders"
          emptyMessage="No orders match these rules."
          columns={[
            { key: 'number', header: 'Order', sortable: true },
            { key: 'customer', header: 'Customer', sortable: true },
            { key: 'city', header: 'City', sortable: true },
            { key: 'status', header: 'Status', sortable: true, cell: (r) => <OrderStatusBadge status={r.status} /> },
            { key: 'payment', header: 'Payment', sortable: true, cell: (r) => <PaymentBadge status={r.payment} /> },
            { key: 'method', header: 'Method', sortable: true },
            { key: 'date', header: 'Date', sortable: true, cell: (r) => fmtDate(r.date) },
            { key: 'total', header: 'Total', sortable: true, align: 'end', cell: (r) => formatCurrency(r.total) },
          ]}
        />
      </Card>
    </>
  );
}
