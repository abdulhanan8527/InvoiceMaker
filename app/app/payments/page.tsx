'use client';
import Link from 'next/link';
import { useFetch, money, PageHeader, Spinner, EmptyState } from '@/components/ui';

type Payment = { id: number; amount: number; method: string; reference: string; paid_at: string; invoice_id: number | null; invoice_number: string; customer_name: string };

const METHOD_LABELS: Record<string, string> = {
  bank_transfer: '🏦 Bank Transfer', mcb_juice: '🥤 MCB Juice', myt_money: '📱 MyT Money',
  blink_by_otayo: '⚡ Blink by Otayo', cash: '💵 Cash', card: '💳 Card', cheque: '📝 Cheque',
};

export default function PaymentsPage() {
  const { data, loading } = useFetch<Payment[]>('/api/payments');
  if (loading) return <Spinner />;
  const total = (data || []).reduce((s, p) => s + p.amount, 0);

  return (
    <div>
      <PageHeader title="Payments" subtitle={`${data?.length || 0} payments recorded · ${money(total)} collected`} />
      {!data || data.length === 0 ? (
        <div className="card"><EmptyState title="No payments yet" hint="Record payments from any sent invoice" /></div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[620px]">
            <thead className="bg-slate-50"><tr><th className="table-th">Date</th><th className="table-th">Invoice</th><th className="table-th">Customer</th><th className="table-th">Method</th><th className="table-th">Reference</th><th className="table-th text-right">Amount</th></tr></thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50">
                  <td className="table-td text-slate-500">{p.paid_at}</td>
                  <td className="table-td">{p.invoice_id ? <Link className="text-brand-700 font-medium" href={`/app/invoices/${p.invoice_id}`}>{p.invoice_number}</Link> : '—'}</td>
                  <td className="table-td">{p.customer_name || '—'}</td>
                  <td className="table-td">{METHOD_LABELS[p.method] || p.method}</td>
                  <td className="table-td text-slate-400">{p.reference || '—'}</td>
                  <td className="table-td text-right font-semibold text-emerald-600">{money(p.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
