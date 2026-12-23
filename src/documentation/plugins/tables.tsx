import { Button } from '@/components/buttons/Button';
import { Avatar } from '@/components/data/Display';
import { Badge } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { formatCurrency } from '@/utilities/format';
import type { ComponentDoc } from '../types';

interface Order {
  id: string;
  customer: string;
  city: string;
  status: 'Paid' | 'Pending' | 'Refunded' | 'Shipped';
  amount: number;
  date: Date;
  items: number;
}

const NAMES = ['Aarav Mehta', 'Diya Sharma', 'Kabir Singh', 'Ananya Iyer', 'Vihaan Reddy', 'Ishita Banerjee', 'Arjun Nair', 'Saanvi Gupta', 'Reyansh Patel', 'Meera Joshi', 'Rohan Das', 'Kavya Menon', 'Aditya Kulkarni', 'Nisha Fernandes', 'Farhan Qureshi', 'Simran Kaur'];
const CITIES = ['Mumbai', 'Bengaluru', 'Delhi', 'Chennai', 'Hyderabad', 'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Kochi'];
const STATUSES: Order['status'][] = ['Paid', 'Pending', 'Shipped', 'Refunded'];

/** Deterministic sample orders (same every render). */
export const SAMPLE_ORDERS: Order[] = Array.from({ length: 87 }, (_, i) => {
  const seed = (i * 9301 + 49297) % 233280;
  return {
    id: `ORD-${String(10241 + i)}`,
    customer: NAMES[i % NAMES.length]!,
    city: CITIES[(i * 7) % CITIES.length]!,
    status: STATUSES[(seed >> 3) % 4]!,
    amount: 499 + ((seed * 13) % 48000),
    date: new Date(2026, 11, 15 - (i % 60)),
    items: 1 + (seed % 6),
  };
});

const tone = { Paid: 'success', Pending: 'warning', Shipped: 'info', Refunded: 'danger' } as const;

const columns: DataColumn<Order>[] = [
  { key: 'id', header: 'Order', sortable: true, filter: 'text', cell: (r) => <span className="font-medium text-link">{r.id}</span> },
  {
    key: 'customer',
    header: 'Customer',
    sortable: true,
    filter: 'text',
    cell: (r) => (
      <span className="flex items-center gap-2">
        <Avatar name={r.customer} size="xs" />
        {r.customer}
      </span>
    ),
  },
  { key: 'city', header: 'City', sortable: true, filter: 'select' },
  { key: 'status', header: 'Status', sortable: true, filter: 'select', cell: (r) => <Badge tone={tone[r.status]}>{r.status}</Badge> },
  { key: 'items', header: 'Items', sortable: true, align: 'end', defaultHidden: true },
  { key: 'amount', header: 'Amount', sortable: true, filter: 'range', align: 'end', cell: (r) => formatCurrency(r.amount) },
  { key: 'date', header: 'Date', sortable: true, filter: 'range', cell: (r) => r.date.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) },
];

function OrdersDemo() {
  const toast = useToast();
  return (
    <DataTable
      title="Orders"
      data={SAMPLE_ORDERS}
      columns={columns}
      rowKey={(r) => r.id}
      selectable
      striped
      defaultSort={[{ key: 'date', dir: 'desc' }]}
      exportFileName="orders"
      bulkActions={(rows, clear) => (
        <Button
          size="sm"
          variant="soft"
          tone="success"
          icon="check"
          onClick={() => {
            toast.success(`${rows.length} orders marked as shipped`);
            clear();
          }}
        >
          Mark shipped
        </Button>
      )}
      toolbar={
        <Button size="sm" icon="plus">
          New order
        </Button>
      }
      className="w-full"
    />
  );
}

export const tablePluginDocs: ComponentDoc[] = [
  {
    slug: 'data-table',
    name: 'Data table',
    category: 'Data',
    icon: 'table',
    description: 'Full data grid: global search, column filters (text, select, number and date ranges), multi-column sorting, pagination, column visibility, density, chips for the active filters, row selection with bulk actions, and CSV, JSON, Excel or print output.',
    importCode: "import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';",
    source: 'src/plugins/datatable/DataTable.tsx',
    keywords: ['datatable', 'grid', 'filters', 'sorting', 'pagination', 'export csv', 'json', 'excel', 'xlsx', 'filter chips', 'print', 'column visibility'],
    examples: [
      {
        title: 'Orders table',
        description: 'Try Filters, Shift+click two headers to sort by both, hide columns, select rows, then export the selected rows or all filtered results.',
        render: () => <OrdersDemo />,
        noHtml: true,
        code: `const columns: DataColumn<Order>[] = [
  { key: 'id', header: 'Order', sortable: true, filter: 'text' },
  { key: 'city', header: 'City', sortable: true, filter: 'select' },
  { key: 'status', header: 'Status', filter: 'select', cell: (r) => <Badge tone={tone[r.status]}>{r.status}</Badge> },
  { key: 'amount', header: 'Amount', sortable: true, filter: 'range', align: 'end', cell: (r) => formatCurrency(r.amount) },
  { key: 'date', header: 'Date', sortable: true, filter: 'range' },
];

<DataTable
  title="Orders"
  data={orders}
  columns={columns}
  rowKey={(r) => r.id}
  selectable
  defaultSort={[{ key: 'date', dir: 'desc' }]}
  exportFileName="orders"
  bulkActions={(rows, clear) => <Button onClick={() => { ship(rows); clear(); }}>Mark shipped</Button>}
/>`,
      },
    ],
    props: [
      { name: 'data / columns / rowKey', type: 'T[] / DataColumn<T>[] / (row) => string', description: 'Rows, column definitions and a stable key.' },
      { name: 'title', type: 'string', default: "'Table'", description: 'Caption, search label and print heading.' },
      { name: 'searchable', type: 'boolean', default: 'true', description: 'Global search across all columns.' },
      { name: 'pageSizes / defaultPageSize', type: 'number[] / number', default: '[10,25,50,100] / 10', description: 'Rows-per-page choices.' },
      { name: 'defaultSort', type: "{ key, dir: 'asc' | 'desc' }[]", description: 'Initial sort, one or more columns.' },
      { name: 'selectable / bulkActions / onSelectionChange', type: 'boolean / (rows, clear) => ReactNode / (rows) => void', description: 'Row checkboxes and the toolbar shown while rows are selected.' },
      { name: 'exportFileName', type: 'string', default: "'export'", description: 'File name for CSV, JSON and Excel, without the extension.' },
      { name: 'toolbar', type: 'ReactNode', description: 'Extra toolbar buttons.' },
      { name: 'striped / stickyHeader / onRowClick / emptyMessage', type: '…', description: 'Presentation and row click.' },
    ],
    api: [
      { name: 'DataColumn.key / header', type: 'string', description: 'Identifier and heading.' },
      { name: 'DataColumn.accessor', type: '(row) => unknown', description: 'Value used for sort, filter, search and export (defaults to row[key]).' },
      { name: 'DataColumn.cell', type: '(row) => ReactNode', description: 'Custom rendering.' },
      { name: 'DataColumn.filter / options', type: "'text' | 'select' | 'range' / string[]", description: 'Filter control; range works for numbers and dates.' },
      { name: 'DataColumn.sortable / align / width', type: '…', description: 'Sorting, alignment and wrapping width.' },
      { name: 'DataColumn.hideable / defaultHidden / exportable', type: 'boolean', description: 'Column visibility and export.' },
      { name: 'toCsv / toJson / printRows / downloadFile', type: 'from exporters.ts', description: 'Use the exporters on any list. CSV guards against spreadsheet formula injection and includes a UTF-8 BOM for Excel.' },
      { name: 'toXlsx', type: '(rows, columns, sheetName) => Uint8Array', description: 'From xlsx.ts. A real .xlsx file with a frozen header, filter buttons and typed numbers and dates.' },
      { name: 'ExportMenu / FilterChips', type: 'components', description: 'The export button and the active-filter chips, for tables of your own.' },
    ],
    a11y: [
      'Real <table> markup with a caption that announces the row count and current sort.',
      'Sortable headers are buttons inside th with aria-sort.',
      'The header checkbox is indeterminate when only some rows on the page are selected.',
      'Range and page information is in a polite live region.',
    ],
  },
];
