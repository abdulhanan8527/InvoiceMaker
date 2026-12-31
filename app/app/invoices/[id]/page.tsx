'use client';
import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import { useFetch, api, money, StatusBadge, Spinner, Modal, Toast } from '@/components/ui';

type Invoice = {
  id: number; number: string; status: string; issue_date: string; due_date: string;
  tax_rate: number; discount: number; notes: string; subtotal: number; total: number; paid_total: number;
  customer_name: string; customer_email: string; customer_phone: string; customer_address: string;
  business: { name: string; address: string; phone: string; email: string; currency: string };
  items: Array<{ id: number; description: string; qty: number; price: number; total: number }>;
  payments: Array<{ id: number; amount: number; method: string; reference: string; paid_at: string; notes: string }>;
};

const METHODS = [
  ['bank_transfer', 'Bank Transfer'], ['mcb_juice', 'MCB Juice'], ['myt_money', 'MyT Money'],
  ['blink_by_otayo', 'Blink by Otayo'], ['cash', 'Cash'], ['card', 'Card'], ['cheque', 'Cheque'],
];

export default function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { data: inv, loading, reload } = useFetch<Invoice>(`/api/invoices/${id}`, [id]);
  const [payOpen, setPayOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bank_transfer');
  const [reference, setReference] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading || !inv) return <Spinner />;
  const display = (inv.status === 'sent' || inv.status === 'partial') && inv.due_date < new Date().toISOString().slice(0, 10) ? 'overdue' : inv.status;
  const balance = Math.round((inv.total - inv.paid_total) * 100) / 100;

  function notify(msg: string) { setToast(msg); setTimeout(() => setToast(null), 2500); }

  async function act(action: string) {
    await api('PUT', `/api/invoices/${id}`, { action });
    reload();
    notify(action === 'mark_sent' ? 'Invoice marked as sent ✉️' : 'Invoice cancelled');
  }

  async function recordPayment() {
    setBusy(true);
    try {
      await api('POST', '/api/payments', { invoice_id: inv!.id, amount: Number(amount), method, reference });
      setPayOpen(false);
      setAmount(''); setReference('');
      reload();
      notify('Payment recorded 💰');
    } catch (e) {
      notify((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    const text = `Invoice ${inv!.number} from ${inv!.business.name} — Total ${money(inv!.total)}, due ${inv!.due_date}.`;
    if (navigator.share) {
      try { await navigator.share({ title: `Invoice ${inv!.number}`, text }); } catch { /* cancelled */ }
    } else {
      await navigator.clipboard.writeText(text);
      notify('Invoice summary copied to clipboard 📋');
    }
  }

  return (
    <div>
      <Toast message={toast} />
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5 no-print">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="btn-secondary !px-3">←</button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{inv.number}</h1>
            <div className="flex items-center gap-2 mt-0.5"><StatusBadge status={display} /><span className="text-sm text-slate-500">{inv.customer_name}</span></div>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {inv.status === 'draft' && <button className="btn-secondary" onClick={() => act('mark_sent')}>✉️ Mark Sent</button>}
          {['sent', 'partial'].includes(inv.status) && balance > 0 && (
            <button className="btn-primary" onClick={() => { setAmount(String(balance)); setPayOpen(true); }}>💰 Record Payment</button>
          )}
          <button className="btn-secondary" onClick={share}>📤 Share</button>
          <button className="btn-secondary" onClick={() => window.print()}>🖨 Print / PDF</button>
          {inv.status !== 'cancelled' && inv.status !== 'paid' && (
            <button className="btn-secondary !text-rose-600" onClick={() => act('cancel')}>Cancel invoice</button>
          )}
        </div>
      </div>

      {/* Printable invoice */}
      <div className="card print-area p-6 sm:p-10 max-w-3xl mx-auto">
        <div className="flex flex-wrap justify-between gap-6 border-b border-slate-200 pb-6">
          <div>
            <div className="text-xl font-extrabold text-brand-700">{inv.business.name}</div>
            <div className="text-sm text-slate-500 mt-1">{inv.business.address}</div>
            <div className="text-sm text-slate-500">{inv.business.phone} · {inv.business.email}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-extrabold text-slate-900 uppercase tracking-wide">Invoice</div>
            <div className="text-sm text-slate-500 mt-1">{inv.number}</div>
            <div className="text-sm text-slate-500">Issued: {inv.issue_date}</div>
            <div className="text-sm text-slate-500">Due: {inv.due_date}</div>
          </div>
        </div>

        <div className="py-6">
          <div className="text-xs font-semibold uppercase tracking-wide text-slate-400 mb-1">Billed to</div>
          <div className="font-semibold text-slate-800">{inv.customer_name}</div>
          <div className="text-sm text-slate-500">{inv.customer_address}</div>
          <div className="text-sm text-slate-500">{inv.customer_phone} · {inv.customer_email}</div>
        </div>

        <table className="w-full">
          <thead><tr className="border-b-2 border-slate-200"><th className="table-th !px-0">Description</th><th className="table-th text-center">Qty</th><th className="table-th text-right">Price</th><th className="table-th text-right !pr-0">Total</th></tr></thead>
          <tbody className="divide-y divide-slate-100">
            {inv.items.map((it) => (
              <tr key={it.id}>
                <td className="table-td !px-0">{it.description}</td>
                <td className="table-td text-center">{it.qty}</td>
                <td className="table-td text-right">{money(it.price)}</td>
                <td className="table-td text-right !pr-0 font-medium">{money(it.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mt-5">
          <div className="w-64 space-y-1.5 text-sm">
            <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>{money(inv.subtotal)}</span></div>
            {inv.discount > 0 && <div className="flex justify-between text-slate-500"><span>Discount</span><span>−{money(inv.discount)}</span></div>}
            <div className="flex justify-between text-slate-500"><span>VAT ({inv.tax_rate}%)</span><span>{money((inv.subtotal - inv.discount) * inv.tax_rate / 100)}</span></div>
            <div className="flex justify-between text-lg font-bold text-slate-900 border-t border-slate-200 pt-2"><span>Total</span><span>{money(inv.total)}</span></div>
            <div className="flex justify-between text-emerald-600"><span>Paid</span><span>{money(inv.paid_total)}</span></div>
            <div className="flex justify-between font-semibold text-rose-600"><span>Balance due</span><span>{money(balance)}</span></div>
          </div>
        </div>

        {inv.notes && <div className="mt-8 text-sm text-slate-500 border-t border-slate-100 pt-4">{inv.notes}</div>}
        <div className="mt-8 text-center text-xs text-slate-400">Thank you for your business! · {inv.business.name}</div>
      </div>

      {inv.payments.length > 0 && (
        <div className="card mt-4 max-w-3xl mx-auto p-5 no-print">
          <h2 className="font-semibold text-slate-800 mb-3">Payment history</h2>
          <ul className="divide-y divide-slate-100">
            {inv.payments.map((p) => (
              <li key={p.id} className="py-2.5 flex flex-wrap justify-between gap-2 text-sm">
                <span className="font-medium text-slate-700">{money(p.amount)} <span className="text-slate-400 font-normal">· {METHODS.find((m) => m[0] === p.method)?.[1] || p.method} {p.reference && `· ${p.reference}`}</span></span>
                <span className="text-slate-400">{p.paid_at}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Modal open={payOpen} onClose={() => setPayOpen(false)} title={`Record payment — ${inv.number}`}>
        <div className="space-y-4">
          <div>
            <label className="label">Amount (balance {money(balance)})</label>
            <input type="number" min="0.01" step="0.01" className="input" value={amount} onChange={(e) => setAmount(e.target.value)} />
          </div>
          <div>
            <label className="label">Method</label>
            <select className="input" value={method} onChange={(e) => setMethod(e.target.value)}>
              {METHODS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Reference (optional)</label>
            <input className="input" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="e.g. JUICE-4590" />
          </div>
          <button className="btn-primary w-full" disabled={busy || !Number(amount)} onClick={recordPayment}>{busy ? 'Saving…' : 'Record payment'}</button>
        </div>
      </Modal>
    </div>
  );
}
