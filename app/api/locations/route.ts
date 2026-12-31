import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireBusinessUser, ok, bad } from '@/lib/api';

export async function GET() {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const rows = getDb()
    .prepare(
      `SELECT l.*, (SELECT COUNT(*) FROM products p WHERE p.location_id = l.id) as product_count,
       (SELECT COALESCE(SUM(p.stock),0) FROM products p WHERE p.location_id = l.id) as stock_units
       FROM locations l WHERE l.business_id = ? ORDER BY l.name`
    )
    .all(r.businessId);
  return ok(rows);
}

export async function POST(req: NextRequest) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const b = await req.json();
  if (!b.name) return bad('Location name is required');
  const info = getDb().prepare('INSERT INTO locations (business_id, name, description) VALUES (?,?,?)').run(r.businessId, b.name, b.description || null);
  return ok({ id: Number(info.lastInsertRowid) });
}
