'use client';
import Link from 'next/link';
import { useFetch, money, StatusBadge, Spinner } from '@/components/ui';

type Dash = {
  totals: { revenue: number; outstanding: number; overdue: number; invoice_count: number; drafts: number; overdue_count: number };
  monthly: Array<{ month: string; billed: number; collected: number }>;
  recent: Array<{ id: number; number: string; customer_name: string; total: number; status: string; due_date: string }>;
  lowStock: Array<{ id: number; name: string; stock: number; location_name: string }>;
  customerCount: number;
  productCount: number;
};

function StatCard({ label, value, accent, sub }: { label: string; value: string; accent: string; sub?: string }) {
  return (
    <div className="card p-5">
      <div className={`text-xs font-semibold uppercase tracking-wide ${accent}`}>{label}</div>
      <div className="text-2xl font-extrabold text-slate-900 mt-1">{value}</div>
      {sub && <div className="text-xs text-slate-400 mt-1">{sub}</div>}
    </div>
  );
}

function BarChart({ monthly }: { monthly: Dash['monthly'] }) {
  const max = Math.max(1, ...monthly.map((m) => Math.max(m.billed, m.collected)));
  return (
    <div className="flex items-end gap-3 h-40 px-1">
      {monthly.map((m) => (
        <div key={m.month} className="flex-1 flex flex-col items-center gap-1">
          <div className="w-full flex items-end justify-center gap-1 h-32">
            <div className="w-1/3 bg-brand-500 rounded-t-md" style={{ height: `${(m.billed / max) * 100}%` }} title={`Billed ${money(m.billed)}`} />
            <div className="w-1/3 bg-emerald-400 rounded-t-md" style={{ height: `${(m.collected / max) * 100}%` }} title={`Collected ${money(m.collected)}`} />
          </div>
          <div className="text-[10px] text-slate-400">{m.month.slice(5)}/{m.month.slice(2, 4)}</div>
        </div>
      ))}
    </div>
  );
}

export default function Dashboard() {
  const { data, loading } = useFetch<Dash>('/api/dashboard');
  if (loading || !data) return <Spinner />;
  const t = data.totals;
  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">Your business at a glance</p>
        </div>
        <Link href="/app/invoices/new" className="btn-primary">＋ New Invoice</Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard label="Collected" value={money(t.revenue)} accent="text-emerald-600" sub={`${t.invoice_count} invoices total`} />
        <StatCard label="Outstanding" value={money(t.outstanding)} accent="text-amber-600" sub="Awaiting payment" />
        <StatCard label="Overdue" value={money(t.overdue)} accent="text-rose-600" sub={`${t.overdue_count} invoices`} />
        <StatCard label="Customers" value={String(data.customerCount)} accent="text-brand-600" sub={`${data.productCount} products`} />
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        <div className="card p-5 lg:col-span-3">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Billing vs collections</h2>
            <div className="flex gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-brand-500" />Billed</span>
              <span className="flex items-center gap-1"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-400" />Collected</span>
            </div>
          </div>
          {data.monthly.length ? <BarChart monthly={data.monthly} /> : <p className="text-sm text-slate-400 py-8 text-center">No invoices in the last 6 months</p>}
        </div>

        <div className="card p-5 lg:col-span-2">
          <h2 className="font-semibold text-slate-800 mb-3">Low stock</h2>
          {data.lowStock.length === 0 && <p className="text-sm text-slate-400">All stock levels healthy 🎉</p>}
          <ul className="space-y-2.5">
            {data.lowStock.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <span className="text-slate-700">{p.name} <span className="text-xs text-slate-400">· {p.location_name || '—'}</span></span>
                <span className={`font-semibold ${p.stock <= 50 ? 'text-rose-600' : 'text-amber-600'}`}>{p.stock} left</span>
              </li>
            ))}
          </ul>
          <Link href="/app/products" className="text-xs text-brand-600 font-medium mt-3 inline-block">Manage products →</Link>
        </div>
      </div>

      <div className="card mt-4 overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Recent invoices</h2>
          <Link href="/app/invoices" className="text-xs text-brand-600 font-medium">View all →</Link>
        </div>
        <table className="w-full min-w-[560px]">
          <thead className="bg-slate-50"><tr><th className="table-th">Invoice</th><th className="table-th">Customer</th><th className="table-th">Due</th><th className="table-th">Total</th><th className="table-th">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {data.recent.map((inv) => (
              <tr key={inv.id} className="hover:bg-slate-50">
                <td className="table-td"><Link href={`/app/invoices/${inv.id}`} className="font-medium text-brand-700">{inv.number}</Link></td>
                <td className="table-td">{inv.customer_name}</td>
                <td className="table-td text-slate-500">{inv.due_date}</td>
                <td className="table-td font-semibold">{money(inv.total)}</td>
                <td className="table-td"><StatusBadge status={inv.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
