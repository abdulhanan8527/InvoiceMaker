import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAdmin, ok } from '@/lib/api';
import { hashPassword } from '@/lib/auth';

export async function GET() {
  const r = await requireAdmin();
  if ('error' in r) return r.error;
  const db = getDb();
  const businesses = db
    .prepare(
      `SELECT b.*,
        (SELECT COUNT(*) FROM users u WHERE u.business_id=b.id) as users,
        (SELECT COUNT(*) FROM customers c WHERE c.business_id=b.id) as customers,
        (SELECT COUNT(*) FROM invoices i WHERE i.business_id=b.id) as invoices,
        (SELECT COALESCE(SUM(i.total),0) FROM invoices i WHERE i.business_id=b.id) as billed
       FROM businesses b ORDER BY b.id`
    )
    .all();
  const stats = db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM businesses) as businesses,
        (SELECT COUNT(*) FROM users WHERE business_id IS NOT NULL) as users,
        (SELECT COUNT(*) FROM invoices) as invoices,
        (SELECT COALESCE(SUM(total),0) FROM invoices) as billed,
        (SELECT COALESCE(SUM(paid_total),0) FROM invoices) as collected,
        (SELECT COUNT(*) FROM businesses WHERE subscription_status='active') as active_subs,
        (SELECT COUNT(*) FROM businesses WHERE subscription_status='trialing') as trials,
        (SELECT COUNT(*) FROM businesses WHERE subscription_status='past_due') as past_due`
    )
    .get() as any;
  return ok({ businesses, stats });
}

export async function POST(req: NextRequest) {
  const r = await requireAdmin();
  if ('error' in r) return r.error;
  const b = await req.json();
  const db = getDb();
  if (b.action === 'update_subscription') {
    db.prepare('UPDATE businesses SET subscription_status=?, plan=? WHERE id=?').run(b.subscription_status, b.plan || 'starter', Number(b.id));
    return ok({ ok: true });
  }
  if (b.action === 'create_business') {
    const tx = db.transaction(() => {
      const info = db
        .prepare('INSERT INTO businesses (name, owner_name, email, phone, address, currency, plan, subscription_status) VALUES (?,?,?,?,?,?,?,?)')
        .run(b.name, b.owner_name || null, b.email || null, b.phone || null, b.address || null, 'MUR', b.plan || 'starter', b.subscription_status || 'trialing');
      const bid = Number(info.lastInsertRowid);
      if (b.owner_email && b.owner_password) {
        db.prepare('INSERT INTO users (business_id, email, password_hash, name, role) VALUES (?,?,?,?,?)')
          .run(bid, String(b.owner_email).toLowerCase(), hashPassword(b.owner_password), b.owner_name || b.name, 'owner');
      }
      return bid;
    });
    return ok({ id: tx() });
  }
  return ok({ ok: false });
}
