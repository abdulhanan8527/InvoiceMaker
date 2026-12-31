import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireBusinessUser, ok, bad } from '@/lib/api';

export async function GET(req: NextRequest) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const sp = req.nextUrl.searchParams;
  const status = sp.get('status');
  const q = sp.get('q');
  let sql = `SELECT i.*, c.name as customer_name FROM invoices i LEFT JOIN customers c ON c.id = i.customer_id WHERE i.business_id = ?`;
  const args: any[] = [r.businessId];
  if (status && status !== 'all') {
    if (status === 'overdue') {
      sql += ` AND i.status IN ('sent','partial') AND i.due_date < date('now')`;
    } else {
      sql += ` AND i.status = ?`;
      args.push(status);
    }
  }
  if (q) {
    sql += ` AND (i.number LIKE ? OR c.name LIKE ?)`;
    args.push(`%${q}%`, `%${q}%`);
  }
  sql += ` ORDER BY i.issue_date DESC, i.id DESC`;
  return ok(getDb().prepare(sql).all(...args));
}

export async function POST(req: NextRequest) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const b = await req.json();
  if (!b.customer_id || !Array.isArray(b.items) || b.items.length === 0) return bad('Customer and at least one line item are required');
  const db = getDb();
  const taxRate = Number(b.tax_rate) || 0;
  const discount = Number(b.discount) || 0;
  const subtotal = Math.round(b.items.reduce((s: number, it: any) => s + Number(it.qty) * Number(it.price), 0) * 100) / 100;
  const total = Math.round(Math.max(0, subtotal - discount) * (1 + taxRate / 100) * 100) / 100;
  const last = db.prepare('SELECT number FROM invoices WHERE business_id = ? ORDER BY id DESC LIMIT 1').get(r.businessId) as any;
  const nextSeq = last ? parseInt(String(last.number).replace(/\D/g, ''), 10) + 1 : 1;
  const number = b.number || `INV-${String(nextSeq).padStart(4, '0')}`;

  const tx = db.transaction(() => {
    const info = db
      .prepare(
        `INSERT INTO invoices (business_id, number, customer_id, issue_date, due_date, status, tax_rate, discount, notes, subtotal, total, paid_total)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,0)`
      )
      .run(
        r.businessId, number, b.customer_id,
        b.issue_date || new Date().toISOString().slice(0, 10),
        b.due_date || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10),
        b.status === 'sent' ? 'sent' : 'draft',
        taxRate, discount, b.notes || null, subtotal, total
      );
    const invId = Number(info.lastInsertRowid);
    const insItem = db.prepare('INSERT INTO invoice_items (invoice_id, product_id, description, qty, price, total) VALUES (?,?,?,?,?,?)');
    for (const it of b.items) {
      const qty = Number(it.qty) || 0;
      const price = Number(it.price) || 0;
      insItem.run(invId, it.product_id || null, it.description || 'Item', qty, price, Math.round(qty * price * 100) / 100);
    }
    return invId;
  });
  const id = tx();
  return ok({ id });
}
