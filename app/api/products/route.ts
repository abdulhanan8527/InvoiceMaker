import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireBusinessUser, ok, bad } from '@/lib/api';

export async function GET(req: NextRequest) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const sp = req.nextUrl.searchParams;
  const q = sp.get('q');
  const barcode = sp.get('barcode');
  const db = getDb();
  if (barcode) {
    const row = db.prepare('SELECT p.*, l.name as location_name FROM products p LEFT JOIN locations l ON l.id=p.location_id WHERE p.business_id=? AND p.barcode=?').get(r.businessId, barcode);
    return ok(row ? [row] : []);
  }
  const rows = q
    ? db.prepare('SELECT p.*, l.name as location_name FROM products p LEFT JOIN locations l ON l.id=p.location_id WHERE p.business_id=? AND (p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?) ORDER BY p.name').all(r.businessId, `%${q}%`, `%${q}%`, `%${q}%`)
    : db.prepare('SELECT p.*, l.name as location_name FROM products p LEFT JOIN locations l ON l.id=p.location_id WHERE p.business_id=? ORDER BY p.name').all(r.businessId);
  return ok(rows);
}

export async function POST(req: NextRequest) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const b = await req.json();
  if (!b.name) return bad('Product name is required');
  const info = getDb()
    .prepare('INSERT INTO products (business_id, name, sku, barcode, price, cost, stock, location_id) VALUES (?,?,?,?,?,?,?,?)')
    .run(r.businessId, b.name, b.sku || null, b.barcode || null, Number(b.price) || 0, Number(b.cost) || 0, Number(b.stock) || 0, b.location_id || null);
  return ok({ id: Number(info.lastInsertRowid) });
}
