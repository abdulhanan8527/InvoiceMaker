'use client';
import { useState } from 'react';
import { useFetch, api, PageHeader, Spinner, EmptyState, Modal, Toast } from '@/components/ui';

type Location = { id: number; name: string; description: string; product_count: number; stock_units: number };

export default function LocationsPage() {
  const { data, loading, reload } = useFetch<Location[]>('/api/locations');
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });
  const [toast, setToast] = useState<string | null>(null);

  function notify(m: string) { setToast(m); setTimeout(() => setToast(null), 2200); }

  async function save() {
    if (!form.name.trim()) return notify('Location name is required');
    try {
      await api('POST', '/api/locations', form);
      setOpen(false); setForm({ name: '', description: '' }); reload();
      notify('Location added ✅');
    } catch (e) { notify((e as Error).message); }
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <Toast message={toast} />
      <PageHeader title="Stock Locations" subtitle="Warehouses, storage bays and shop shelves" action={<button className="btn-primary" onClick={() => setOpen(true)}>＋ Add Location</button>} />
      {!data || data.length === 0 ? (
        <div className="card"><EmptyState title="No locations yet" hint='Add locations like "Main Warehouse" or "B1" to organise stock' /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((l) => (
            <div key={l.id} className="card p-5">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center text-xl">🏬</div>
                <div>
                  <div className="font-semibold text-slate-900">{l.name}</div>
                  <div className="text-xs text-slate-400">{l.description || 'No description'}</div>
                </div>
              </div>
              <div className="flex gap-6 mt-4 text-sm">
                <div><span className="font-bold text-slate-800">{l.product_count}</span> <span className="text-slate-400">products</span></div>
                <div><span className="font-bold text-slate-800">{l.stock_units}</span> <span className="text-slate-400">units in stock</span></div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add location">
        <div className="space-y-3">
          <div><label className="label">Name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder='e.g. "B1", "Main Warehouse"' /></div>
          <div><label className="label">Description</label><textarea className="input" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
          <button className="btn-primary w-full" onClick={save}>Add location</button>
        </div>
      </Modal>
    </div>
  );
}
