import { NextResponse } from 'next/server';
import { getSessionUser, type SessionUser } from './auth';

export async function requireUser(): Promise<{ user: SessionUser } | { error: NextResponse }> {
  const user = await getSessionUser();
  if (!user) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  return { user };
}

export async function requireBusinessUser(): Promise<{ user: SessionUser; businessId: number } | { error: NextResponse }> {
  const r = await requireUser();
  if ('error' in r) return r;
  if (!r.user.business_id) return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  return { user: r.user, businessId: r.user.business_id };
}

export async function requireAdmin(): Promise<{ user: SessionUser } | { error: NextResponse }> {
  const r = await requireUser();
  if ('error' in r) return r;
  if (r.user.role !== 'platform_admin') return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }) };
  return { user: r.user };
}

export function ok(data: unknown) {
  return NextResponse.json(data);
}

export function bad(msg: string) {
  return NextResponse.json({ error: msg }, { status: 400 });
}
