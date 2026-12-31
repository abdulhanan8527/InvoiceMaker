'use client';
import { useState } from 'react';
import { useFetch, api, money, StatusBadge, Spinner, Modal, Toast } from '@/components/ui';

type Business = {
  id: number; name: string; owner_name: string; email: string; phone: string; plan: string;
  subscription_status: string; created_at: string; users: number; customers: number; invoices: number; billed: number;
};
type Stats = { businesses: number; users: number; invoices: number; billed: number; collected: number; active_subs: number; trials: number; past_due: number };

export default function AdminPage() {
  const { data, loading, reload } = useFetch<{ businesses: Business[]; stats: Stats }>('/api/admin');
  const [createOpen, setCreateOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [form, setForm] = useState({ name: '', owner_name: '', owner_email: '', owner_password: 'demo1234', phone: '', subscription_status: 'trialing' });

  function notify(m: string) { setToast(m); setTimeout(() => setToast(null), 2500); }

  async function setSubscription(b: Business, status: string) {
    await api('POST', '/api/admin', { action: 'update_subscription', id: b.id, subscription_status: status, plan: b.plan });
    reload(); notify(`${b.name} → ${status.replace('_', ' ')}`);
  }

  async function createBusiness() {
    if (!form.name.trim()) return notify('Business name is required');
    try {
      await api('POST', '/api/admin', { action: 'create_business', ...form });
      setCreateOpen(false); reload(); notify('Business onboarded ✅');
    } catch (e) { notify((e as Error).message); }
  }

  if (loading || !data) return <Spinner />;
  const s = data.stats;
  const mrr = s.active_subs * 10;

  return (
    <div>
      <Toast message={toast} />
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Platform Overview</h1>
          <p className="text-sm text-slate-500">Businesses, subscriptions and platform activity</p>
        </div>
        <button className="btn-primary" onClick={() => setCreateOpen(true)}>＋ Onboard Business</button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card p-5"><div className="text-xs font-semibold uppercase text-brand-600">Businesses</div><div className="text-2xl font-extrabold mt-1">{s.businesses}</div><div className="text-xs text-slate-400 mt-1">{s.users} users</div></div>
        <div className="card p-5"><div className="text-xs font-semibold uppercase text-emerald-600">MRR</div><div className="text-2xl font-extrabold mt-1">${mrr}</div><div className="text-xs text-slate-400 mt-1">{s.active_subs} active · {s.trials} trials</div></div>
        <div className="card p-5"><div className="text-xs font-semibold uppercase text-violet-600">Invoices processed</div><div className="text-2xl font-extrabold mt-1">{s.invoices}</div><div className="text-xs text-slate-400 mt-1">{money(s.billed)} billed</div></div>
        <div className="card p-5"><div className="text-xs font-semibold uppercase text-rose-600">Past due subs</div><div className="text-2xl font-extrabold mt-1">{s.past_due}</div><div className="text-xs text-slate-400 mt-1">Need follow-up</div></div>
      </div>

      <div className="card overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-100"><h2 className="font-semibold text-slate-800">Businesses</h2></div>
        <table className="w-full min-w-[820px]">
          <thead className="bg-slate-50">
            <tr><th className="table-th">Business</th><th className="table-th">Owner</th><th className="table-th">Usage</th><th className="table-th">Billed</th><th className="table-th">Subscription</th><th className="table-th">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.businesses.map((b) => (
              <tr key={b.id} className="hover:bg-slate-50">
                <td className="table-td">
                  <div className="font-medium text-slate-900">{b.name}</div>
                  <div className="text-xs text-slate-400">{b.email} · since {b.created_at.slice(0, 10)}</div>
                </td>
                <td className="table-td">{b.owner_name || '—'}<div className="text-xs text-slate-400">{b.users} users</div></td>
                <td className="table-td text-slate-500">{b.customers} customers · {b.invoices} invoices</td>
                <td className="table-td font-semibold">{money(b.billed)}</td>
                <td className="table-td"><StatusBadge status={b.subscription_status} /><div className="text-xs text-slate-400 mt-0.5 capitalize">{b.plan} · $10/mo</div></td>
                <td className="table-td">
                  <div className="flex gap-1.5">
                    {b.subscription_status !== 'active' && <button className="text-xs bg-emerald-50 text-emerald-700 rounded-lg px-2.5 py-1.5 font-medium hover:bg-emerald-100" onClick={() => setSubscription(b, 'active')}>Activate</button>}
                    {b.subscription_status !== 'past_due' && <button className="text-xs bg-rose-50 text-rose-700 rounded-lg px-2.5 py-1.5 font-medium hover:bg-rose-100" onClick={() => setSubscription(b, 'past_due')}>Suspend</button>}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Onboard new business">
        <div className="space-y-3">
          <div><label className="label">Business name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Owner name</label><input className="input" value={form.owner_name} onChange={(e) => setForm({ ...form, owner_name: e.target.value })} /></div>
            <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          </div>
          <div><label className="label">Owner email (login)</label><input className="input" type="email" value={form.owner_email} onChange={(e) => setForm({ ...form, owner_email: e.target.value })} /></div>
          <div>
            <label className="label">Subscription status</label>
            <select className="input" value={form.subscription_status} onChange={(e) => setForm({ ...form, subscription_status: e.target.value })}>
              <option value="trialing">Trialing</option><option value="active">Active</option><option value="past_due">Past due</option>
            </select>
          </div>
          <button className="btn-primary w-full" onClick={createBusiness}>Create business & owner login</button>
        </div>
      </Modal>
    </div>
  );
}
