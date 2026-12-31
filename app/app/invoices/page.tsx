'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useFetch, money, StatusBadge, Spinner, EmptyState } from '@/components/ui';

type Inv = { id: number; number: string; customer_name: string; issue_date: string; due_date: string; status: string; total: number; paid_total: number };

const TABS = ['all', 'draft', 'sent', 'partial', 'paid', 'overdue'];

function displayStatus(inv: Inv): string {
  if ((inv.status === 'sent' || inv.status === 'partial') && inv.due_date < new Date().toISOString().slice(0, 10)) return 'overdue';
  return inv.status;
}

export default function InvoicesPage() {
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const { data, loading } = useFetch<Inv[]>(`/api/invoices?status=${tab}&q=${encodeURIComponent(q)}`, [tab, q]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Invoices</h1>
          <p className="text-sm text-slate-500">Create, track and collect payments</p>
        </div>
        <Link href="/app/invoices/new" className="btn-primary">＋ New Invoice</Link>
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {TABS.map((t) => (
          <button key={t} onClick={() => setTab(t)} className={`px-3.5 py-1.5 rounded-full text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-brand-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:border-brand-300'}`}>
            {t}
          </button>
        ))}
        <input className="input !w-48 ml-auto" placeholder="Search invoice or customer…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {loading ? <Spinner /> : !data || data.length === 0 ? (
        <div className="card"><EmptyState title="No invoices here" hint="Create your first invoice to get started" /></div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead className="bg-slate-50">
              <tr><th className="table-th">Invoice</th><th className="table-th">Customer</th><th className="table-th">Issued</th><th className="table-th">Due</th><th className="table-th">Total</th><th className="table-th">Paid</th><th className="table-th">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((inv) => (
                <tr key={inv.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => (window.location.href = `/app/invoices/${inv.id}`)}>
                  <td className="table-td font-medium text-brand-700">{inv.number}</td>
                  <td className="table-td">{inv.customer_name || '—'}</td>
                  <td className="table-td text-slate-500">{inv.issue_date}</td>
                  <td className="table-td text-slate-500">{inv.due_date}</td>
                  <td className="table-td font-semibold">{money(inv.total)}</td>
                  <td className="table-td text-emerald-600">{money(inv.paid_total)}</td>
                  <td className="table-td"><StatusBadge status={displayStatus(inv)} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
