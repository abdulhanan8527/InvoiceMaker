import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireBusinessUser, ok, bad } from '@/lib/api';

export async function GET() {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const rows = getDb()
    .prepare(
      `SELECT p.*, i.number as invoice_number, c.name as customer_name
       FROM payments p LEFT JOIN invoices i ON i.id = p.invoice_id LEFT JOIN customers c ON c.id = i.customer_id
       WHERE p.business_id = ? ORDER BY p.paid_at DESC, p.id DESC LIMIT 200`
    )
    .all(r.businessId);
  return ok(rows);
}

export async function POST(req: NextRequest) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const b = await req.json();
  const amount = Number(b.amount);
  if (!amount || amount <= 0) return bad('A positive amount is required');
  if (!b.invoice_id) return bad('invoice_id is required');
  const db = getDb();
  const inv = db.prepare('SELECT * FROM invoices WHERE id=? AND business_id=?').get(Number(b.invoice_id), r.businessId) as any;
  if (!inv) return bad('Invoice not found');
  if (inv.status === 'draft') return bad('Mark the invoice as sent before recording payments');

  const tx = db.transaction(() => {
    db.prepare('INSERT INTO payments (business_id, invoice_id, amount, method, reference, paid_at, notes) VALUES (?,?,?,?,?,?,?)')
      .run(r.businessId, inv.id, amount, b.method || 'bank_transfer', b.reference || null, b.paid_at || new Date().toISOString().slice(0, 10), b.notes || null);
    const paidTotal = Math.round((Number(inv.paid_total) + amount) * 100) / 100;
    const status = paidTotal >= Number(inv.total) ? 'paid' : 'partial';
    db.prepare('UPDATE invoices SET paid_total=?, status=? WHERE id=?').run(paidTotal, status, inv.id);
    return { paidTotal, status };
  });
  const result = tx();
  return ok({ ok: true, ...result });
}
