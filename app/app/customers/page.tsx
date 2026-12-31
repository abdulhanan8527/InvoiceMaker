'use client';
import { useState } from 'react';
import { useFetch, api, money, PageHeader, Spinner, EmptyState, Modal, Toast } from '@/components/ui';

type Customer = { id: number; name: string; email: string; phone: string; address: string; created_at: string };

export default function CustomersPage() {
  const { data, loading, reload } = useFetch<Customer[]>('/api/customers');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });
  const [toast, setToast] = useState<string | null>(null);

  function notify(m: string) { setToast(m); setTimeout(() => setToast(null), 2200); }

  function openNew() { setEditing(null); setForm({ name: '', email: '', phone: '', address: '' }); setOpen(true); }
  function openEdit(c: Customer) { setEditing(c); setForm({ name: c.name, email: c.email || '', phone: c.phone || '', address: c.address || '' }); setOpen(true); }

  async function save() {
    if (!form.name.trim()) return notify('Name is required');
    try {
      if (editing) { await api('PUT', `/api/customers/${editing.id}`, form); notify('Customer updated ✅'); }
      else { await api('POST', '/api/customers', form); notify('Customer added ✅'); }
      setOpen(false); reload();
    } catch (e) { notify((e as Error).message); }
  }

  async function remove(c: Customer) {
    if (!confirm(`Delete ${c.name}?`)) return;
    await api('DELETE', `/api/customers/${c.id}`);
    reload(); notify('Customer deleted');
  }

  if (loading) return <Spinner />;

  return (
    <div>
      <Toast message={toast} />
      <PageHeader title="Customers" subtitle={`${data?.length || 0} customers · unlimited on your plan`} action={<button className="btn-primary" onClick={openNew}>＋ Add Customer</button>} />
      {!data || data.length === 0 ? (
        <div className="card"><EmptyState title="No customers yet" hint="Add your first customer to start invoicing" /></div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex items-start justify-between">
                <div className="h-10 w-10 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold">{c.name[0]}</div>
                <div className="flex gap-2 text-sm">
                  <button className="text-brand-600 hover:underline" onClick={() => openEdit(c)}>Edit</button>
                  <button className="text-rose-500 hover:underline" onClick={() => remove(c)}>Delete</button>
                </div>
              </div>
              <div className="font-semibold text-slate-900 mt-3">{c.name}</div>
              <div className="text-sm text-slate-500 mt-0.5">{c.email || '—'}</div>
              <div className="text-sm text-slate-500">{c.phone || '—'}</div>
              <div className="text-xs text-slate-400 mt-2">{c.address}</div>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? 'Edit customer' : 'Add customer'}>
        <div className="space-y-3">
          <div><label className="label">Name *</label><input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+230 …" /></div>
          <div><label className="label">Address</label><textarea className="input" rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
          <button className="btn-primary w-full" onClick={save}>{editing ? 'Save changes' : 'Add customer'}</button>
        </div>
      </Modal>
    </div>
  );
}
