import React, { useEffect, useState } from 'react';
import { Modal, RefreshControl, ScrollView, Share, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api, money } from '../api';
import { Badge, Btn, Card, Empty, ErrorNote, Field, Loading, ScreenTitle } from '../components';
import { C, displayStatus } from '../theme';
import { useFocusFetch } from '../useFocusFetch';

type Inv = { id: number; number: string; customer_name: string; issue_date: string; due_date: string; status: string; total: number; paid_total: number };
type Detail = Inv & {
  tax_rate: number; discount: number; notes: string; subtotal: number;
  customer_email: string; customer_phone: string; customer_address: string;
  business: { name: string; address: string; phone: string; email: string };
  items: Array<{ id: number; description: string; qty: number; price: number; total: number }>;
  payments: Array<{ id: number; amount: number; method: string; reference: string; paid_at: string }>;
};
type Customer = { id: number; name: string };
type Product = { id: number; name: string; price: number };
type Line = { description: string; qty: string; price: string };

const METHODS = [['bank_transfer', 'Bank Transfer'], ['mcb_juice', 'MCB Juice'], ['myt_money', 'MyT Money'], ['blink_by_otayo', 'Blink by Otayo'], ['cash', 'Cash'], ['card', 'Card'], ['cheque', 'Cheque']];
const TABS = ['all', 'draft', 'sent', 'partial', 'paid', 'overdue'];

export default function Invoices({ onOpen }: { onOpen: (id: number) => void }) {
  const [tab, setTab] = useState('all');
  const { data, loading, reload, refreshing } = useFocusFetch<Inv[]>(`/api/invoices?status=${tab}`, [tab]);
  if (loading) return <Loading />;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <ScreenTitle title="Invoices" subtitle="Create, track and collect" />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 8 }}>
          {TABS.map((t) => (
            <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabActive]}>
              <Text style={[styles.tabText, tab === t && { color: '#fff' }]}>{t}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />} contentContainerStyle={{ padding: 16, paddingTop: 0 }}>
        {!data || data.length === 0 ? <Empty title="No invoices" hint="Tap New Invoice to create one" /> : data.map((inv) => (
          <TouchableOpacity key={inv.id} onPress={() => onOpen(inv.id)}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '800', color: C.brand, fontSize: 15 }}>{inv.number}</Text>
                  <Text style={{ color: C.sub, fontSize: 13 }}>{inv.customer_name}</Text>
                  <Text style={{ color: C.faint, fontSize: 12, marginTop: 2 }}>Issued {inv.issue_date} · Due {inv.due_date}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 6 }}>
                  <Text style={{ fontWeight: '800', fontSize: 15, color: C.text }}>{money(inv.total)}</Text>
                  <Badge status={displayStatus(inv.status, inv.due_date)} />
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

export function InvoiceDetail({ id, onBack, onLoggedOut }: { id: number; onBack: () => void; onLoggedOut: () => void }) {
  const { data: inv, loading, reload } = useFocusFetch<Detail>(`/api/invoices/${id}`, [id]);
  const [payOpen, setPayOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bank_transfer');
  const [reference, setReference] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading || !inv) return <Loading />;
  const status = displayStatus(inv.status, inv.due_date);
  const balance = Math.round((inv.total - inv.paid_total) * 100) / 100;

  async function act(action: string) {
    try { await api('PUT', `/api/invoices/${id}`, { action }); reload(); } catch (e) { setError((e as Error).message); }
  }

  async function recordPayment() {
    setBusy(true);
    try {
      await api('POST', '/api/payments', { invoice_id: id, amount: Number(amount), method, reference });
      setPayOpen(false); reload();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  async function share() {
    await Share.share({ message: `Invoice ${inv!.number} from ${inv!.business.name} — Total ${money(inv!.total)}, due ${inv!.due_date}.` });
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        <TouchableOpacity onPress={onBack} style={{ marginBottom: 10 }}><Text style={{ color: C.brand, fontWeight: '700' }}>← Back</Text></TouchableOpacity>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <Text style={{ fontSize: 24, fontWeight: '800', color: C.text }}>{inv.number}</Text>
          <Badge status={status} />
        </View>
        <ErrorNote msg={error} />

        <Card>
          <Text style={styles.cardTitle}>{inv.business.name}</Text>
          <Text style={{ color: C.sub, fontSize: 13 }}>Billed to: {inv.customer_name}</Text>
          <Text style={{ color: C.faint, fontSize: 12 }}>{inv.customer_address} · {inv.customer_phone}</Text>
          <Text style={{ color: C.faint, fontSize: 12, marginTop: 4 }}>Issued {inv.issue_date} · Due {inv.due_date}</Text>
        </Card>

        <Card>
          <Text style={styles.cardTitle}>Items</Text>
          {inv.items.map((it) => (
            <View key={it.id} style={styles.row}>
              <Text style={{ flex: 1, color: C.text, fontSize: 14 }}>{it.description}</Text>
              <Text style={{ color: C.sub, fontSize: 13, marginRight: 10 }}>{it.qty} × {money(it.price)}</Text>
              <Text style={{ fontWeight: '700', color: C.text, fontSize: 14 }}>{money(it.total)}</Text>
            </View>
          ))}
          <View style={[styles.row, { borderTopWidth: 1, marginTop: 6, paddingTop: 8 }]}>
            <Text style={{ flex: 1, color: C.sub }}>Subtotal</Text><Text style={{ color: C.text }}>{money(inv.subtotal)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={{ flex: 1, color: C.sub }}>VAT ({inv.tax_rate}%)</Text><Text style={{ color: C.text }}>{money((inv.subtotal - inv.discount) * inv.tax_rate / 100)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={{ flex: 1, fontWeight: '800', color: C.text, fontSize: 16 }}>Total</Text><Text style={{ fontWeight: '800', color: C.text, fontSize: 16 }}>{money(inv.total)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={{ flex: 1, color: C.green }}>Paid</Text><Text style={{ color: C.green, fontWeight: '700' }}>{money(inv.paid_total)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={{ flex: 1, color: C.rose, fontWeight: '700' }}>Balance due</Text><Text style={{ color: C.rose, fontWeight: '800' }}>{money(balance)}</Text>
          </View>
        </Card>

        {inv.payments.length > 0 && (
          <Card>
            <Text style={styles.cardTitle}>Payments</Text>
            {inv.payments.map((p) => (
              <View key={p.id} style={styles.row}>
                <Text style={{ flex: 1, color: C.text, fontSize: 13 }}>{METHODS.find((m) => m[0] === p.method)?.[1] || p.method}{p.reference ? ` · ${p.reference}` : ''}</Text>
                <Text style={{ color: C.faint, fontSize: 12, marginRight: 8 }}>{p.paid_at}</Text>
                <Text style={{ color: C.green, fontWeight: '700' }}>{money(p.amount)}</Text>
              </View>
            ))}
          </Card>
        )}

        {inv.status === 'draft' && <Btn label="✉️ Mark as sent" onPress={() => act('mark_sent')} />}
        {['sent', 'partial'].includes(inv.status) && balance > 0 && (
          <Btn label="💰 Record payment" onPress={() => { setAmount(String(balance)); setPayOpen(true); }} />
        )}
        <Btn label="📤 Share invoice" variant="secondary" onPress={share} />
        {inv.status !== 'cancelled' && inv.status !== 'paid' && <Btn label="Cancel invoice" variant="danger" onPress={() => act('cancel')} />}
      </ScrollView>

      <Modal visible={payOpen} transparent animationType="slide">
        <View style={styles.modalWrap}>
          <View style={styles.modalCard}>
            <Text style={styles.cardTitle}>Record payment — {inv.number}</Text>
            <Field label={`Amount (balance ${money(balance)})`} value={amount} onChangeText={setAmount} keyboardType="numeric" />
            <Text style={{ color: C.sub, fontSize: 13, fontWeight: '600', marginBottom: 6 }}>Method</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
              {METHODS.map(([mid, label]) => (
                <TouchableOpacity key={mid} onPress={() => setMethod(mid)} style={[styles.tab, method === mid && styles.tabActive]}>
                  <Text style={[styles.tabText, method === mid && { color: '#fff' }]}>{label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <Field label="Reference (optional)" value={reference} onChangeText={setReference} placeholder="e.g. JUICE-4590" />
            <Btn label={busy ? 'Saving…' : 'Record payment'} onPress={recordPayment} disabled={busy || !Number(amount)} />
            <Btn label="Close" variant="secondary" onPress={() => setPayOpen(false)} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

export function NewInvoice({ onBack, onCreated }: { onBack: () => void; onCreated: (id: number) => void }) {
  const { data: customers } = useFocusFetch<Customer[]>('/api/customers');
  const { data: products } = useFocusFetch<Product[]>('/api/products');
  const [customerId, setCustomerId] = useState<number | null>(null);
  const [taxRate, setTaxRate] = useState('15');
  const [notes, setNotes] = useState('');
  const [lines, setLines] = useState<Line[]>([{ description: '', qty: '1', price: '0' }]);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { if (customers?.length && !customerId) setCustomerId(customers[0].id); }, [customers]); // eslint-disable-line

  const subtotal = lines.reduce((s, l) => s + (Number(l.qty) || 0) * (Number(l.price) || 0), 0);
  const total = subtotal * (1 + (Number(taxRate) || 0) / 100);

  function addProduct(p: Product) {
    const idx = lines.findIndex((l) => l.description === p.name);
    if (idx >= 0) setLines(lines.map((l, i) => (i === idx ? { ...l, qty: String(Number(l.qty) + 1) } : l)));
    else setLines([...lines.filter((l) => l.description), { description: p.name, qty: '1', price: String(p.price) }]);
  }

  async function save(status: 'draft' | 'sent') {
    setBusy(true); setError(null);
    try {
      const items = lines.filter((l) => l.description.trim()).map((l) => ({ description: l.description, qty: Number(l.qty), price: Number(l.price) }));
      if (!customerId) throw new Error('Select a customer');
      if (!items.length) throw new Error('Add at least one item');
      const res = await api<{ id: number }>('POST', '/api/invoices', { customer_id: customerId, tax_rate: Number(taxRate), notes, status, items });
      onCreated(res.id);
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <TouchableOpacity onPress={onBack} style={{ marginBottom: 10 }}><Text style={{ color: C.brand, fontWeight: '700' }}>← Back</Text></TouchableOpacity>
      <ScreenTitle title="New Invoice" />
      <ErrorNote msg={error} />

      <Card>
        <Text style={styles.cardTitle}>Customer</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {(customers || []).map((c) => (
            <TouchableOpacity key={c.id} onPress={() => setCustomerId(c.id)} style={[styles.tab, customerId === c.id && styles.tabActive]}>
              <Text style={[styles.tabText, customerId === c.id && { color: '#fff' }]}>{c.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Add from catalogue</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {(products || []).map((p) => (
            <TouchableOpacity key={p.id} onPress={() => addProduct(p)} style={styles.chip}>
              <Text style={{ color: C.brand, fontSize: 12, fontWeight: '600' }}>＋ {p.name} · {money(p.price)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Line items</Text>
        {lines.map((l, i) => (
          <View key={i} style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
            <View style={{ flex: 3 }}>
              <Field label={i === 0 ? 'Description' : ' '} value={l.description} onChangeText={(t) => setLines(lines.map((x, j) => (j === i ? { ...x, description: t } : x)))} placeholder="Item" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label={i === 0 ? 'Qty' : ' '} value={l.qty} onChangeText={(t) => setLines(lines.map((x, j) => (j === i ? { ...x, qty: t } : x)))} keyboardType="numeric" />
            </View>
            <View style={{ flex: 1.5 }}>
              <Field label={i === 0 ? 'Price' : ' '} value={l.price} onChangeText={(t) => setLines(lines.map((x, j) => (j === i ? { ...x, price: t } : x)))} keyboardType="numeric" />
            </View>
          </View>
        ))}
        <Btn label="＋ Add line" variant="secondary" onPress={() => setLines([...lines, { description: '', qty: '1', price: '0' }])} />
      </Card>

      <Card>
        <Field label="Tax rate (%)" value={taxRate} onChangeText={setTaxRate} keyboardType="numeric" />
        <Field label="Notes" value={notes} onChangeText={setNotes} placeholder="Thank you for your business!" multiline />
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 }}>
          <Text style={{ fontWeight: '800', fontSize: 16, color: C.text }}>Total</Text>
          <Text style={{ fontWeight: '800', fontSize: 16, color: C.brand }}>{money(total)}</Text>
        </View>
        <Btn label={busy ? 'Saving…' : 'Save & Mark Sent'} onPress={() => save('sent')} disabled={busy} />
        <Btn label="Save as draft" variant="secondary" onPress={() => save('draft')} disabled={busy} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  cardTitle: { fontWeight: '700', color: C.text, fontSize: 15, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 5 },
  tab: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 999, backgroundColor: '#fff', borderWidth: 1, borderColor: C.border, marginRight: 6 },
  tabActive: { backgroundColor: C.brand, borderColor: C.brand },
  tabText: { color: C.sub, fontSize: 13, fontWeight: '600' },
  chip: { backgroundColor: C.brandLight, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 6, borderWidth: 1, borderColor: '#d9edff' },
  modalWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.5)' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20 },
});
