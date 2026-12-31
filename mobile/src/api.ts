import AsyncStorage from '@react-native-async-storage/async-storage';

// For a physical phone on Expo Go, set EXPO_PUBLIC_API_URL to your computer's
// LAN IP, e.g. EXPO_PUBLIC_API_URL=http://192.168.1.10:3456 npx expo start
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3456';

const SESSION_KEY = 'ab_session';

export type Session = { token: string; role: string; name: string; email: string };

export async function loadSession(): Promise<Session | null> {
  const raw = await AsyncStorage.getItem(SESSION_KEY);
  return raw ? (JSON.parse(raw) as Session) : null;
}

export async function saveSession(s: Session) {
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(s));
}

export async function clearSession() {
  await AsyncStorage.removeItem(SESSION_KEY);
}

let session: Session | null = null;
export function setMemorySession(s: Session | null) {
  session = s;
}

export class UnauthorizedError extends Error {}

export async function api<T = any>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(session ? { Authorization: `Bearer ${session.token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (res.status === 401) throw new UnauthorizedError('Session expired');
  const json = await res.json().catch(() => ({} as any));
  if (!res.ok) throw new Error((json as any).error || `Request failed (${res.status})`);
  return json as T;
}

export async function login(email: string, password: string): Promise<Session> {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json as any).error || 'Login failed');
  const s: Session = { token: json.token, role: json.role, name: json.name, email };
  session = s;
  await saveSession(s);
  return s;
}

export function money(n: number | null | undefined): string {
  return `Rs ${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}
