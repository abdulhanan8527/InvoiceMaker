'use client';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui';

export default function SettingsPage() {
  const router = useRouter();
  return (
    <div>
      <PageHeader title="Settings" subtitle="Subscription, install and account" />
      <div className="grid lg:grid-cols-2 gap-4 max-w-4xl">
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 mb-2">Subscription</h2>
          <div className="bg-brand-50 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="font-bold text-brand-800">Starter — $10/month</div>
              <div className="text-xs text-brand-600 mt-0.5">Unlimited clients and invoices · All features</div>
            </div>
            <span className="text-xs font-semibold bg-violet-100 text-violet-700 rounded-full px-3 py-1">Free trial</span>
          </div>
          <p className="text-xs text-slate-400 mt-3">Billing activation happens after the pilot phase, per the Amazing-B proposal.</p>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 mb-2">Install the app 📱</h2>
          <ul className="text-sm text-slate-600 space-y-2">
            <li><span className="font-medium">Android (Chrome):</span> menu ⋮ → Add to Home screen</li>
            <li><span className="font-medium">iPhone (Safari):</span> Share → Add to Home Screen</li>
            <li><span className="font-medium">Desktop:</span> install icon in the address bar</li>
          </ul>
          <p className="text-xs text-slate-400 mt-3">Amazing-B installs as a full-screen app on any device — same account, everywhere.</p>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 mb-2">Payment methods enabled</h2>
          <div className="flex flex-wrap gap-2 text-xs">
            {['🏦 Bank Transfer', '🥤 MCB Juice', '📱 MyT Money', '⚡ Blink by Otayo', '💵 Cash', '💳 Card', '📝 Cheque'].map((m) => (
              <span key={m} className="bg-slate-100 text-slate-700 rounded-full px-3 py-1.5 font-medium">{m}</span>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">The three Mauritius methods (Juice, MyT Money, Blink) will gain live API integration once provider credentials are confirmed.</p>
        </div>

        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 mb-2">Account</h2>
          <p className="text-sm text-slate-500">Signed in as a business user. Platform staff can access the admin console.</p>
          <div className="flex gap-2 mt-4">
            <button className="btn-secondary text-sm" onClick={() => router.push('/app/tutorials')}>🎬 View tutorials</button>
            <button className="btn-secondary text-sm" onClick={() => router.push('/')}>🌐 Marketing site</button>
          </div>
        </div>
      </div>
    </div>
  );
}
