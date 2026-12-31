import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireBusinessUser, ok, bad } from '@/lib/api';

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const { id } = await params;
  const row = getDb().prepare('SELECT * FROM customers WHERE id = ? AND business_id = ?').get(Number(id), r.businessId);
  if (!row) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return ok(row);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const { id } = await params;
  const b = await req.json();
  getDb()
    .prepare('UPDATE customers SET name=?, email=?, phone=?, address=? WHERE id=? AND business_id=?')
    .run(b.name, b.email || null, b.phone || null, b.address || null, Number(id), r.businessId);
  return ok({ ok: true });
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const r = await requireBusinessUser();
  if ('error' in r) return r.error;
  const { id } = await params;
  getDb().prepare('DELETE FROM customers WHERE id=? AND business_id=?').run(Number(id), r.businessId);
  return ok({ ok: true });
}
