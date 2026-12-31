'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useFetch, api, money, PageHeader, Spinner } from '@/components/ui';

type Product = { id: number; name: string; price: number; barcode: string; stock: number };
type Customer = { id: number; name: string };
type Line = { product_id: number | null; description: string; qty: number; price: number };

export default function NewInvoicePage() {
  const router = useRouter();
  const { data: products } = useFetch<Product[]>('/api/products');
  const { data: customers, loading } = useFetch<Customer[]>('/api/customers');
  const [customerId, setCustomerId] = useState<number | ''>('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [dueDate, setDueDate] = useState(new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
  const [taxRate, setTaxRate] = useState(15);
  const [discount, setDiscount] = useState(0);
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<Line[]>([{ product_id: null, description: '', qty: 1, price: 0 }]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (customers && customers.length && !customerId) setCustomerId(customers[0].id); }, [customers]); // eslint-disable-line

  const subtotal = lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
  const total = Math.max(0, subtotal - (Number(discount) || 0)) * (1 + (Number(taxRate) || 0) / 100);

  function addProduct(productId: number) {
    const p = products?.find((x) => x.id === productId);
    if (!p) return;
    const existing = lines.find((l) => l.product_id === p.id);
    if (existing) setLines(lines.map((l) => (l === existing ? { ...l, qty: l.qty + 1 } : l)));
    else setLines([...lines.filter((l) => l.description !== '' || l.price !== 0), { product_id: p.id, description: p.name, qty: 1, price: p.price }]);
  }

  async function save(status: 'draft' | 'sent') {
    setBusy(true);
    setError(null);
    try {
      const validLines = lines.filter((l) => l.description.trim());
      if (!customerId) throw new Error('Select a customer');
      if (!validLines.length) throw new Error('Add at least one line item');
      const res = await api('POST', '/api/invoices', { customer_id: customerId, issue_date: issueDate, due_date: dueDate, tax_rate: taxRate, discount, notes, status, items: validLines });
      router.push(`/app/invoices/${res.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  if (loading || !customers || !products) return <Spinner />;

  return (
    <div>
      <PageHeader title="New Invoice" subtitle="Add items, set terms and save" />
      {error && <div className="bg-rose-50 text-rose-700 text-sm rounded-xl px-4 py-3 mb-4">{error}</div>}

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <div className="card p-5">
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label">Customer</label>
                <select className="input" value={customerId} onChange={(e) => setCustomerId(Number(e.target.value))}>
                  {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Issue date</label>
                <input type="date" className="input" value={issueDate} onChange={(e) => setIssueDate(e.target.value)} />
              </div>
              <div>
                <label className="label">Due date</label>
                <input type="date" className="input" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-slate-800 mb-3">Add from catalogue</h2>
            <div className="flex flex-wrap gap-2">
              {products.map((p) => (
                <button key={p.id} onClick={() => addProduct(p.id)} className="text-xs bg-brand-50 hover:bg-brand-100 text-brand-700 font-medium rounded-full px-3 py-1.5 border border-brand-100">
                  ＋ {p.name} · {money(p.price)}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5">
            <h2 className="font-semibold text-slate-800 mb-3">Line items</h2>
            <div className="space-y-3">
              {lines.map((l, i) => (
                <div key={i} className="grid grid-cols-[1fr_70px_100px_36px] gap-2 items-center">
                  <input className="input" placeholder="Description" value={l.description} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)))} />
                  <input className="input" type="number" min="0" step="1" placeholder="Qty" value={l.qty} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) } : x)))} />
                  <input className="input" type="number" min="0" step="0.01" placeholder="Price" value={l.price} onChange={(e) => setLines(lines.map((x, j) => (j === i ? { ...x, price: Number(e.target.value) } : x)))} />
                  <button className="text-rose-400 hover:text-rose-600 text-lg" onClick={() => setLines(lines.filter((_, j) => j !== i))} aria-label="Remove line">×</button>
                </div>
              ))}
            </div>
            <button className="btn-secondary mt-3 text-sm" onClick={() => setLines([...lines, { product_id: null, description: '', qty: 1, price: 0 }])}>＋ Add line</button>
          </div>

          <div className="card p-5">
            <label className="label">Notes on invoice</label>
            <textarea className="input" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Thank you for your business!" />
          </div>
        </div>

        <div className="space-y-4">
          <div className="card p-5 lg:sticky lg:top-6">
            <h2 className="font-semibold text-slate-800 mb-3">Summary</h2>
            <div className="space-y-3">
              <div>
                <label className="label">Tax rate (%)</label>
                <input type="number" className="input" min="0" max="100" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} />
              </div>
              <div>
                <label className="label">Discount (Rs)</label>
                <input type="number" className="input" min="0" value={discount} onChange={(e) => setDiscount(Number(e.target.value))} />
              </div>
            </div>
            <div className="border-t border-slate-100 mt-4 pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between text-slate-500"><span>Subtotal</span><span>{money(subtotal)}</span></div>
              <div className="flex justify-between text-slate-500"><span>Tax ({taxRate}%)</span><span>{money((Math.max(0, subtotal - discount)) * taxRate / 100)}</span></div>
              {discount > 0 && <div className="flex justify-between text-slate-500"><span>Discount</span><span>−{money(discount)}</span></div>}
              <div className="flex justify-between text-lg font-bold text-slate-900 pt-1"><span>Total</span><span>{money(total)}</span></div>
            </div>
            <div className="mt-5 space-y-2">
              <button className="btn-primary w-full" disabled={busy} onClick={() => save('sent')}>{busy ? 'Saving…' : 'Save & Mark Sent'}</button>
              <button className="btn-secondary w-full" disabled={busy} onClick={() => save('draft')}>Save as Draft</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
