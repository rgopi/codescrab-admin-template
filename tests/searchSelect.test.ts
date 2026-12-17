import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterRecords, matchRange } from '../src/components/forms/searchSelect/searchMatch.ts';
import { handleSearch } from '../src/services/mockApi/searchHandler.ts';

test('search modes match from the start, anywhere or at the end', () => {
  assert.deepEqual(matchRange('Gopal Rao', 'go', { mode: 'startsWith' }), [0, 2]);
  assert.equal(matchRange('Nagour', 'go', { mode: 'startsWith' }), null);
  assert.deepEqual(matchRange('Nagour', 'go', { mode: 'contains' }), [2, 4]);
  assert.deepEqual(matchRange('Jaipur', 'pur', { mode: 'endsWith' }), [3, 6]);
  assert.equal(matchRange('Puri', 'pur', { mode: 'endsWith' }), null);
});

test('search is case-insensitive, trims spaces and treats symbols literally', () => {
  assert.deepEqual(matchRange('India', '  IN ', { mode: 'startsWith' }), [0, 2]);
  assert.equal(matchRange('India', 'IN', { mode: 'startsWith', caseSensitive: true }), null);
  assert.deepEqual(matchRange("D'Souza Anil", "d'souza  anil"), [0, 12]);
  assert.equal(matchRange('Item (x+1)', '.*'), null);
  assert.deepEqual(matchRange('Item (x+1)', '(x+'), [5, 8]);
  assert.deepEqual(matchRange('Order 2024-15', '2024'), [6, 10]);
  const rows = [{ name: 'A' }, { name: 'B' }];
  assert.equal(filterRecords(rows, '   ', (r) => r.name).length, 2);
});

test('mock API filters, paginates and reports totals', () => {
  const first = handleSearch('customers', { search: 'kum', page: '1', limit: '20', searchMode: 'contains' });
  assert.equal(first.status, 200);
  assert.ok(first.body.success);
  if (!first.body.success) return;
  const { total, hasMore, lastPage } = first.body.pagination;
  assert.equal(first.body.data.length, Math.min(20, total));
  assert.equal(hasMore, total > 20);
  const last = handleSearch('customers', { search: 'kum', page: String(lastPage), limit: '20' });
  assert.ok(last.body.success && !last.body.pagination.hasMore);
  const ends = handleSearch('cities', { search: 'pur', searchMode: 'endsWith', limit: '100' });
  assert.ok(ends.body.success && ends.body.data.every((c) => String(c.name).toLowerCase().endsWith('pur')));
});

test('mock API rejects invalid requests with the standard error shape', () => {
  const bad = handleSearch('customers', { page: '0', limit: '500', searchMode: 'fuzzy' });
  assert.equal(bad.status, 422);
  assert.ok(!bad.body.success && bad.body.errors && 'page' in bad.body.errors && 'limit' in bad.body.errors && 'searchMode' in bad.body.errors);
  assert.equal(handleSearch('unknown', {}).status, 404);
  assert.equal(handleSearch('customers', { simulate: 'error' }).status, 500);
  assert.equal(handleSearch('customers', { simulate: 'auth' }).status, 401);
  assert.equal(handleSearch('customers', { simulate: 'auth' }, { authorization: 'Bearer x' }).status, 200);
});
