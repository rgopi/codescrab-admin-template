# Search API examples

Backends for the `SearchSelect` component, one per stack. All three accept the
same request and return the same JSON, so the frontend works with any of them
without changes. The full contract is in `docs/dynamic-search-dropdown-api.md`.

| Folder | Stack | Query safety |
| --- | --- | --- |
| `core-php/` | PHP 8.1+, PDO | Prepared statements, bound parameters |
| `laravel/` | Laravel 10+ | Query Builder bindings, Validator |
| `express/` | Node.js, Express, mysql2 | `?` placeholders |

`schema.sql` creates the `customers` table they query.
