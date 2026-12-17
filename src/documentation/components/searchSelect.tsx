import { useState } from 'react';
import { Button } from '@/components/buttons/Button';
import { Switch } from '@/components/forms/Choice';
import { Field } from '@/components/forms/Field';
import { SearchSelect } from '@/components/forms/searchSelect/SearchSelect';
import type { OptionValue, SearchMode } from '@/components/forms/searchSelect/types';
import { SegmentedControl } from '@/components/buttons/ButtonGroup';
import { useDataset } from '@/services/mockApi/datasets';
import { clearMockRequestLog, mockFetch, mockLatency, useMockRequestLog } from '@/services/mockApi/mockFetch';
import { cn } from '@/utilities/cn';
import { formatCurrency } from '@/utilities/format';
import type { ComponentDoc } from '../types';

const show = (v: OptionValue | OptionValue[] | null) => (v === null || (Array.isArray(v) && !v.length) ? 'nothing' : Array.isArray(v) ? v.join(', ') : String(v));

/** Selected value under each demo, so the result of a pick is visible. */
function Picked({ value }: { value: OptionValue | OptionValue[] | null }) {
  return (
    <p className="mt-2 text-xs text-fg-muted">
      Value: <code className="font-mono text-fg">{show(value)}</code>
    </p>
  );
}

/** Live list of the mock API calls: shows debouncing and cancellation at work. */
function RequestLog() {
  const log = useMockRequestLog();
  const sent = log.length;
  const cancelled = log.filter((e) => e.status === 'cancelled').length;
  return (
    <div className="mt-4 rounded-card border border-border bg-surface-muted/50 p-3 text-xs">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="font-medium text-fg">
          Mock API requests: {sent} sent, {cancelled} cancelled
        </span>
        <button type="button" onClick={clearMockRequestLog} className="font-medium text-link hover:underline">
          Clear
        </button>
      </div>
      {log.length === 0 ? (
        <p className="text-fg-muted">Type in a remote dropdown. Fast typing sends one request, not one per key.</p>
      ) : (
        <ul className="space-y-1 font-mono">
          {log.slice(0, 5).map((e) => (
            <li key={e.id} className="flex gap-2">
              <span className={cn('w-20 shrink-0', e.status === 'cancelled' ? 'text-warning-soft-fg' : e.httpStatus && e.httpStatus >= 400 ? 'text-danger' : e.status === 'done' ? 'text-success' : 'text-fg-muted')}>
                {e.status === 'done' ? e.httpStatus : e.status}
              </span>
              <span className="min-w-0 flex-1 truncate text-fg-muted">
                {e.method} {decodeURIComponent(e.url)}
              </span>
              {e.ms !== undefined && <span className="shrink-0 text-fg-subtle">{e.ms} ms</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function LocalDemo() {
  const countries = useDataset('countries');
  const customers = useDataset('customers');
  const [a, setA] = useState<OptionValue | OptionValue[] | null>(null);
  const [b, setB] = useState<OptionValue | OptionValue[] | null>(null);
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <Field label={`Country (${countries.length} records)`}>
        <SearchSelect options={countries} descriptionField="region" value={a} onChange={setA} placeholder="Select a country" />
        <Picked value={a} />
      </Field>
      <Field label={`Customer (${customers.length} records)`} hint="Draws the first 100 matches; keep typing to narrow.">
        <SearchSelect options={customers} descriptionField="email" value={b} onChange={setB} placeholder="Select a customer" />
        <Picked value={b} />
      </Field>
    </div>
  );
}

function RemoteDemo() {
  const [v, setV] = useState<OptionValue | OptionValue[] | null>(null);
  const [post, setPost] = useState(false);
  return (
    <div className="w-full max-w-xl">
      <Field label="Customer (server search)" hint="Debounced 300 ms, at least 1 character, 20 per page; scroll for more.">
        <SearchSelect
          api={{ url: '/api/customers', method: post ? 'POST' : 'GET', fetcher: mockFetch }}
          descriptionField={(r) => `${r.email} · ${r.city}`}
          value={v}
          onChange={setV}
          placeholder="Search customers"
        />
      </Field>
      <Picked value={v} />
      <Switch className="mt-3" checked={post} onChange={setPost} label="Send as POST with a JSON body" />
      <RequestLog />
    </div>
  );
}

function HybridDemo() {
  const popular = useDataset('cities', 25);
  const [v, setV] = useState<OptionValue | OptionValue[] | null>(null);
  return (
    <div className="w-full max-w-xl">
      <Field label="City" hint="25 cities are pre-loaded. Searches with fewer than 20 local matches also ask the server; duplicates are dropped.">
        <SearchSelect dataSource="hybrid" options={popular} api={{ url: '/api/cities', fetcher: mockFetch }} descriptionField="state" value={v} onChange={setV} placeholder="Select a city" />
      </Field>
      <Picked value={v} />
      <RequestLog />
    </div>
  );
}

function ModeDemo({ mode, dataset, label, hint }: { mode: SearchMode; dataset: 'countries' | 'employees' | 'cities'; label: string; hint: string }) {
  const rows = useDataset(dataset);
  const [v, setV] = useState<OptionValue | OptionValue[] | null>(null);
  return (
    <div className="w-full max-w-md">
      <Field label={label} hint={hint}>
        <SearchSelect options={rows} searchMode={mode} descriptionField={dataset === 'cities' ? 'state' : dataset === 'employees' ? 'designation' : 'region'} value={v} onChange={setV} />
      </Field>
      <Picked value={v} />
    </div>
  );
}

function ModeCompare() {
  const rows = useDataset('cities');
  const [mode, setMode] = useState<SearchMode>('contains');
  return (
    <div className="w-full max-w-md space-y-3">
      <SegmentedControl
        label="Search mode"
        options={[
          { value: 'startsWith', label: 'Starts with' },
          { value: 'contains', label: 'Contains' },
          { value: 'endsWith', label: 'Ends with' },
        ]}
        value={mode}
        onChange={setMode}
      />
      <SearchSelect options={rows} searchMode={mode} descriptionField="state" placeholder={`City (${mode})`} aria-label="City" />
    </div>
  );
}

function MultipleDemo() {
  const states = useDataset('states');
  const [a, setA] = useState<OptionValue | OptionValue[] | null>([]);
  const [b, setB] = useState<OptionValue | OptionValue[] | null>([]);
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <div>
        <Field label="States (local)">
          <SearchSelect options={states} multiple descriptionField="capital" value={a} onChange={setA} placeholder="Select states" />
        </Field>
        <Picked value={a} />
      </div>
      <div>
        <Field label="Team members (server)">
          <SearchSelect api={{ url: '/api/employees', fetcher: mockFetch }} multiple maxTags={3} descriptionField={(r) => `${r.designation} · ${r.department}`} value={b} onChange={setB} placeholder="Add people" />
        </Field>
        <Picked value={b} />
      </div>
    </div>
  );
}

function CustomFieldsDemo() {
  const [v, setV] = useState<OptionValue | OptionValue[] | null>(null);
  return (
    <div className="w-full max-w-xl">
      <Field label="Product" hint="Value is the SKU; each option shows price and stock.">
        <SearchSelect
          api={{ url: '/api/products', fetcher: mockFetch }}
          minSearchLength={0}
          valueField="sku"
          labelField="name"
          value={v}
          onChange={setV}
          placeholder="Select a product"
          renderOption={(r, s) => (
            <span className="flex min-w-0 flex-1 items-center gap-3">
              <span className="min-w-0 flex-1">
                <span className="block truncate">{s.label}</span>
                <span className="block truncate text-xs text-fg-muted">
                  {String(r.sku)} · {String(r.category)}
                </span>
              </span>
              <span className="shrink-0 text-end text-xs">
                <span className="block font-medium text-fg tabular-nums">{formatCurrency(Number(r.price))}</span>
                <span className={cn('block', Number(r.stock) === 0 ? 'text-danger' : 'text-fg-muted')}>{Number(r.stock) === 0 ? 'Out of stock' : `${String(r.stock)} in stock`}</span>
              </span>
            </span>
          )}
        />
      </Field>
      <Picked value={v} />
    </div>
  );
}

function StatesDemo() {
  const [slow, setSlow] = useState(false);
  const fetcher: typeof fetch = async (input, init) => {
    const saved = { ...mockLatency };
    if (slow) Object.assign(mockLatency, { min: 2500, max: 3000 });
    try {
      return await mockFetch(input, init);
    } finally {
      Object.assign(mockLatency, saved);
    }
  };
  return (
    <div className="grid w-full max-w-3xl gap-4 sm:grid-cols-2">
      <div className="space-y-2">
        <Field label="Loading" hint="Type to see the spinner and loading text.">
          <SearchSelect api={{ url: '/api/employees', fetcher }} loadingText="Looking up employees…" placeholder="Search employees" />
        </Field>
        <Switch checked={slow} onChange={setSlow} label="Slow network (3 seconds)" />
      </div>
      <Field label="Empty" hint="Type “xyz” to see the empty text.">
        <SearchSelect api={{ url: '/api/countries', fetcher: mockFetch }} emptyText="No country matches that name" placeholder="Search countries" />
      </Field>
      <Field label="Minimum length" hint="Searches only from 3 characters.">
        <SearchSelect api={{ url: '/api/customers', fetcher: mockFetch }} minSearchLength={3} placeholder="Search customers" />
      </Field>
      <Field label="Disabled">
        <SearchSelect options={[{ id: 1, name: 'Chennai' }]} defaultValue={1} disabled />
      </Field>
    </div>
  );
}

function ErrorDemo() {
  const [kind, setKind] = useState<'error' | 'auth' | 'ratelimit' | 'none'>('error');
  return (
    <div className="w-full max-w-xl space-y-3">
      <SegmentedControl
        label="Server answer"
        options={[
          { value: 'error', label: '500 error' },
          { value: 'auth', label: '401 no token' },
          { value: 'ratelimit', label: '429 limit' },
          { value: 'none', label: 'Working' },
        ]}
        value={kind}
        onChange={setKind}
      />
      <SearchSelect
        api={{ url: '/api/customers', fetcher: mockFetch, extraParams: kind === 'none' ? {} : { simulate: kind } }}
        placeholder="Search customers"
        aria-label="Customer"
      />
      <p className="text-xs text-fg-muted">Type a name to see the server's message with a Retry button. Pick “Working” and press Retry to recover.</p>
    </div>
  );
}

function AuthHeaderDemo() {
  const [token, setToken] = useState(true);
  return (
    <div className="w-full max-w-xl space-y-3">
      <Switch checked={token} onChange={setToken} label="Send Authorization header" />
      <SearchSelect
        key={String(token)}
        api={{ url: '/api/customers', fetcher: mockFetch, extraParams: { simulate: 'auth' }, headers: (): Record<string, string> => (token ? { Authorization: 'Bearer demo-token' } : {}) }}
        placeholder="Search customers"
        aria-label="Customer"
      />
      <Button size="sm" variant="link" onClick={clearMockRequestLog}>
        Clear request log
      </Button>
    </div>
  );
}

export const searchSelectDocs: ComponentDoc[] = [
  {
    slug: 'searchable-dropdown',
    name: 'Searchable dropdown',
    category: 'Forms',
    icon: 'search',
    description:
      'Dynamic searchable select for local JSON, a server API, or both (hybrid). Starts-with, contains and ends-with matching; debounced, cancellable, paginated server search with loading, empty and error states; single or multiple selection; keyboard support.',
    importCode: "import { SearchSelect } from '@/components/forms/searchSelect/SearchSelect';",
    source: 'src/components/forms/searchSelect/SearchSelect.tsx',
    keywords: ['select', 'dropdown', 'search', 'autocomplete', 'remote', 'ajax', 'api', 'server side', 'typeahead', 'select2', 'lookup', 'json'],
    examples: [
      {
        title: '1. Local JSON search',
        description:
          'Use for lists you already have in the browser (up to a few thousand rows): countries, states, statuses. Filtering is instant and sends no requests. Only the first 100 matches are drawn (maxLocalResults), so large lists stay fast. Props: options, labelField, valueField, descriptionField.',
        render: () => <LocalDemo />,
        noHtml: true,
        code: `import countries from '@/services/mockApi/data/countries.json';

<SearchSelect options={countries} descriptionField="region" value={country} onChange={setCountry} />`,
      },
      {
        title: '2. Remote API search',
        description:
          'Use when the list is large or changes often (customers, orders, invoices). The server filters and paginates; the component waits 300 ms after typing (debounce), cancels the previous request when a new one starts, caches pages and loads the next page on scroll. Props: api, debounce, minSearchLength, pageSize.',
        render: () => <RemoteDemo />,
        noHtml: true,
        code: `<SearchSelect
  api={{ url: '/api/customers', method: 'GET' }}   // or method: 'POST' for a JSON body
  descriptionField={(r) => \`\${r.email} · \${r.city}\`}
  debounce={300}
  minSearchLength={1}
  pageSize={20}
  value={customerId}
  onChange={setCustomerId}
/>`,
      },
      {
        title: '3. Hybrid search',
        description:
          'Use when a short list covers most picks (popular or recent items) but users sometimes need the full set. Pre-loaded options are searched instantly; when fewer than pageSize match, the server is asked too and its rows are added under “More from the server”, without duplicates (compared by valueField).',
        render: () => <HybridDemo />,
        noHtml: true,
        code: `<SearchSelect
  dataSource="hybrid"
  options={popularCities}
  api={{ url: '/api/cities' }}
  descriptionField="state"
/>`,
      },
      {
        title: '4. Starts with',
        description: 'Use for codes and names people type from the start, such as country or SKU prefixes. Type “in” to get India and Indonesia, but not Spain or Argentina.',
        render: () => <ModeDemo mode="startsWith" dataset="countries" label="Country" hint="Try “in” or “united”." />,
        noHtml: true,
        code: `<SearchSelect options={countries} searchMode="startsWith" />`,
      },
      {
        title: '5. Contains anywhere',
        description: 'The default. Use when people may remember any part of a name, such as a surname. Type “nair” or “kum”.',
        render: () => <ModeDemo mode="contains" dataset="employees" label="Employee" hint="Try “nair”, “kum” or “d'souza”." />,
        noHtml: true,
        code: `<SearchSelect options={employees} searchMode="contains" />`,
      },
      {
        title: '6. Ends with',
        description: 'Use for suffixes: file extensions, email domains, place names. Type “pur” to find Jaipur, Kanpur and Nagpur. The switch below compares all three modes on the same list.',
        render: () => (
          <div className="grid w-full gap-6 lg:grid-cols-2">
            <ModeDemo mode="endsWith" dataset="cities" label="City" hint="Try “pur”, “bad” or “nagar”." />
            <ModeCompare />
          </div>
        ),
        noHtml: true,
        code: `<SearchSelect options={cities} searchMode="endsWith" />

// The same setting is sent to the server as searchMode=endsWith:
<SearchSelect api={{ url: '/api/cities' }} searchMode="endsWith" />`,
      },
      {
        title: '7. Multiple selection',
        description: 'Use for tags, team members or regions. Picks show as removable tags; Backspace in the empty search removes the last one, and the list stays open between picks. Works with local and remote sources. Props: multiple, maxTags.',
        render: () => <MultipleDemo />,
        noHtml: true,
        code: `<SearchSelect options={states} multiple value={stateIds} onChange={setStateIds} />
<SearchSelect api={{ url: '/api/employees' }} multiple maxTags={3} />`,
      },
      {
        title: '8. Custom value and label fields',
        description: 'Use when your records do not have id and name, or when options need more than one line. valueField and labelField pick the fields; renderOption draws the row and receives the label with the match highlighted.',
        render: () => <CustomFieldsDemo />,
        noHtml: true,
        code: `<SearchSelect
  api={{ url: '/api/products' }}
  valueField="sku"
  labelField="name"
  minSearchLength={0}               // show the first page before typing
  renderOption={(product, { label }) => (
    <>
      <span className="flex-1">{label}<small>{product.sku}</small></span>
      <span>{formatCurrency(product.price)}</span>
    </>
  )}
/>`,
      },
      {
        title: '9. Loading and empty states',
        description: 'loadingText shows while a request runs and emptyText when nothing matches. minSearchLength tells people how many characters to type first. disabled locks the control.',
        render: () => <StatesDemo />,
        noHtml: true,
        code: `<SearchSelect api={{ url: '/api/employees' }} loadingText="Looking up employees…" />
<SearchSelect api={{ url: '/api/countries' }} emptyText="No country matches that name" />
<SearchSelect api={{ url: '/api/customers' }} minSearchLength={3} />
<SearchSelect options={cities} defaultValue={1} disabled />`,
      },
      {
        title: '10. API error handling',
        description:
          'Errors show the server\'s message (or a plain one for the HTTP status) with a Retry button; the dropdown never breaks. Headers can be a function, so every request carries a fresh token. The mock API answers 500, 401 or 429 on request so you can see each case.',
        render: () => (
          <div className="grid w-full gap-6 lg:grid-cols-2">
            <ErrorDemo />
            <AuthHeaderDemo />
          </div>
        ),
        noHtml: true,
        code: `<SearchSelect
  api={{
    url: '/api/customers',
    headers: () => ({ Authorization: \`Bearer \${getToken()}\` }),
  }}
/>

// Error body the component reads (HTTP 4xx or 5xx):
// { "success": false, "message": "Unable to fetch customers.", "errors": { "search": ["Invalid search parameter."] } }`,
      },
    ],
    props: [
      { name: 'dataSource', type: "'local' | 'remote' | 'hybrid'", default: 'from options and api', description: 'Where options come from.' },
      { name: 'options', type: 'object[]', description: 'Records searched in the browser (local and hybrid).' },
      { name: 'api', type: 'ApiConfig | SearchProvider', description: '{ url, method?, params?, extraParams?, headers?, credentials?, mapResponse?, fetcher? }, or (request, signal) => Promise<{ items, hasMore, total? }>.' },
      { name: 'valueField / labelField', type: 'string', default: "'id' / 'name'", description: 'Record fields used as the value and as the searched, shown label.' },
      { name: 'descriptionField', type: 'string | (record) => string', description: 'Second line under each option.' },
      { name: 'searchMode', type: "'startsWith' | 'contains' | 'endsWith'", default: "'contains'", description: 'How the text must match. Sent to the server as searchMode.' },
      { name: 'caseSensitive', type: 'boolean', default: 'false', description: 'Case-insensitive by default; whitespace is trimmed and collapsed.' },
      { name: 'minSearchLength', type: 'number', default: '0 local, 1 remote', description: 'Characters needed before searching.' },
      { name: 'debounce', type: 'number', default: '300', description: 'Milliseconds to wait after typing before a server request.' },
      { name: 'pageSize', type: 'number', default: '20', description: 'Rows per server page; also the hybrid threshold.' },
      { name: 'maxLocalResults', type: 'number', default: '100', description: 'Local matches drawn at once.' },
      { name: 'multiple / maxTags', type: 'boolean / number', default: 'false / 4', description: 'Multiple selection with removable tags.' },
      { name: 'value / defaultValue / onChange', type: 'OptionValue | OptionValue[] | null', description: 'onChange(value, record or records).' },
      { name: 'selectedOptions', type: 'object[]', description: 'Records for pre-selected values that are not in options (labels for server data).' },
      { name: 'clearable / disabled / invalid', type: 'boolean', default: 'true / false / false', description: 'Clear button, disabled state, error styling.' },
      { name: 'placeholder / searchPlaceholder', type: 'string', default: "'Search and select…' / 'Type to search…'", description: 'Text in the closed control and in the search box.' },
      { name: 'loadingText / emptyText', type: 'string', default: "'Searching…' / 'No results found'", description: 'Status messages.' },
      { name: 'renderOption', type: '(record, { query, active, selected, label }) => ReactNode', description: 'Custom option row.' },
      { name: 'size / name / id', type: "'sm' | 'md' | 'lg' / string / string", default: "'md'", description: 'Height; name adds a hidden input for plain form posts; id links a Field label.' },
    ],
    api: [
      { name: 'createApiProvider(config)', type: 'SearchProvider', description: 'Builds the HTTP provider used by api={…}; reusable outside the component.' },
      { name: 'matchRange(label, query, { mode, caseSensitive })', type: '[start, end] | null', description: 'The matching rules, shared by the component and the mock server.' },
      { name: 'SearchApiError', type: 'class', description: 'Thrown by providers: message, status, errors.' },
      { name: 'mockFetch', type: 'typeof fetch', description: 'Demo only: routes /api/:resource to src/services/mockApi. Remove fetcher to call your real API.' },
    ],
    a11y: [
      'The closed control is a button with aria-haspopup="listbox"; the search box is a combobox that points at the listbox with aria-activedescendant.',
      'Arrow keys move, Home and End jump, Enter picks, Escape closes and returns focus, Tab leaves. Typing on the closed control opens it with that letter.',
      'Options use aria-selected; multiple mode sets aria-multiselectable. Tags have “Remove …” buttons; Backspace removes the last tag.',
      'Loading, empty and error messages are announced; errors use role="alert".',
    ],
  },
];
