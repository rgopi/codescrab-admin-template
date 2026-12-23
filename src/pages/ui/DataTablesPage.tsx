import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/buttons/Button';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { Card } from '@/components/cards/Card';
import { CodeBlock, copyText } from '@/components/data/CodeBlock';
import { Alert, Badge, EmptyState, Skeleton } from '@/components/feedback/Feedback';
import { useToast } from '@/components/feedback/Toast';
import { Field } from '@/components/forms/Field';
import { Input, Select } from '@/components/forms/Input';
import { PageHeader } from '@/components/navigation/PageHeader';
import { Tabs } from '@/components/navigation/Tabs';
import { DataTable, type DataColumn } from '@/plugins/datatable/DataTable';
import { ExportMenu } from '@/plugins/datatable/ExportMenu';
import type { ExportColumn } from '@/plugins/datatable/exporters';
import { FilterChips, rangeText, type FilterChip } from '@/plugins/datatable/FilterChips';
import { ServerTable, type ServerColumn } from '@/plugins/datatable/ServerTable';
import { useServerTable } from '@/plugins/datatable/useServerTable';
import { mockFetch } from '@/services/mockApi/mockFetch';
import type { ApiRecord, PagedResponse } from '@/services/mockApi/recordsHandler';
import { formatCurrency, formatDate } from '@/utilities/format';

const STATUS_TONE: Record<string, 'success' | 'warning' | 'secondary' | 'danger'> = { active: 'success', pending: 'warning', inactive: 'secondary', suspended: 'danger' };
const STATUSES = Object.keys(STATUS_TONE);
const CATEGORIES = ['Standard', 'Premium', 'Business', 'Trial'];
const CITIES = ['Bengaluru', 'Chennai', 'Delhi', 'Hyderabad', 'Jaipur', 'Kochi', 'Kolkata', 'Lucknow', 'Mumbai', 'Pune'];
const cap = (s: string) => s[0]!.toUpperCase() + s.slice(1);
const status = (r: ApiRecord) => <Badge size="sm" tone={STATUS_TONE[r.status]}>{cap(r.status)}</Badge>;
const person = (r: ApiRecord) => (
  <>
    <span className="block font-medium text-fg">{r.name}</span>
    <span className="block text-xs font-normal text-fg-muted">{r.email}</span>
  </>
);

const SERVER_COLUMNS: ServerColumn<ApiRecord>[] = [
  { key: 'name', header: 'Name', sortable: true, primary: true, cell: person },
  { key: 'status', header: 'Status', sortable: true, cell: status },
  { key: 'category', header: 'Category', sortable: true },
  { key: 'city', header: 'City', sortable: true },
  { key: 'orders', header: 'Orders', sortable: true, align: 'end' },
  { key: 'amount', header: 'Amount', sortable: true, align: 'end', cell: (r) => formatCurrency(r.amount) },
  { key: 'created_at', header: 'Created', sortable: true, className: 'whitespace-nowrap', cell: (r) => formatDate(r.created_at) },
];
const CLIENT_COLUMNS: DataColumn<ApiRecord>[] = [
  { key: 'name', header: 'Name', sortable: true, filter: 'text', cell: person },
  { key: 'status', header: 'Status', sortable: true, filter: 'select', cell: status },
  { key: 'category', header: 'Category', sortable: true, filter: 'select' },
  { key: 'city', header: 'City', sortable: true, filter: 'select' },
  { key: 'orders', header: 'Orders', sortable: true, filter: 'range', align: 'end' },
  { key: 'amount', header: 'Amount', sortable: true, filter: 'range', align: 'end', cell: (r) => formatCurrency(r.amount) },
  { key: 'created_at', header: 'Created', sortable: true, filter: 'range', accessor: (r) => new Date(r.created_at), cell: (r) => <span className="whitespace-nowrap">{formatDate(r.created_at)}</span> },
];

/** Exports hold more than the table shows, with plain values instead of badges and formatted text. */
const EXPORT_COLUMNS: ExportColumn<ApiRecord>[] = [
  { header: 'ID', value: (r) => r.id },
  { header: 'Name', value: (r) => r.name },
  { header: 'Email', value: (r) => r.email },
  { header: 'Phone', value: (r) => r.phone },
  { header: 'Status', value: (r) => cap(r.status) },
  { header: 'Category', value: (r) => r.category },
  { header: 'City', value: (r) => r.city },
  { header: 'Orders', value: (r) => r.orders },
  { header: 'Amount', value: (r) => r.amount },
  { header: 'Created', value: (r) => new Date(r.created_at) },
];
const NO_SERVER_FILTERS = { status: '', category: '', city: '', name: '', amount_min: '', amount_max: '', date_from: '', date_to: '' };
const failingFetch: typeof fetch = (input, init) => mockFetch(`${String(input)}&simulate=error`, init);
const day = (iso: string) => formatDate(`${iso}T00:00:00`);

function ServerExample() {
  const [failing, setFailing] = useState(false);
  const [selected, setSelected] = useState<Map<string | number, ApiRecord>>(new Map());
  // Open on wide screens; on phones the fields would push the records far down.
  const [showFilters, setShowFilters] = useState(() => window.matchMedia('(min-width: 768px)').matches);
  const filtersId = useId();
  const table = useServerTable<ApiRecord>({
    url: '/api/records',
    fetcher: failing ? failingFetch : mockFetch,
    sort: 'created_at',
    direction: 'desc',
    filters: NO_SERVER_FILTERS,
  });
  const f = table.filters;
  const badDates = !!f.date_from && !!f.date_to && f.date_from > f.date_to;
  const badAmounts = !!f.amount_min && !!f.amount_max && Number(f.amount_min) > Number(f.amount_max);

  const chip = (label: string, value: string, ...keys: string[]): FilterChip[] => (value ? [{ key: keys[0]!, label, value, onRemove: () => keys.forEach((k) => table.setFilter(k, '')) }] : []);
  const chips: FilterChip[] = [
    ...(table.search.trim() ? [{ key: 'search', label: 'Search', value: table.search.trim(), onRemove: () => table.setSearch('') }] : []),
    ...chip('Status', f.status ? cap(f.status.replace(',', ' or ')) : '', 'status'),
    ...chip('Category', f.category ?? '', 'category'),
    ...chip('City', f.city ?? '', 'city'),
    ...chip('Name', f.name?.trim() ?? '', 'name'),
    ...chip('Amount', rangeText(f.amount_min, f.amount_max, (v) => formatCurrency(Number(v))), 'amount_min', 'amount_max'),
    ...chip('Created', rangeText(f.date_from, f.date_to, day), 'date_from', 'date_to'),
  ];
  const fieldCount = chips.filter((c) => c.key !== 'search').length;

  return (
    <>
      <Card
        flush
        title="Customers"
        subtitle="Search, filters, sorting and pages all run behind the API."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <SegmentedControl label="Server answer" value={failing ? 'error' : 'normal'} onChange={(v) => setFailing(v === 'error')} options={[{ value: 'normal', label: 'Working' }, { value: 'error', label: 'Failing' }]} />
            <Button size="sm" variant="outline" tone="secondary" icon="refresh" loading={table.status === 'loading'} onClick={table.reload}>Reload</Button>
          </div>
        }
      >
        <div className="flex flex-wrap items-center gap-2 border-b border-border p-4">
          <Input type="search" icon="search" size="sm" aria-label="Search all records" placeholder="Name, email, city or id" value={table.search} onChange={(e) => table.setSearch(e.target.value)} className="w-full sm:w-72" />
          <Button size="sm" variant={showFilters || fieldCount ? 'soft' : 'outline'} icon="filter" aria-expanded={showFilters} aria-controls={filtersId} onClick={() => setShowFilters(!showFilters)}>
            Filters{fieldCount ? ` (${fieldCount})` : ''}
          </Button>
          <div className="ms-auto">
            <ExportMenu fileName="customers" title="Customers" columns={EXPORT_COLUMNS} total={table.status === 'error' ? 0 : table.total} getRows={() => table.fetchAll()} filtered={table.filtered} selected={[...selected.values()]} />
          </div>
        </div>
        <div id={filtersId} hidden={!showFilters} className={showFilters ? 'grid gap-3 border-b border-border bg-surface-muted/50 p-4 sm:grid-cols-2 lg:grid-cols-4' : undefined}>
          <Field label="Status">
            <Select value={f.status} onChange={(e) => table.setFilter('status', e.target.value)}>
              <option value="">All</option>
              <option value="active,pending">Active or pending</option>
              {STATUSES.map((s) => <option key={s} value={s}>{cap(s)}</option>)}
            </Select>
          </Field>
          <Field label="Category">
            <Select value={f.category} onChange={(e) => table.setFilter('category', e.target.value)}>
              <option value="">All</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="City">
            <Select value={f.city} onChange={(e) => table.setFilter('city', e.target.value)}>
              <option value="">All</option>
              {CITIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Name contains">
            <Input value={f.name} onChange={(e) => table.setFilter('name', e.target.value, true)} />
          </Field>
          <Field label="Amount from">
            <Input type="number" min={0} inputMode="numeric" value={f.amount_min} onChange={(e) => table.setFilter('amount_min', e.target.value, true)} />
          </Field>
          <Field label="Amount to" error={badAmounts ? 'Enter an amount above the first one.' : undefined}>
            <Input type="number" min={0} inputMode="numeric" value={f.amount_max} onChange={(e) => table.setFilter('amount_max', e.target.value, true)} />
          </Field>
          <Field label="Created from">
            <Input type="date" max={f.date_to || undefined} value={f.date_from} onChange={(e) => table.setFilter('date_from', e.target.value)} />
          </Field>
          <Field label="Created to" error={badDates ? 'Choose a date after the first one.' : undefined}>
            <Input type="date" min={f.date_from || undefined} value={f.date_to} onChange={(e) => table.setFilter('date_to', e.target.value)} />
          </Field>
        </div>
        <FilterChips chips={chips} onClearAll={table.reset} className="border-b border-border px-4 py-3" />
        <ServerTable table={table} columns={SERVER_COLUMNS} rowKey={(r) => r.id} rowLabel={(r) => r.name} caption="Customers from the mock API" selected={selected} onSelectedChange={setSelected} />
      </Card>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card title="Last request" subtitle="Handled by the mock API in your browser, not by a server.">
          <p className="rounded-control bg-surface-muted p-3 font-mono text-xs break-all text-fg">GET {table.request}</p>
          {table.response && table.status === 'ready' && (
            <CodeBlock className="mt-4" language="json" title="meta and links" code={JSON.stringify({ meta: table.response.meta, links: table.response.links }, null, 2)} maxHeight="20rem" />
          )}
        </Card>
        <Card title="Connect your API">
          <CodeBlock
            code={`const table = useServerTable<Customer>({
  url: 'https://yourdomain.com/api/customers',
  pageSize: 25,
  sort: 'created_at',
  direction: 'desc',
  filters: { status: '' },
});

<Input value={table.search} onChange={(e) => table.setSearch(e.target.value)} />
<ExportMenu fileName="customers" title="Customers" columns={exportColumns}
  total={table.total} getRows={() => table.fetchAll()} filtered={table.filtered} />
<ServerTable table={table} columns={columns} rowKey={(r) => r.id} caption="Customers" />`}
          />
          <p className="mt-4 text-sm text-fg-muted">
            The full contract, with every parameter and error, is in <code className="rounded bg-surface-muted px-1 py-0.5 text-xs">docs/data-table-api.md</code>.
          </p>
        </Card>
      </div>
    </>
  );
}

function ClientExample() {
  const toast = useToast();
  const [rows, setRows] = useState<ApiRecord[] | null>(null);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    setRows(null);
    setError('');
    mockFetch('/api/records?per_page=200', { signal: ctrl.signal })
      .then(async (res) => {
        const body = (await res.json()) as PagedResponse<ApiRecord> & { message?: string };
        if (!res.ok) throw new Error(body.message);
        setRows(body.data);
      })
      .catch((e: unknown) => {
        if (!ctrl.signal.aborted) setError(e instanceof Error ? e.message : 'The records could not be loaded.');
      });
    return () => ctrl.abort();
  }, [attempt]);

  if (error) return <Alert tone="danger" title="The records could not be loaded" actions={<Button size="sm" tone="danger" onClick={() => setAttempt((n) => n + 1)}>Try again</Button>}>{error}</Alert>;
  if (!rows)
    return (
      <Card>
        <div className="space-y-4" aria-busy="true" aria-label="Loading records">{Array.from({ length: 8 }, (_, i) => <Skeleton key={i} className="h-6 w-full" />)}</div>
      </Card>
    );
  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <p className="flex-1 text-sm text-fg-muted">All 200 records are loaded once. After that, search, filters, sorting and pages need no request.</p>
        <Button size="sm" variant="outline" tone="secondary" onClick={() => setEmpty(!empty)}>{empty ? 'Show the records' : 'Show the empty state'}</Button>
        <Button size="sm" variant="outline" tone="secondary" icon="refresh" onClick={() => setAttempt((n) => n + 1)}>Reload</Button>
      </div>
      {empty ? (
        <Card><EmptyState icon="inbox" title="No customers yet" description="Customers appear here after the first order." actions={<Button onClick={() => setEmpty(false)}>Load sample customers</Button>} /></Card>
      ) : (
        <DataTable
          title="Customers"
          data={rows}
          columns={CLIENT_COLUMNS}
          rowKey={(r) => String(r.id)}
          selectable
          exportFileName="customers"
          emptyMessage="No record matches the search and filters."
          bulkActions={(sel, clear) => (
            <>
              <Button size="sm" variant="outline" tone="secondary" icon="copy" onClick={async () => { await copyText(sel.map((r) => r.email).join('\n')); toast.success(`${sel.length} email addresses copied`); }}>Copy emails</Button>
              <Button size="sm" variant="outline" tone="success" icon="check" onClick={() => { const ids = new Set(sel.map((r) => r.id)); setRows(rows.map((r) => (ids.has(r.id) ? { ...r, status: 'active' } : r))); clear(); toast.success(`${sel.length} records set to active`); }}>Set active</Button>
            </>
          )}
        />
      )}
    </>
  );
}

export default function DataTablesPage() {
  return (
    <>
      <PageHeader title="API data tables" description="The same 200 fictional records, paged by the server or in the browser." breadcrumbs={[{ label: 'Components' }, { label: 'Tables' }, { label: 'API data tables' }]} />
      <Tabs
        variant="pills"
        tabs={[
          { id: 'server', label: 'Server-side', icon: 'server', content: <div className="pt-5"><ServerExample /></div> },
          { id: 'client', label: 'Client-side', icon: 'browser', content: <div className="pt-5"><ClientExample /></div> },
          {
            id: 'which',
            label: 'Which one to use',
            icon: 'help',
            content: (
              <div className="grid gap-6 pt-5 md:grid-cols-2">
                <Card title="Server-side">
                  <p className="text-sm text-fg-muted">Choose this for thousands of records, for data that changes often, or when people may only see part of it. Each change sends one request for one page, and a newer request cancels the older one.</p>
                </Card>
                <Card title="Client-side">
                  <p className="text-sm text-fg-muted">Choose this for up to about a thousand records. Everything loads once, so filters feel instant. It adds sorting by several columns, hidden columns and bulk actions. Both kinds have filters, row selection and export.</p>
                </Card>
                <p className="text-sm text-fg-muted md:col-span-2">
                  Plain tables are in the <Link to="/ui/components/table" className="text-link hover:underline">table component</Link>. Every option of the client-side table is in the <Link to="/ui/plugins/data-table" className="text-link hover:underline">data table docs</Link>.
                </p>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
