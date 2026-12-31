'use client';
import { useEffect, useRef, useState } from 'react';
import { useFetch, api, money, PageHeader, Spinner, EmptyState, Modal, Toast } from '@/components/ui';

type Location = { id: number; name: string };
type Product = { id: number; name: string; sku: string; barcode: string; price: number; cost: number; stock: number; location_id: number | null; location_name: string };

/* Camera barcode scanner using the native BarcodeDetector API (Chrome/Android).
   Falls back to manual entry where unsupported (e.g. iOS Safari). */
function BarcodeScanner({ onDetect, onClose }: { onDetect: (code: string) => void; onClose: () => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let timer: ReturnType<typeof setInterval> | null = null;
    async function start() {
      const w = window as any;
      if (!('BarcodeDetector' in w)) {
        setError('Camera barcode scanning is not supported in this browser. Please enter the barcode manually below. On Android, use Chrome for scanning.');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        if (videoRef.current) { videoRef.current.srcObject = stream; await videoRef.current.play(); }
        const detector = new w.BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e', 'code_128', 'code_39', 'qr_code'] });
        timer = setInterval(async () => {
          if (!videoRef.current) return;
          const codes = await detector.detect(videoRef.current).catch(() => []);
          if (codes.length) { onDetect(codes[0].rawValue); }
        }, 400);
      } catch {
        setError('Camera permission denied or unavailable. Enter the barcode manually.');
      }
    }
    start();
    return () => { if (timer) clearInterval(timer); stream?.getTracks().forEach((t) => t.stop()); };
  }, [onDetect]);

  return (
    <div>
      {!error && <video ref={videoRef} className="w-full rounded-xl bg-black aspect-video object-cover" muted playsInline />}
      {error && <div className="bg-amber-50 text-amber-800 text-sm rounded-xl px-4 py-3">{error}</div>}
      {!error && <p className="text-xs text-slate-400 mt-2 text-center">Point the camera at a barcode — it will be detected automatically</p>}
      <button className="btn-secondary w-full mt-3 text-sm" onClick={onClose}>Close scanner</button>
    </div>
  );
}

export default function ProductsPage() {
  const { data: products, loading, reload } = useFetch<Product[]>('/api/products');
  const { data: locations } = useFetch<Location[]>('/api/locations');
  const [open, setOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [q, setQ] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const empty = { name: '', sku: '', barcode: '', price: 0, cost: 0, stock: 0, location_id: '' as number | '' };
  const [form, setForm] = useState<any>(empty);

  function notify(m: string) { setToast(m); setTimeout(() => setToast(null), 2200); }
  function openNew(barcode?: string) { setEditing(null); setForm({ ...empty, barcode: barcode || '' }); setOpen(true); }
  function openEdit(p: Product) { setEditing(p); setForm({ name: p.name, sku: p.sku || '', barcode: p.barcode || '', price: p.price, cost: p.cost, stock: p.stock, location_id: p.location_id ?? '' }); setOpen(true); }

  function onDetect(code: string) {
    setScanOpen(false);
    const existing = products?.find((p) => p.barcode === code);
    if (existing) { openEdit(existing); notify(`Found ${existing.name} — edit stock/details`); }
    else { openNew(code); notify(`New barcode ${code} — add the product`); }
  }

  async function save() {
    if (!form.name.trim()) return notify('Product name is required');
    try {
      const body = { ...form, location_id: form.location_id || null };
      if (editing) { await api('PUT', `/api/products/${editing.id}`, body); notify('Product updated ✅'); }
      else { await api('POST', '/api/products', body); notify('Product added ✅'); }
      setOpen(false); reload();
    } catch (e) { notify((e as Error).message); }
  }

  async function remove(p: Product) {
    if (!confirm(`Delete ${p.name}?`)) return;
    await api('DELETE', `/api/products/${p.id}`);
    reload(); notify('Product deleted');
  }

  const filtered = (products || []).filter((p) => !q || [p.name, p.sku, p.barcode].some((v) => (v || '').toLowerCase().includes(q.toLowerCase())));
  if (loading) return <Spinner />;

  return (
    <div>
      <Toast message={toast} />
      <PageHeader
        title="Products"
        subtitle={`${products?.length || 0} products in catalogue`}
        action={
          <div className="flex gap-2">
            <button className="btn-secondary" onClick={() => setScanOpen(true)}>📷 Scan barcode</button>
            <button className="btn-primary" onClick={() => openNew()}>＋ Add Product</button>
          </div>
        }
      />
      <input className="input mb-4 max-w-sm" placeholder="Search name, SKU or barcode…" value={q} onChange={(e) => setQ(e.target.value)} />

      {filtered.length === 0 ? (
        <div className="card"><EmptyState title="No products found" hint="Add products or scan a barcode to get started" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <div key={p.id} className="card p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-semibold text-slate-900">{p.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">SKU {p.sku || '—'} · {p.barcode || 'no barcode'}</div>
                </div>
                <span className={`text-xs font-semibold rounded-full px-2 py-0.5 ${p.stock <= 50 ? 'bg-rose-100 text-rose-700' : p.stock <= 100 ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>{p.stock} in stock</span>
              </div>
              <div className="flex items-center justify-between mt-3">
                <div>
                  <span className="text-lg font-bold text-brand-700">{money(p.price)}</span>
                  <span className="text-xs text-slate-400 ml-2">cost {money(p.cost)}</span>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 rounded-lg px-2 py-1">📍 {p.location_name || 'No location'}</span>
              </div>
              <div className="flex gap-3 mt-3 text-sm">
                <button className="text-brand-600 hover:underline" onClick={() => openEdit(p)}>Edit</button>
                <button className="text-rose-500 hover:underline" onClick={() => remove(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={scanOpen} onClose={() => setScanOpen(false)} title="Scan barcode">
        <BarcodeScanner onDetect={onDetect} onClose={() => setScanOpen(false)} />
      </Modal>

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit product' : 'Add product'}>
        <div className="space-y-3">
          <div><label className="label">Name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">SKU</label><input className="input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
            <div><label className="label">Barcode</label><input className="input" value={form.barcode} onChange={(e) => setForm({ ...form, barcode: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Price (Rs)</label><input type="number" min="0" className="input" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
            <div><label className="label">Cost (Rs)</label><input type="number" min="0" className="input" value={form.cost} onChange={(e) => setForm({ ...form, cost: Number(e.target.value) })} /></div>
            <div><label className="label">Stock</label><input type="number" min="0" className="input" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
          </div>
          <div>
            <label className="label">Stock location</label>
            <select className="input" value={form.location_id} onChange={(e) => setForm({ ...form, location_id: e.target.value ? Number(e.target.value) : '' })}>
              <option value="">— None —</option>
              {locations?.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
            </select>
          </div>
          <button className="btn-primary w-full" onClick={save}>{editing ? 'Save changes' : 'Add product'}</button>
        </div>
      </Modal>
    </div>
  );
}
