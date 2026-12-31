import { getDb } from './db';
import { hashPassword } from './password';

const db = getDb();

// Idempotent: wipe and reseed
for (const t of ['payments', 'invoice_items', 'invoices', 'products', 'locations', 'customers', 'sessions', 'users', 'businesses']) {
  db.exec(`DELETE FROM ${t}`);
}

const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
const daysAhead = (n: number) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);

// --- Businesses ---
const insBusiness = db.prepare(
  `INSERT INTO businesses (name, owner_name, email, phone, address, currency, plan, subscription_status, created_at) VALUES (?,?,?,?,?,?,?,?,?)`
);
const b1 = Number(insBusiness.run('Amazing-B Trading Ltd', 'Demo Owner', 'demo@amazingb.mu', '+230 5712 3456', 'Royal Road, Port Louis, Mauritius', 'MUR', 'starter', 'trialing', daysAgo(120)).lastInsertRowid);
const b2 = Number(insBusiness.run('Oceanic Hardware Ltée', 'Marie Dupont', 'marie@oceanic.mu', '+230 5233 8899', '12 Queen Street, Curepipe, Mauritius', 'MUR', 'starter', 'active', daysAgo(60)).lastInsertRowid);
const b3 = Number(insBusiness.run('Tropic Fruits Co', 'Rajesh Gunga', 'raj@tropicfruits.mu', '+230 5788 1122', 'Coastal Rd, Flic en Flac, Mauritius', 'MUR', 'starter', 'past_due', daysAgo(200)).lastInsertRowid);

// --- Users ---
const insUser = db.prepare(`INSERT INTO users (business_id, email, password_hash, name, role) VALUES (?,?,?,?,?)`);
insUser.run(b1, 'demo@amazingb.mu', hashPassword('demo1234'), 'Demo Owner', 'owner');
insUser.run(b1, 'staff@amazingb.mu', hashPassword('staff1234'), 'Asha Ramgoolam', 'staff');
insUser.run(null, 'admin@amazingb.mu', hashPassword('admin1234'), 'Platform Admin', 'platform_admin');
insUser.run(b2, 'marie@oceanic.mu', hashPassword('demo1234'), 'Marie Dupont', 'owner');
insUser.run(b3, 'raj@tropicfruits.mu', hashPassword('demo1234'), 'Rajesh Gunga', 'owner');

// --- Customers (business 1) ---
const insCustomer = db.prepare(`INSERT INTO customers (business_id, name, email, phone, address) VALUES (?,?,?,?,?)`);
const customers = [
  ['Lagoon Resort Hotel', 'accounts@lagoonresort.mu', '+230 5700 1234', 'Coastal Rd, Grand Baie'],
  ['Moka Fresh Mart', 'buy@mokafresh.mu', '+230 5211 9876', 'Avenue Koenig, Moka'],
  ['Sunset Café', 'hello@sunsetcafe.mu', '+230 5765 4321', 'Sunset Blvd, Flic en Flac'],
  ['Raj Hardware & Sons', 'sales@rajhardware.mu', '+230 5844 2211', 'Market St, Rose Hill'],
  ['Blue Bay Diving Centre', 'info@bluebaydive.mu', '+230 5933 7788', 'Blue Bay Marine Park'],
  ['Port Louis Office Supplies', 'orders@plos.mu', '+230 5200 3344', 'Intendance St, Port Louis'],
  ['Chamarel Spa Retreat', 'book@chamarelspa.mu', '+230 5722 6655', 'Plaine Champagne Rd, Chamarel'],
  ['Cyclone Sports Shop', 'team@cyclonesports.mu', '+230 5811 4433', 'Savanne, Souillac'],
].map((c) => Number(insCustomer.run(b1, ...c).lastInsertRowid));

// --- Locations ---
const insLocation = db.prepare(`INSERT INTO locations (business_id, name, description) VALUES (?,?,?)`);
const locMain = Number(insLocation.run(b1, 'Main Warehouse', 'Primary stock, Port Louis').lastInsertRowid);
const locB1 = Number(insLocation.run(b1, 'B1', 'Overflow storage bay B1').lastInsertRowid);
const locShop = Number(insLocation.run(b1, 'Front Shop', 'Retail shelves, Royal Road').lastInsertRowid);

// --- Products ---
const insProduct = db.prepare(
  `INSERT INTO products (business_id, name, sku, barcode, price, cost, stock, location_id) VALUES (?,?,?,?,?,?,?,?)`
);
const products = [
  ['Basmati Rice 5kg', 'AB-RIC-005', '6001234500011', 285, 210, 140, locMain],
  ['Sunflower Oil 1L', 'AB-OIL-001', '6001234500028', 98, 72, 260, locMain],
  ['Canned Tuna 400g', 'AB-TUN-400', '6001234500035', 65, 44, 320, locB1],
  ['Detergent Powder 2kg', 'AB-DET-002', '6001234500042', 175, 128, 85, locB1],
  ['Mineral Water 1.5L (x6)', 'AB-WAT-006', '6001234500059', 145, 102, 200, locMain],
  ['Notebook A4 Ruled', 'AB-STA-010', '6001234500066', 45, 28, 500, locShop],
  ['Ballpoint Pen Blue (x10)', 'AB-STA-011', '6001234500073', 60, 38, 430, locShop],
  ['Printer Paper A4 (500)', 'AB-STA-012', '6001234500080', 190, 145, 120, locShop],
  ['Cleaning Gloves Pair', 'AB-CLN-001', '6001234500097', 85, 52, 175, locB1],
  ['Pine Floor Cleaner 1L', 'AB-CLN-002', '6001234500103', 135, 96, 90, locB1],
  ['Instant Coffee 200g', 'AB-BEV-001', '6001234500110', 240, 185, 64, locMain],
  ['Sugar 1kg Local', 'AB-FOO-001', '6001234500127', 42, 30, 380, locMain],
].map((p) => Number(insProduct.run(b1, ...p).lastInsertRowid));

// --- Invoices + items + payments ---
const insInvoice = db.prepare(
  `INSERT INTO invoices (business_id, number, customer_id, issue_date, due_date, status, tax_rate, discount, notes, subtotal, total, paid_total) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`
);
const insItem = db.prepare(`INSERT INTO invoice_items (invoice_id, product_id, description, qty, price, total) VALUES (?,?,?,?,?,?)`);
const insPayment = db.prepare(`INSERT INTO payments (business_id, invoice_id, amount, method, reference, paid_at, notes) VALUES (?,?,?,?,?,?,?)`);

let seq = 1;
const invDefs: Array<[number, number, number, string, number, Array<[number, number]>, Array<[number, string, string, number]>?]> = [
  // [customerIdx, daysAgoIssue, dueInDaysFromIssue, status, tax%, items[[prodIdx, qty]], payments?]
  [0, 110, 30, 'paid', 15, [[0, 40], [4, 30]], [[11000 * 0 + 1, 'bank_transfer', 'MCB-TRF-88213', 0]]],
  [1, 95, 14, 'paid', 15, [[1, 60], [11, 100]], [[1, 'mcb_juice', 'JUICE-4471', 0]]],
  [2, 80, 30, 'paid', 15, [[5, 50], [6, 40], [7, 10]], [[1, 'cash', 'CASH-101', 0]]],
  [3, 70, 21, 'paid', 0, [[8, 60], [9, 30]], [[1, 'bank_transfer', 'MCB-TRF-90112', 0]]],
  [4, 60, 30, 'paid', 15, [[2, 80], [4, 20]], [[1, 'myt_money', 'MYT-778123', 0]]],
  [5, 50, 14, 'paid', 15, [[5, 100], [7, 40]], [[1, 'blink_by_otayo', 'BLK-3321', 0]]],
  [6, 42, 30, 'paid', 15, [[10, 20], [11, 50]], [[1, 'card', 'VISA-****4412', 0]]],
  [7, 35, 21, 'partial', 15, [[0, 30], [3, 20], [9, 15]], [[7000, 'bank_transfer', 'MCB-TRF-91033', 10]]],
  [0, 28, 30, 'partial', 15, [[4, 60], [2, 40]], [[4000, 'mcb_juice', 'JUICE-4590', 5]]],
  [1, 21, 14, 'sent', 15, [[1, 40], [11, 60]]],
  [2, 14, 21, 'sent', 15, [[6, 60], [7, 20]]],
  [3, 10, 30, 'sent', 0, [[8, 40], [9, 25]]],
  [4, 5, 14, 'sent', 15, [[10, 15], [1, 24]]],
  [5, 2, 30, 'draft', 15, [[5, 80], [7, 30]]],
  [6, 1, 21, 'draft', 15, [[2, 50], [4, 25]]],
];

for (const [custIdx, issued, dueIn, status, tax, items, pays] of invDefs) {
  const issueDate = daysAgo(issued);
  const dueDate = new Date(new Date(issueDate).getTime() + dueIn * 86400000).toISOString().slice(0, 10);
  const number = `INV-${String(seq++).padStart(4, '0')}`;
  let subtotal = 0;
  const lines: Array<[number, number, string, number, number, number]> = [];
  for (const [pIdx, qty] of items) {
    const p = db.prepare('SELECT * FROM products WHERE id = ?').get(products[pIdx]) as any;
    const total = Math.round(qty * p.price * 100) / 100;
    subtotal += total;
    lines.push([products[pIdx], p.name, qty, p.price, total, 0]);
  }
  subtotal = Math.round(subtotal * 100) / 100;
  const total = Math.round((subtotal * (1 + tax / 100)) * 100) / 100;

  let storedStatus = status;
  let paidTotal = 0;
  if (status === 'paid') paidTotal = total;
  else if (status === 'partial') paidTotal = pays ? pays.reduce((s, p) => s + (p[0] === 1 ? 0 : p[0]), 0) : 0;

  const invId = Number(insInvoice.run(b1, number, customers[custIdx], issueDate, dueDate, storedStatus, tax, 0, '', subtotal, total, paidTotal).lastInsertRowid);
  for (const [pid, desc, qty, price, t] of lines) insItem.run(invId, pid, desc, qty, price, t);

  if (status === 'paid' && pays) {
    const [, method, ref, offset] = pays[0];
    insPayment.run(b1, invId, total, method, ref, daysAgo(issued - offset), 'Full payment received');
  } else if (status === 'partial' && pays) {
    const [amt, method, ref, offset] = pays[0];
    insPayment.run(b1, invId, amt, method, ref, daysAgo(offset), 'Partial payment received');
  }
}

// A couple of invoices for business 2 (admin platform demo data)
const c2 = Number(insCustomer.run(b2, 'Grand Hotel du Nord', 'accounts@ghdn.mu', '+230 5799 2200', 'Mahebourg').lastInsertRowid);
const inv2 = Number(insInvoice.run(b2, 'OCN-0001', c2, daysAgo(8), daysAhead(6), 'sent', 15, 0, '', 12500, 14375, 0).lastInsertRowid);
insItem.run(inv2, null, 'Hardware supply - monthly', 1, 12500, 12500);

console.log('Seed complete.');
console.log('  Business demo login : demo@amazingb.mu / demo1234');
console.log('  Staff login         : staff@amazingb.mu / staff1234');
console.log('  Platform admin      : admin@amazingb.mu / admin1234');
