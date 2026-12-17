# Dynamic search dropdown: API integration

How to connect `SearchSelect` (`src/components/forms/searchSelect/SearchSelect.tsx`) to your own server. The component, the mock API used by the demos, and the Core PHP, Laravel and Express examples in `examples/search-api/` all share one request and response contract. Keep to it and you can switch backends without touching the frontend.

Live demos: **Components → Searchable dropdown** (`/ui/components/searchable-dropdown`).

## Contents

- [A. Request](#a-request)
- [B. Success response](#b-success-response)
- [C. Error response](#c-error-response)
- [D. Backend examples](#d-backend-examples)
- [E. Frontend integration](#e-frontend-integration)
- [F. Performance and security](#f-performance-and-security)

## A. Request

### GET (default)

```http
GET /api/customers?search=go&page=1&limit=20&searchMode=contains
Accept: application/json
Authorization: Bearer <token>
```

### POST

Use POST when the filter is long or must not appear in server logs or browser history.

```http
POST /api/customers
Content-Type: application/json
Accept: application/json

{ "search": "go", "page": 1, "limit": 20, "searchMode": "contains" }
```

| Parameter | Type | Default | Rules |
| --- | --- | --- | --- |
| `search` | string | `""` | Trimmed, inner spaces collapsed. At most 100 characters. Empty returns the first page of everything. |
| `page` | integer | `1` | 1 or more. |
| `limit` | integer | `20` | 1 to 100. The component sends its `pageSize`. |
| `searchMode` | string | `contains` | `startsWith`, `contains` or `endsWith`. |

Extra filters (`status=active`, `stateId=12`) are sent with `api.extraParams` and pass through unchanged.

### Search modes

| Mode | Matches `search=go` | SQL pattern |
| --- | --- | --- |
| `startsWith` | **Go**pal, **Go**a | `name LIKE 'go%'` |
| `contains` | **Go**pal, Na**go**ur, Ar**go**s | `name LIKE '%go%'` |
| `endsWith` | Chica**go**, Lo**go** | `name LIKE '%go'` |

Matching is case-insensitive (use a `_ci` collation in MySQL, `ILIKE` in PostgreSQL). Escape `%`, `_` and `\` in the user's text before adding your own wildcards, so `50%` finds "50%" and not "50 anything".

## B. Success response

HTTP 200:

```json
{
  "success": true,
  "data": [
    { "id": 1, "name": "Gopal Rao", "email": "gopal.rao@yourdomain.com", "city": "Chennai" },
    { "id": 2, "name": "Gopinath Iyer", "email": "gopinath.iyer@yourdomain.com", "city": "Madurai" }
  ],
  "pagination": {
    "currentPage": 1,
    "perPage": 20,
    "total": 150,
    "lastPage": 8,
    "hasMore": true
  },
  "meta": {
    "search": "go",
    "searchMode": "contains"
  }
}
```

| Field | Required | Used for |
| --- | --- | --- |
| `success` | Yes | `false` is treated as an error even with HTTP 200. |
| `data` | Yes | Array of records. Each needs the `valueField` (default `id`) and `labelField` (default `name`); any other fields can be shown with `descriptionField` or `renderOption`. |
| `pagination.hasMore` | Yes | Whether scrolling loads another page. |
| `pagination.total` | No | Shown as "20 of 150 results". |
| `pagination.currentPage`, `perPage`, `lastPage` | No | For your own clients and debugging. |
| `meta` | No | Echo of what the server searched for. |

If your API already has another shape, keep it and map it with `api.mapResponse` (see E).

## C. Error response

```json
{
  "success": false,
  "message": "Unable to fetch customers.",
  "errors": {
    "search": ["Invalid search parameter."]
  }
}
```

`message` is shown in the dropdown next to a **Retry** button, so write it for the end user. `errors` (field → messages) is optional and is available to your code on `SearchApiError.errors`. Never send stack traces, SQL or server paths.

| Status | When | Message the user sees (if the body has none) |
| --- | --- | --- |
| 200 | Success, including zero results (`data: []`). | — |
| 400 | Malformed request (bad JSON body). | The search request was not valid. |
| 401 | Not signed in or token expired. | Sign in again to search. |
| 403 | Signed in but not allowed to see this list. | You do not have access to these results. |
| 422 | Validation failed (`errors` lists the fields). | Check the search text and try again. |
| 429 | Rate limit hit. | Too many searches. Wait a moment and try again. |
| 500 | Server or database failure. | The server could not finish the search. Try again. |

A network failure (server down, offline) shows "Could not reach the server. Check your connection and try again."

## D. Backend examples

Complete files are in `examples/search-api/`. Each one validates input, applies the three search modes with bound parameters (no SQL built from user text), paginates, returns the response above, and turns failures into the error shape. `examples/search-api/schema.sql` creates the table.

### Core PHP (PDO)

`examples/search-api/core-php/customers.php`, the essential part:

```php
$escaped = addcslashes($search, '\\%_');
$pattern = match ($searchMode) {
    'startsWith' => $escaped . '%',
    'endsWith'   => '%' . $escaped,
    default      => '%' . $escaped . '%',
};

$stmt = $pdo->prepare(
    "SELECT id, name, email, city FROM customers
     WHERE name LIKE :pattern ESCAPE '\\\\'
     ORDER BY name, id LIMIT :limit OFFSET :offset"
);
$stmt->bindValue(':pattern', $pattern);
$stmt->bindValue(':limit', $limit, PDO::PARAM_INT);
$stmt->bindValue(':offset', ($page - 1) * $limit, PDO::PARAM_INT);
$stmt->execute();
```

Use `PDO::ATTR_EMULATE_PREPARES => false` and read credentials from the environment.

### Laravel (Query Builder or Eloquent)

`examples/search-api/laravel/CustomerSearchController.php`:

```php
$paginator = DB::table('customers')            // or Customer::query()
    ->select(['id', 'name', 'email', 'city'])
    ->when($search !== '', fn ($q) => $q->whereRaw("name LIKE ? ESCAPE '\\\\'", [$pattern]))
    ->orderBy('name')->orderBy('id')
    ->paginate($limit, ['*'], 'page', $page);

return response()->json([
    'success'    => true,
    'data'       => $paginator->items(),
    'pagination' => [
        'currentPage' => $paginator->currentPage(),
        'perPage'     => $paginator->perPage(),
        'total'       => $paginator->total(),
        'lastPage'    => $paginator->lastPage(),
        'hasMore'     => $paginator->hasMorePages(),
    ],
    'meta' => ['search' => $search, 'searchMode' => $searchMode],
]);
```

Route with `auth:sanctum` and `throttle:60,1`. Validation errors are returned as a 422 in the standard shape; `laravel/README.md` shows how to make Laravel's own 401 and 429 match too.

### Node.js (Express)

`examples/search-api/express/server.js`:

```js
const escaped = search.replace(/[\\%_]/g, (c) => '\\' + c);
const pattern = searchMode === 'startsWith' ? `${escaped}%` : searchMode === 'endsWith' ? `%${escaped}` : `%${escaped}%`;

const [data] = await pool.query(
  "SELECT id, name, email, city FROM customers WHERE name LIKE ? ESCAPE '\\\\' ORDER BY name, id LIMIT ? OFFSET ?",
  [pattern, limit, (page - 1) * limit],
);
```

It also includes `express-rate-limit`, an auth middleware placeholder, a JSON-body error handler and a 500 handler that logs details but returns only a safe message.

## E. Frontend integration

```tsx
import { SearchSelect } from '@/components/forms/searchSelect/SearchSelect';

<SearchSelect
  api={{
    url: '/api/customers',                 // endpoint
    method: 'GET',                         // or 'POST' (JSON body)
    params: { search: 'q', page: 'page', limit: 'per_page', searchMode: 'mode' }, // only if your names differ
    extraParams: { status: 'active' },     // fixed filters
    headers: () => ({ Authorization: `Bearer ${getToken()}` }), // read on every request
    credentials: 'include',                // cookie auth across origins (Sanctum SPA)
  }}
  valueField="id"                          // record field used as the value
  labelField="name"                        // record field shown and searched
  descriptionField="email"                 // optional second line
  searchMode="contains"
  minSearchLength={2}
  debounce={300}
  pageSize={20}
  value={customerId}
  onChange={(id, record) => setCustomerId(id)}
/>
```

- **Pagination:** the next page is requested when the list is scrolled near the end or the arrow keys reach the last rows, while `hasMore` is true. Pages are cached per search text, so going back to an earlier search does not refetch.
- **Response mapping:** for a different shape, pass `mapResponse: (json) => ({ items, hasMore, total })`. Example for Laravel's default paginator: `mapResponse: (json) => { const p = json as { data: object[]; current_page: number; last_page: number; total: number }; return { items: p.data, hasMore: p.current_page < p.last_page, total: p.total }; }`.
- **Errors:** any non-2xx status or `success: false` shows the `message` with Retry. Programmatic access is through `createApiProvider`, which throws `SearchApiError` with `status`, `message` and `errors`.
- **Pre-selected values:** when editing a record, pass its option with `selectedOptions={[customer]}` so the label shows before any search.
- **Your own client:** `api` also accepts a function `(request, signal) => Promise<{ items, hasMore, total? }>` for GraphQL, axios or an SDK. Pass `signal` on so cancellation still works.
- **Demo mock:** the demos add `fetcher: mockFetch`. Remove it to call the real URL; nothing else changes.

## F. Performance and security

**In the browser (done by the component)**

- Debounce: one request after typing pauses (`debounce`, default 300 ms), not one per key.
- Minimum length: nothing is sent below `minSearchLength` (default 1 for remote).
- Cancellation: a new search aborts the request still running, so slow answers never overwrite newer ones.
- Caching: results are kept per search text and page while the component is mounted.
- Hybrid: pre-loaded options answer instantly; the server is asked only when fewer than `pageSize` local rows match.
- Rendering: local lists draw at most `maxLocalResults` (100) rows.

**On the server (your responsibility)**

- Validate every parameter and cap `limit` (100) and `search` length (100). Return 422 for bad input.
- Never put user text into SQL. Use bound parameters, and escape `%`, `_` and `\` inside LIKE patterns.
- Always paginate on the server (`LIMIT`/`OFFSET`, or keyset pagination for very large tables). Return only the columns the dropdown needs.
- Require authentication and check the user may read this list (401/403). Filter rows by tenant or owner where needed.
- Rate limit per user or IP (for example 60 a minute) and answer 429.
- Index the searched column. `startsWith` can use a normal B-tree index; `contains` and `endsWith` cannot. For large tables use a FULLTEXT index, PostgreSQL `pg_trgm`, or a search engine, or store a reversed column for `endsWith`.
- Log failures with details on the server; send the user only a short message.
- Avoid needless requests: keep `minSearchLength` at 2 or more for very large tables, and prefer local or hybrid mode for lists under a few thousand rows.
