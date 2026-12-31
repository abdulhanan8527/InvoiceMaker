import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireBusinessUser, ok } from '@/lib/api';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const { id } = await params;
  const b = await req.json();
  getDb()
    .prepare('UPDATE products SET name=?, sku=?, barcode=?, price=?, cost=?, stock=?, location_id=? WHERE id=? AND business_id=?')
    .run(b.name, b.sku || null, b.barcode || null, Number(b.price) || 0, Number(b.cost) || 0, Number(b.stock) || 0, b.location_id || null, Number(id), r.businessId);
  return ok({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const { id } = await params;
  getDb().prepare('DELETE FROM products WHERE id=? AND business_id=?').run(Number(id), r.businessId);
  return ok({ ok: true });
}
