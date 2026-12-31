'use client';
import { useFetch, money, PageHeader, Spinner, StatusBadge } from '@/components/ui';

type Dash = {
  totals: { revenue: number; outstanding: number; overdue: number; invoice_count: number };
  counts: Array<{ status: string; n: number }>;
  monthly: Array<{ month: string; billed: number; collected: number }>;
};
type Invoice = { id: number; number: string; customer_name: string; due_date: string; total: number; paid_total: number; status: string };

export default function ReportsPage() {
  const { data: dash, loading } = useFetch<Dash>('/api/dashboard');
  const { data: overdue } = useFetch<Invoice[]>('/api/invoices?status=overdue');
  if (loading || !dash) return <Spinner />;

  const totalBilled = dash.monthly.reduce((s, m) => s + m.billed, 0);
  const totalCollected = dash.monthly.reduce((s, m) => s + m.collected, 0);
  const collectionRate = totalBilled > 0 ? Math.round((totalCollected / totalBilled) * 100) : 0;

  return (
    <div>
      <PageHeader title="Reports" subtitle="Last 6 months performance" />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card p-5"><div className="text-xs font-semibold uppercase text-emerald-600">Collected (all time)</div><div className="text-2xl font-extrabold mt-1">{money(dash.totals.revenue)}</div></div>
        <div className="card p-5"><div className="text-xs font-semibold uppercase text-brand-600">Billed (6 mo)</div><div className="text-2xl font-extrabold mt-1">{money(totalBilled)}</div></div>
        <div className="card p-5"><div className="text-xs font-semibold uppercase text-amber-600">Outstanding</div><div className="text-2xl font-extrabold mt-1">{money(dash.totals.outstanding)}</div></div>
        <div className="card p-5"><div className="text-xs font-semibold uppercase text-violet-600">Collection rate</div><div className="text-2xl font-extrabold mt-1">{collectionRate}%</div></div>
      </div>

      <div className="card p-5 mb-4 overflow-x-auto">
        <h2 className="font-semibold text-slate-800 mb-3">Monthly breakdown</h2>
        <table className="w-full min-w-[420px]">
          <thead className="bg-slate-50"><tr><th className="table-th">Month</th><th className="table-th text-right">Billed</th><th className="table-th text-right">Collected</th><th className="table-th text-right">Rate</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {dash.monthly.map((m) => (
              <tr key={m.month}>
                <td className="table-td font-medium">{m.month}</td>
                <td className="table-td text-right">{money(m.billed)}</td>
                <td className="table-td text-right text-emerald-600">{money(m.collected)}</td>
                <td className="table-td text-right text-slate-500">{m.billed > 0 ? Math.round((m.collected / m.billed) * 100) : 0}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-5">
        <h2 className="font-semibold text-slate-800 mb-3">Overdue invoices — follow up</h2>
        {!overdue || overdue.length === 0 ? <p className="text-sm text-slate-400 py-4 text-center">Nothing overdue 🎉</p> : (
          <table className="w-full min-w-[520px]">
            <thead className="bg-slate-50"><tr><th className="table-th">Invoice</th><th className="table-th">Customer</th><th className="table-th">Due</th><th className="table-th text-right">Balance</th><th className="table-th">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {overdue.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50">
                  <td className="table-td"><a href={`/app/invoices/${i.id}`} className="text-brand-700 font-medium">{i.number}</a></td>
                  <td className="table-td">{i.customer_name}</td>
                  <td className="table-td text-rose-600">{i.due_date}</td>
                  <td className="table-td text-right font-semibold">{money(i.total - i.paid_total)}</td>
                  <td className="table-td"><StatusBadge status="overdue" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
