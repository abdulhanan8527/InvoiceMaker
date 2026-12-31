'use client';
import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState(params.get('demo') ? 'demo@amazingb.mu' : '');
  const [password, setPassword] = useState(params.get('demo') ? 'demo1234' : '');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Login failed');
      router.push(params.get('next') || json.redirect || '/app');
      router.refresh();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  function fill(kind: 'business' | 'staff' | 'admin') {
    const creds = {
      business: ['demo@amazingb.mu', 'demo1234'],
      staff: ['staff@amazingb.mu', 'staff1234'],
      admin: ['admin@amazingb.mu', 'admin1234'],
    }[kind];
    setEmail(creds[0]);
    setPassword(creds[1]);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-brand-50 via-white to-brand-100 px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <img src="/icon.svg" alt="Amazing-B" className="h-14 w-14 rounded-2xl mx-auto mb-3 shadow-md" />
          <h1 className="text-2xl font-extrabold text-slate-900">Welcome to Amazing-B</h1>
          <p className="text-sm text-slate-500 mt-1">Sign in to manage your business</p>
        </div>
        <form onSubmit={submit} className="card p-6 space-y-4">
          {error && <div className="bg-rose-50 text-rose-700 text-sm rounded-xl px-3 py-2.5">{error}</div>}
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@business.mu" autoComplete="username" />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
          </div>
          <button type="submit" disabled={busy} className="btn-primary w-full !py-3">{busy ? 'Signing in…' : 'Sign in'}</button>
          <div className="pt-2 border-t border-slate-100">
            <p className="text-xs text-slate-400 mb-2 text-center">Demo accounts — tap to fill:</p>
            <div className="grid grid-cols-3 gap-2">
              <button type="button" onClick={() => fill('business')} className="btn-secondary !px-2 !py-1.5 text-xs">Business</button>
              <button type="button" onClick={() => fill('staff')} className="btn-secondary !px-2 !py-1.5 text-xs">Staff</button>
              <button type="button" onClick={() => fill('admin')} className="btn-secondary !px-2 !py-1.5 text-xs">Admin</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
