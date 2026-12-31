import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireBusinessUser, ok, bad } from '@/lib/api';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const { id } = await params;
  const db = getDb();
  const inv = db
    .prepare('SELECT i.*, c.name as customer_name, c.email as customer_email, c.phone as customer_phone, c.address as customer_address FROM invoices i LEFT JOIN customers c ON c.id=i.customer_id WHERE i.id=? AND i.business_id=?')
    .get(Number(id), r.businessId) as any;
  if (!inv) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  inv.items = db.prepare('SELECT * FROM invoice_items WHERE invoice_id=?').all(inv.id);
  inv.payments = db.prepare('SELECT * FROM payments WHERE invoice_id=? ORDER BY paid_at').all(inv.id);
  inv.business = db.prepare('SELECT * FROM businesses WHERE id=?').get(r.businessId);
  return ok(inv);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const { id } = await params;
  const b = await req.json();
  const db = getDb();
  const inv = db.prepare('SELECT * FROM invoices WHERE id=? AND business_id=?').get(Number(id), r.businessId) as any;
  if (!inv) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  // Status transition (mark sent / cancel / reopen)
  if (b.action === 'mark_sent') {
    db.prepare(`UPDATE invoices SET status='sent' WHERE id=?`).run(inv.id);
    return ok({ ok: true });
  }
  if (b.action === 'cancel') {
    db.prepare(`UPDATE invoices SET status='cancelled' WHERE id=?`).run(inv.id);
    return ok({ ok: true });
  }

  // Full edit (only drafts)
  if (inv.status !== 'draft') return bad('Only draft invoices can be edited');
  if (!Array.isArray(b.items) || b.items.length === 0) return bad('At least one line item is required');
  const taxRate = Number(b.tax_rate) || 0;
  const discount = Number(b.discount) || 0;
  const subtotal = Math.round(b.items.reduce((s: number, it: any) => s + Number(it.qty) * Number(it.price), 0) * 100) / 100;
  const total = Math.round(Math.max(0, subtotal - discount) * (1 + taxRate / 100) * 100) / 100;
  const tx = db.transaction(() => {
    db.prepare(`UPDATE invoices SET customer_id=?, issue_date=?, due_date=?, tax_rate=?, discount=?, notes=?, subtotal=?, total=? WHERE id=?`)
      .run(b.customer_id, b.issue_date, b.due_date, taxRate, discount, b.notes || null, subtotal, total, inv.id);
    db.prepare('DELETE FROM invoice_items WHERE invoice_id=?').run(inv.id);
    const insItem = db.prepare('INSERT INTO invoice_items (invoice_id, product_id, description, qty, price, total) VALUES (?,?,?,?,?,?)');
    for (const it of b.items) {
      const qty = Number(it.qty) || 0;
      const price = Number(it.price) || 0;
      insItem.run(inv.id, it.product_id || null, it.description || 'Item', qty, price, Math.round(qty * price * 100) / 100);
    }
  });
  tx();
  return ok({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const { id } = await params;
  const db = getDb();
  db.prepare('DELETE FROM payments WHERE invoice_id=?').run(Number(id));
  db.prepare('DELETE FROM invoice_items WHERE invoice_id=?').run(Number(id));
  db.prepare('DELETE FROM invoices WHERE id=? AND business_id=?').run(Number(id), r.businessId);
  return ok({ ok: true });
}
