import { randomBytes } from 'crypto';
import { cookies, headers } from 'next/headers';
import { getDb } from './db';

export const SESSION_COOKIE = 'ab_session';
export { hashPassword, verifyPassword } from './password';

export interface SessionUser {
  id: number;
  name: string;
  email: string;
  role: string; // platform_admin | owner | staff
  business_id: number | null;
  business_name?: string;
}

export async function createSession(userId: number): Promise<string> {
  const token = randomBytes(32).toString('hex');
  const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000).toISOString();
  getDb().prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?,?,?)').run(token, userId, expires);
  return token;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const store = await cookies();
  // Cookie session (web) or Bearer token (native mobile apps)
  let token = store.get(SESSION_COOKIE)?.value;
  if (!token) {
    const hdrs = await headers();
    const auth = hdrs.get('authorization');
    if (auth?.startsWith('Bearer ')) token = auth.slice(7);
  }
  if (!token) return null;
  const row = getDb()
    .prepare(
      `SELECT u.id, u.name, u.email, u.role, u.business_id, b.name as business_name
       FROM sessions s JOIN users u ON u.id = s.user_id
       LEFT JOIN businesses b ON b.id = u.business_id
       WHERE s.token = ? AND s.expires_at > datetime('now')`
    )
    .get(token) as SessionUser | undefined;
  return row ?? null;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) getDb().prepare('DELETE FROM sessions WHERE token = ?').run(token);
}

export function setSessionCookie(token: string) {
  // Called from route handlers via the response; helper kept for reference.
  return { name: SESSION_COOKIE, value: token, httpOnly: true, sameSite: 'lax' as const, path: '/', maxAge: 7 * 24 * 3600 };
}
