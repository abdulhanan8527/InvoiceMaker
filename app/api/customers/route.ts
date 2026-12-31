import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireBusinessUser, ok, bad } from '@/lib/api';

export async function GET(req: NextRequest) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const q = req.nextUrl.searchParams.get('q');
  const rows = q
    ? getDb().prepare('SELECT * FROM customers WHERE business_id = ? AND name LIKE ? ORDER BY name').all(r.businessId, `%${q}%`)
    : getDb().prepare('SELECT * FROM customers WHERE business_id = ? ORDER BY name').all(r.businessId);
  return ok(rows);
}

export async function POST(req: NextRequest) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const b = await req.json();
  if (!b.name) return bad('Customer name is required');
  const info = getDb()
    .prepare('INSERT INTO customers (business_id, name, email, phone, address) VALUES (?,?,?,?,?)')
    .run(r.businessId, b.name, b.email || null, b.phone || null, b.address || null);
  return ok({ id: Number(info.lastInsertRowid) });
}
