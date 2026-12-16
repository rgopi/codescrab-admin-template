import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { StatCard } from '@/components/cards/Card';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { PageHeader } from '@/components/navigation/PageHeader';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { useDialogs } from '@/plugins/overlays/DialogManager';
import { inr, inrShort, num } from '../../dashboards/kit';
import { CUSTOMER_GROUPS, shop, useCustomers, type Customer } from '../data';
import { statGrid } from '../shared';

export const groupOf = (id: string) => CUSTOMER_GROUPS.find((g) => g.id === id) ?? CUSTOMER_GROUPS[2]!;

export default function CustomerListPage() {
  const customers = useCustomers();
  const navigate = useNavigate();
  const toast = useToast();
  const dialogs = useDialogs();

  const columns = useMemo<DataColumn<Customer>[]>(
    () => [
      {
        key: 'name',
        header: 'Customer',
        sortable: true,
        cell: (c) => (
          <span className="flex items-center gap-3">
            <Avatar name={c.name} size="sm" />
            <span className="min-w-0">
              <span className="block font-medium text-fg">{c.name}</span>
              <span className="block truncate text-xs text-fg-muted">{c.email}</span>
            </span>
          </span>
        ),
      },
      { key: 'phone', header: 'Mobile', defaultHidden: true },
      { key: 'city', header: 'City', sortable: true, cell: (c) => `${c.city}, ${c.state}` },
      { key: 'state', header: 'State', filter: 'select', sortable: true, defaultHidden: true },
      { key: 'group', header: 'Group', filter: 'select', accessor: (c) => groupOf(c.group).name, options: CUSTOMER_GROUPS.map((g) => g.name), cell: (c) => <Badge tone={groupOf(c.group).tone}>{groupOf(c.group).name}</Badge> },
      { key: 'orders', header: 'Orders', sortable: true, align: 'end', filter: 'range' },
      { key: 'spent', header: 'Spent', sortable: true, align: 'end', cell: (c) => <span className="tabular-nums">{inr(c.spent)}</span> },
      { key: 'joined', header: 'Joined', sortable: true, defaultHidden: true },
      { key: 'status', header: 'Status', filter: 'select', cell: (c) => <Badge tone={c.status === 'Active' ? 'success' : 'danger'} dot>{c.status}</Badge> },
    ],
    [],
  );

  const total = customers.reduce((a, c) => a + c.spent, 0);
  return (
    <>
      <PageHeader
        title="Customers"
        description="Everyone who has bought from you, with spend and loyalty group."
        breadcrumbs={[{ label: 'E-commerce' }, { label: 'Customers' }]}
        actions={
          <Button icon="user-plus" onClick={() => navigate('/ecommerce/customers/add')}>
            Add customer
          </Button>
        }
      />
      <div className={statGrid}>
        <StatCard label="Customers" value={num(customers.length)} change={6.4} changeLabel="vs last month" icon="users" />
        <StatCard label="VIP" value={num(customers.filter((c) => c.group === 'vip').length)} icon="crown" tone="warning" />
        <StatCard label="Lifetime value" value={inrShort(total / Math.max(1, customers.length))} changeLabel="Average per customer" icon="rupee" tone="success" />
        <StatCard label="Repeat customers" value={`${Math.round((customers.filter((c) => c.orders > 1).length / Math.max(1, customers.length)) * 100)}%`} icon="refresh" tone="info" />
      </div>
      <DataTable
        data={customers}
        columns={columns}
        rowKey={(c) => c.id}
        searchable
        selectable
        defaultPageSize={10}
        exportFileName="customers"
        onRowClick={(c) => navigate(`/ecommerce/customers/details?id=${c.id}`)}
        bulkActions={(rows, clear) => (
          <>
            <Button size="sm" variant="outline" tone="secondary" icon="mail" onClick={() => { toast.success('Email queued', `To ${rows.length} customers.`); clear(); }}>
              Email
            </Button>
            <Button
              size="sm"
              variant="outline"
              tone="danger"
              icon="trash"
              onClick={async () => {
                if (!(await dialogs.confirm({ title: `Delete ${rows.length} customers?`, message: 'Their past orders stay. This cannot be undone.', confirmLabel: 'Delete' }))) return;
                shop.removeCustomers(rows.map((r) => r.id));
                clear();
                toast.success('Customers deleted');
              }}
            >
              Delete
            </Button>
          </>
        )}
      />
    </>
  );
}
