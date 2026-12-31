/**
 * Lightweight test suite — runs without a server.
 * Usage: npm test
 */
import assert from 'assert';
import { getDb, displayStatus, fmtMoney } from '../lib/db';
import { hashPassword, verifyPassword } from '../lib/password';

let passed = 0;
function test(name: string, fn: () => void) {
  try { fn(); passed++; console.log(`  ✓ ${name}`); }
  catch (e) { console.error(`  ✗ ${name}\n    ${(e as Error).message}`); process.exitCode = 1; }
}

console.log('Amazing-B test suite\n');

test('password hashing round-trips', () => {
  const h = hashPassword('secret123');
  assert.ok(verifyPassword('secret123', h));
  assert.ok(!verifyPassword('wrong', h));
});

test('displayStatus marks past-due sent invoices as overdue', () => {
  assert.equal(displayStatus({ status: 'sent', due_date: '2020-01-01' }), 'overdue');
  assert.equal(displayStatus({ status: 'partial', due_date: '2020-01-01' }), 'overdue');
  assert.equal(displayStatus({ status: 'sent', due_date: '2999-01-01' }), 'sent');
  assert.equal(displayStatus({ status: 'paid', due_date: '2020-01-01' }), 'paid');
  assert.equal(displayStatus({ status: 'draft', due_date: '2020-01-01' }), 'draft');
});

test('money formatting uses MUR style', () => {
  assert.equal(fmtMoney(1234.5), 'Rs 1,234.50');
  assert.equal(fmtMoney(0), 'Rs 0.00');
});

test('seeded database has demo data', () => {
  const db = getDb();
  const businesses = (db.prepare('SELECT COUNT(*) n FROM businesses').get() as any).n;
  const invoices = (db.prepare('SELECT COUNT(*) n FROM invoices').get() as any).n;
  const products = (db.prepare('SELECT COUNT(*) n FROM products').get() as any).n;
  const users = (db.prepare('SELECT COUNT(*) n FROM users').get() as any).n;
  assert.ok(businesses >= 3, `expected >=3 businesses, got ${businesses}`);
  assert.ok(invoices >= 15, `expected >=15 invoices, got ${invoices}`);
  assert.ok(products >= 10, `expected >=10 products, got ${products}`);
  assert.ok(users >= 3, `expected >=3 users, got ${users}`);
});

test('invoice totals are consistent with items', () => {
  const db = getDb();
  const rows = db.prepare(`
    SELECT i.id, i.subtotal, i.tax_rate, i.discount, i.total,
      (SELECT COALESCE(SUM(total),0) FROM invoice_items WHERE invoice_id = i.id) as items_sum
    FROM invoices i WHERE i.status != 'cancelled'`).all() as any[];
  for (const r of rows) {
    assert.ok(Math.abs(r.subtotal - r.items_sum) < 0.01, `invoice ${r.id}: subtotal ${r.subtotal} != items ${r.items_sum}`);
    const expected = Math.round(Math.max(0, r.subtotal - r.discount) * (1 + r.tax_rate / 100) * 100) / 100;
    assert.ok(Math.abs(r.total - expected) < 0.01, `invoice ${r.id}: total ${r.total} != expected ${expected}`);
  }
});

test('paid invoices have matching paid_total', () => {
  const db = getDb();
  const bad = db.prepare(`SELECT COUNT(*) n FROM invoices WHERE status='paid' AND ABS(paid_total - total) > 0.01`).get() as any;
  assert.equal(bad.n, 0, `${bad.n} paid invoices have inconsistent paid_total`);
});

console.log(`\n${passed} test groups passed.`);
