import { test } from 'node:test';
import assert from 'node:assert/strict';
import { billTotals, cashSuggestions, lineTotal } from '../src/pages/pos/bill.ts';
import { payslip, yearlyTax } from '../src/pages/hr/pay.ts';
import { freeRooms, freeSlots, nights } from '../src/pages/bookings/slots.ts';
import { changeCost } from '../src/pages/workspace/proration.ts';
import { randomSecret, sign } from '../src/pages/workspace/secret.ts';
import { TEMPLATES, VALUES } from '../src/pages/workspace/emails.ts';
import { emailHtml, emailText, fill, missingValues, textOn, type EmailDesign } from '../src/plugins/email/email.ts';
import { DEFAULT_PERMISSIONS, moduleFor, normalizePermissions, pageAllowed } from '../src/services/access.ts';
import { LANGUAGES, translate } from '../src/i18n/index.ts';
import ta from '../src/i18n/ta.ts';
import hi from '../src/i18n/hi.ts';
import ar from '../src/i18n/ar.ts';
import { gradeOf, resultOf, SUBJECTS, teacherClash, timetable } from '../src/pages/school/data.ts';
import { allergyHit, amountOf } from '../src/pages/hospital/data.ts';
import { deliveryFee, productIdOf, productPath } from '../src/pages/shop/cart.ts';
import { PAGES } from '../src/configuration/pages.ts';

test('counter bill: discounts, GST inside the price and rounding', () => {
  const lines = [{ id: 'a', name: 'A', price: 118, qty: 2, gst: 18, off: 50 }, { id: 'b', name: 'B', price: 105.4, qty: 1, gst: 5 }];
  assert.equal(lineTotal(lines[0]!), 118);
  const t = billTotals(lines);
  assert.equal(t.subtotal, 341.4);
  assert.equal(t.lineDiscount, 118);
  assert.equal(t.total, 223);
  assert.equal(t.roundOff, -0.4);
  assert.deepEqual(t.tax.map((x) => x.rate), [5, 18]);
  assert.equal(t.tax[1]!.gst, 18);
  assert.equal(billTotals(lines, { kind: 'amount', value: 9999 }).total, 0);
  assert.equal(billTotals([]).total, 0);
  assert.deepEqual(cashSuggestions(223), [223, 230, 250, 300, 500]);
});

test('payslip: parts add up and unpaid days cost', () => {
  assert.equal(yearlyTax(1_275_000), 0);
  assert.ok(yearlyTax(2_000_000) > 0);
  const full = payslip(1_200_000, 30);
  assert.equal(full.gross, 100_000);
  assert.equal(full.net, full.gross - full.cut);
  const less = payslip(1_200_000, 30, 3);
  assert.equal(less.gross, 90_000);
  assert.equal(less.paidDays, 27);
  assert.equal(payslip(1_200_000, 30, 30).net, 0);
});

test('bookings: free times and rooms', () => {
  const d = new Date(2030, 0, 5);
  const busy = [{ resourceId: 'r', start: new Date(2030, 0, 5, 10), end: new Date(2030, 0, 5, 11) }];
  const free = freeSlots(busy, 'r', d, 60, [9, 13], new Date(2030, 0, 1)).map((x) => x.getHours() + x.getMinutes() / 60);
  assert.deepEqual(free, [9, 11, 11.5, 12]);
  assert.equal(freeSlots([], 'r', d, 60, [9, 13], new Date(2030, 0, 6)).length, 0);
  const stay = [{ resourceId: 'x', start: new Date(2030, 0, 5), end: new Date(2030, 0, 7) }];
  assert.equal(freeRooms([{ id: 'x' }], stay, new Date(2030, 0, 7), new Date(2030, 0, 8)).length, 1);
  assert.equal(freeRooms([{ id: 'x' }], stay, new Date(2030, 0, 6), new Date(2030, 0, 8)).length, 0);
  assert.equal(nights(new Date(2030, 0, 30, 14), new Date(2030, 1, 2, 11)), 3);
});

test('plan change: unused days are taken off', () => {
  assert.deepEqual(changeCost(1500, 4000, 15, 30), { credit: 750, due: 3250, carry: 0 });
  assert.deepEqual(changeCost(4000, 0, 30, 30), { credit: 4000, due: 0, carry: 4000 });
});

test('secrets are random and webhook signatures are standard HMAC', async () => {
  assert.match(randomSecret(40), /^[A-Za-z0-9]{40}$/);
  assert.notEqual(randomSecret(), randomSecret());
  // Test vector 2 of RFC 4231.
  assert.equal(await sign('Jefe', 'what do ya want for nothing?'), '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843');
});

test('emails: values, escaping, safe links and contrast', () => {
  const design: EmailDesign = { color: '#2563eb', brand: 'A & B', address: 'Street', footer: 'Bye' };
  for (const { id, template } of TEMPLATES) {
    assert.deepEqual(missingValues(template, VALUES), [], id);
    const html = emailHtml(template, design, VALUES);
    assert.ok(!html.includes('{{') && !/<script/i.test(html), id);
    assert.ok(!emailText(template, design, VALUES).includes('{{'), id);
  }
  const bad = emailHtml({ subject: 's', preview: '', blocks: [{ type: 'text', text: '{{x}}' }, { type: 'button', text: 'go', url: 'javascript:alert(1)' }] }, { ...design, color: 'red;x' }, { x: '<img src=x onerror=1>' });
  assert.ok(bad.includes('&lt;img') && !bad.includes('javascript:') && !bad.includes('red;x') && bad.includes('A &amp; B'));
  assert.equal(fill('{{ a }} {{b}}', { a: '1' }), '1 {{b}}');
  assert.equal(textOn('#ffff00'), '#000000');
  assert.equal(textOn('#1e3a8a'), '#ffffff');
});

test('access: new modules follow the role, and bad stored data is repaired', () => {
  assert.equal(moduleFor('/school/students'), 'customers');
  assert.equal(moduleFor('/hospital/beds'), 'customers');
  assert.ok(pageAllowed(DEFAULT_PERMISSIONS.admin, '/workspace/api-keys'));
  assert.ok(!pageAllowed(DEFAULT_PERMISSIONS.finance, '/users/list'));
  assert.ok(Array.isArray(normalizePermissions({ manager: { orders: 'x' } }).manager.orders));
});

test('languages: same texts everywhere, and placeholders survive', () => {
  assert.equal(LANGUAGES.length, 4);
  const packs = { ta, hi, ar } as Record<string, Record<string, string>>;
  const keys = Object.keys(ta).sort();
  for (const [id, pack] of Object.entries(packs)) {
    assert.deepEqual(Object.keys(pack).sort(), keys, id);
    for (const [k, v] of Object.entries(pack)) assert.deepEqual(v.match(/\{\w+\}/g)?.sort(), k.match(/\{\w+\}/g)?.sort(), `${id}: ${k}`);
  }
  assert.equal(translate({}, 'Hello {name}', { name: 'Gopi' }), 'Hello Gopi');
});

test('school: a missing or low mark fails, and no teacher is in two rooms', () => {
  const m = Object.fromEntries(SUBJECTS.map((s) => [`Final:s1:${s}`, 80]));
  assert.ok(resultOf(m, 'Final', 's1').passed);
  assert.equal(resultOf(m, 'Final', 's1').percent, 80);
  assert.ok(!resultOf({ ...m, 'Final:s1:Maths': 34 }, 'Final', 's1').passed);
  assert.ok(!resultOf({}, 'Final', 's1').complete);
  assert.equal(gradeOf(80.5)[1], 'B1');
  const t = timetable.get();
  for (const [key, lesson] of Object.entries(t)) {
    const [c, d, p] = key.split(':') as [string, string, string];
    if (lesson?.teacher) assert.equal(teacherClash(t, c, Number(d), Number(p), lesson.teacher), undefined, key);
  }
});

test('hospital: allergy families and amounts', () => {
  assert.ok(allergyHit('Penicillin', 'Amoxicillin 500 mg'));
  assert.ok(allergyHit('dust, ibuprofen', 'Ibuprofen 400 mg'));
  assert.ok(!allergyHit('None', 'Paracetamol 500 mg'));
  assert.equal(amountOf({ id: 'm', name: '', doses: [1, 0, 0, 1], days: 5, food: 'Any time' }), 10);
});

test('store: delivery fee and product links', () => {
  assert.equal(deliveryFee('standard', 499), 0);
  assert.ok(deliveryFee('standard', 498) > 0);
  assert.equal(productIdOf(productPath({ id: 'p12', name: 'Café & Co. mug' }).split('/').pop()), 'p12');
});

test('every new page is registered', () => {
  const paths = new Set(PAGES.map((p) => p.path));
  for (const p of ['/crm/leads', '/pos/billing', '/shop', '/book', '/hospital/beds', '/school/fees', '/tools/import', '/workspace/webhooks', '/system/offline']) assert.ok(paths.has(p), p);
});
