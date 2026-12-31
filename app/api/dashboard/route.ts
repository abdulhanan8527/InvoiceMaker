import { getDb } from '@/lib/db';
import { requireBusinessUser, ok } from '@/lib/api';

export async function GET() {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const db = getDb();
  const bid = r.businessId;

  const totals = db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN status='paid' THEN total END),0) as revenue,
        COALESCE(SUM(CASE WHEN status IN ('sent','partial') THEN total - paid_total END),0) as outstanding,
        COALESCE(SUM(CASE WHEN status IN ('sent','partial') AND due_date < date('now') THEN total - paid_total END),0) as overdue,
        COUNT(*) as invoice_count,
        COALESCE(SUM(CASE WHEN status='draft' THEN 1 END),0) as drafts
       FROM invoices WHERE business_id = ?`
    )
    .get(bid) as any;

  const counts = db.prepare(`SELECT status, COUNT(*) as n FROM invoices WHERE business_id=? GROUP BY status`).all(bid);
  const overdueCount = db.prepare(`SELECT COUNT(*) as n FROM invoices WHERE business_id=? AND status IN ('sent','partial') AND due_date < date('now')`).get(bid) as any;

  const monthly = db
    .prepare(
      `SELECT strftime('%Y-%m', issue_date) as month, SUM(total) as billed, SUM(paid_total) as collected
       FROM invoices WHERE business_id=? AND issue_date >= date('now','-6 months') GROUP BY month ORDER BY month`
    )
    .all(bid);

  const recent = db
    .prepare(
      `SELECT i.id, i.number, i.issue_date, i.due_date, i.status, i.total, i.paid_total, c.name as customer_name
       FROM invoices i LEFT JOIN customers c ON c.id=i.customer_id WHERE i.business_id=? ORDER BY i.id DESC LIMIT 6`
    )
    .all(bid);

  const lowStock = db.prepare(`SELECT p.id, p.name, p.stock, l.name as location_name FROM products p LEFT JOIN locations l ON l.id=p.location_id WHERE p.business_id=? AND p.stock <= 70 ORDER BY p.stock ASC LIMIT 6`).all(bid);

  const customerCount = (db.prepare('SELECT COUNT(*) as n FROM customers WHERE business_id=?').get(bid) as any).n;
  const productCount = (db.prepare('SELECT COUNT(*) as n FROM products WHERE business_id=?').get(bid) as any).n;

  return ok({ totals: { ...totals, overdue_count: overdueCount.n }, counts, monthly, recent, lowStock, customerCount, productCount });
}
