import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { verifyPassword, createSession, setSessionCookie } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password) return NextResponse.json({ error: 'Email and password required' }, { status: 400 });
  const user = getDb().prepare('SELECT * FROM users WHERE email = ?').get(String(email).toLowerCase()) as any;
  if (!user || !verifyPassword(String(password), user.password_hash)) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }
  const token = await createSession(user.id);
  const res = NextResponse.json({ ok: true, token, role: user.role, name: user.name, redirect: user.role === 'platform_admin' ? '/admin' : '/app' });
  res.cookies.set(setSessionCookie(token));
  return res;
}
