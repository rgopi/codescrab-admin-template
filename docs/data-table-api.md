# Data table API

The contract between `useServerTable` and your backend. The mock in `src/services/mockApi/recordsHandler.ts` implements all of it, and `/ui/data-tables` shows it working on 200 fictional records.

## Request

`GET /api/records?page=1&per_page=10&search=meera&sort=created_at&direction=desc&status=active`

| Parameter | Type | Default | Notes |
|---|---|---|---|
| `page` | whole number from 1 | `1` | A page past the end returns the last page. |
| `per_page` | 1 to 200 | `10` | |
| `search` | text | | Looks in name, email, city and id. Ignores case. |
| `sort` | `id`, `name`, `city`, `status`, `category`, `orders`, `amount`, `created_at` | `id` | Allow only known columns. Never put the value into SQL directly. |
| `direction` | `asc` or `desc` | `asc` | |
| `status` | `active`, `pending`, `inactive`, `suspended` | | Several values with commas: `active,pending`. |
| `category` | `Standard`, `Premium`, `Business`, `Trial` | | Several values with commas. |
| `city` | text | | Several values with commas. |
| `date_from`, `date_to` | `YYYY-MM-DD` | | Compared with `created_at`. Both days are included. |
| `name` | text | | Part of the name. Ignores case. |
| `amount_min`, `amount_max` | number | | Both ends are included. |

`simulate=error` exists only in the mock. It returns a 500, so you can see the error state.

`useServerTable` sends `page`, `per_page`, `sort`, `direction`, `search` and every entry of `filters` that has a value.

## Answer

```json
{
  "data": [
    {
      "id": 3,
      "name": "Sana Saxena",
      "email": "sana.saxena@yourdomain.com",
      "phone": "+91 9876XXXXXX",
      "city": "Hyderabad",
      "status": "pending",
      "category": "Standard",
      "orders": 44,
      "amount": 181896,
      "created_at": "2025-07-18T00:25:00Z"
    }
  ],
  "meta": { "current_page": 1, "per_page": 10, "total": 200, "last_page": 20 },
  "links": {
    "first": "/api/records?per_page=10&page=1",
    "last": "/api/records?per_page=10&page=20",
    "prev": null,
    "next": "/api/records?per_page=10&page=2"
  }
}
```

`amount` is in rupees. `created_at` is ISO 8601 in UTC. The table needs `data` and `meta`. `links` is there for other clients.

## Errors

| Status | When | Body |
|---|---|---|
| 422 | A parameter is not valid | `{ "message": "The request is not valid.", "errors": { "sort": ["Sort must be one of: …"] } }` |
| 500 | The server failed | `{ "message": "The server could not load the records." }` |

The table shows `message` with a **Try again** button.

## Client side

```tsx
import { ServerTable } from '@/plugins/datatable/ServerTable';
import { useServerTable } from '@/plugins/datatable/useServerTable';

const table = useServerTable<Customer>({
  url: 'https://yourdomain.com/api/customers',
  pageSize: 25,
  sort: 'created_at',
  direction: 'desc',
  filters: { status: '', city: '' },
});

<Input type="search" aria-label="Search" value={table.search} onChange={(e) => table.setSearch(e.target.value)} />
<ServerTable table={table} rowKey={(r) => r.id} caption="Customers" columns={[
  { key: 'name', header: 'Name', sortable: true, primary: true },
  { key: 'amount', header: 'Amount', sortable: true, align: 'end', cell: (r) => formatCurrency(r.amount) },
]} />
```

- A new request cancels the one before it, so an old answer never replaces a newer one.
- Typing in the search waits for a short pause before it sends a request.
- Changing the search, a filter, the sort or the page size goes back to page 1, in the same request.
- `table.setFilter('name', value, true)` waits for a pause in typing. Without `true` the request goes out at once, which suits lists and dates.

## Export and row selection

```tsx
import { ExportMenu } from '@/plugins/datatable/ExportMenu';

const [selected, setSelected] = useState<Map<string | number, Customer>>(new Map());

<ExportMenu
  fileName="customers"
  title="Customers"
  columns={[{ header: 'Name', value: (r) => r.name }, { header: 'Amount', value: (r) => r.amount }]}
  total={table.total}
  getRows={() => table.fetchAll()}
  filtered={table.filtered}
  selected={[...selected.values()]}
/>
<ServerTable … selected={selected} onSelectedChange={setSelected} rowLabel={(r) => r.name} />
```

- **Selected rows** exports the rows you ticked, also when they are on another page.
- **All filtered results** calls `fetchAll()`, which repeats the current request with `per_page=200` until the last page. Set `exportPageSize` if your API allows fewer. For very large lists, build the file on the server instead.
- Formats are CSV, JSON, Excel (`.xlsx`) and print. Files are made in the browser.
- `FilterChips` shows the active filters with a button on each and **Clear all filters**.

## Replacing the mock

1. Leave out `fetcher: mockFetch`. The hook then uses the browser's `fetch`.
2. Set `url` to your endpoint.
3. To send a login token, pass your own `fetcher`:

```ts
const fetcher: typeof fetch = (input, init) =>
  fetch(input, { ...init, headers: { ...init?.headers, Authorization: `Bearer ${getToken()}` } });
```

If your backend uses other names, translate them inside `fetcher` and return a `Response` in the shape above. Laravel's `paginate()` with an API resource already returns `data`, `meta` and `links` in this shape.

## The 200 records

They live in `src/services/mockApi/data/records.json` and are made by `python tools/make-records.py`. The script uses a fixed seed, so it writes the same file each time. All people are fictional, addresses use `yourdomain.com`, and phone numbers are masked.
