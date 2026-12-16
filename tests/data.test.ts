import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { EXTRA_FLAGS, FLAG_COUNTRIES } from '../src/plugins/flags/countries.ts';
import { THIRD_PARTY, UPDATES, LAST_CHECKED } from '../src/pages/legal/data.ts';
import { cn } from '../src/utilities/cn.ts';
import { formatBytes, formatCurrency, formatPercent, initials } from '../src/utilities/format.ts';

const ROOT = join(import.meta.dirname, '..');

test('every flag has a 4:3 and a square SVG with its flag-icons ID', () => {
  const codes = [...FLAG_COUNTRIES.map((c) => c.code.toLowerCase()), ...Object.keys(EXTRA_FLAGS)];
  assert.ok(codes.length >= 250, `${codes.length} flags`);
  for (const code of codes)
    for (const ratio of ['4x3', '1x1']) {
      const file = join(ROOT, 'public/flags', ratio, `${code}.svg`);
      assert.ok(existsSync(file), `${ratio}/${code}.svg`);
      assert.match(readFileSync(file, 'utf8'), new RegExp(`<svg[^>]*id="flag-icons-${code}"`), `${ratio}/${code}.svg id`);
    }
});

test('the Canada flag has the symmetric leaf from flag-icons 6ab5517', () => {
  const ca = readFileSync(join(ROOT, 'public/flags/4x3/ca.svg'), 'utf8');
  assert.ok(ca.includes('M0 0h150.2v480H0zm489.9 0H640v480H489.9z'), 'even red bands');
});

test('third-party notices match the installed package versions', () => {
  const ids: Record<string, string> = { react: 'react', 'react-dom': 'react-dom', scheduler: 'scheduler', 'react-router': 'react-router', cookie: 'cookie', 'set-cookie-parser': 'set-cookie-parser', tailwindcss: 'tailwindcss', vite: 'vite', typescript: 'typescript' };
  for (const t of THIRD_PARTY.filter((t) => ids[t.id])) {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'node_modules', ids[t.id]!, 'package.json'), 'utf8'));
    assert.equal(t.version, pkg.version, `${t.name} version`);
    assert.equal(t.licence, pkg.license, `${t.name} licence`);
  }
});

test('third-party updates have full commit IDs and are not after the last check', () => {
  for (const u of UPDATES) {
    assert.match(u.sha, /^[0-9a-f]{40}$/, u.title);
    assert.ok(new Date(u.at) <= new Date(LAST_CHECKED), u.title);
  }
});

test('cn joins truthy class names', () => {
  assert.equal(cn('a', false, null, 'b', { c: true, d: false }, ['e']), 'a b c e');
});

test('formatters use Indian defaults', () => {
  assert.equal(formatBytes(512), '512 B');
  assert.equal(formatBytes(1536), '1.5 KB');
  assert.equal(formatCurrency(1234567), '₹12,34,567');
  assert.equal(formatPercent(4.25), '+4.3%');
  assert.equal(initials('Gopi Ram'), 'GR');
});
