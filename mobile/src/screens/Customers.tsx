import React, { useState } from 'react';
import { Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api } from '../api';
import { Btn, Card, Empty, ErrorNote, Field, Loading, ScreenTitle } from '../components';
import { C } from '../theme';
import { useFocusFetch } from '../useFocusFetch';

type Customer = { id: number; name: string; email: string | null; phone: string | null; address: string | null };
type Payment = { id: number; amount: number; method: string; reference: string | null; paid_at: string; invoice_id: number | null; invoice_number: string | null; customer_name: string | null };

const METHOD_LABELS: Record<string, string> = {
  bank_transfer: '🏦 Bank Transfer', mcb_juice: '🥤 MCB Juice', myt_money: '📱 MyT Money',
  blink_by_otayo: '⚡ Blink by Otayo', cash: '💵 Cash', card: '💳 Card', cheque: '📝 Cheque',
};

export default function Customers() {
  const { data, loading, reload, refreshing } = useFocusFetch<Customer[]>('/api/customers');
  const [form, setForm] = useState<{ id?: number; name: string; email: string; phone: string; address: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    if (!form) return;
    try {
      if (!form.name.trim()) throw new Error('Name is required');
      const body = { name: form.name, email: form.email, phone: form.phone, address: form.address };
      if (form.id) await api('PUT', `/api/customers/${form.id}`, body);
      else await api('POST', '/api/customers', body);
      setForm(null); reload();
    } catch (e) { setError((e as Error).message); }
  }

  if (loading) return <Loading />;
  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <ScreenTitle title="Customers" subtitle={`${data?.length || 0} customers · unlimited plan`} />
        <Btn label="＋ Add customer" onPress={() => setForm({ name: '', email: '', phone: '', address: '' })} />
      </View>
      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />} contentContainerStyle={{ padding: 16, paddingTop: 0 }}>
        {!data || data.length === 0 ? <Empty title="No customers yet" /> : data.map((c) => (
          <TouchableOpacity key={c.id} onPress={() => setForm({ id: c.id, name: c.name, email: c.email || '', phone: c.phone || '', address: c.address || '' })}>
            <Card>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                <View style={styles.avatar}><Text style={{ color: C.brand, fontWeight: '800', fontSize: 17 }}>{c.name[0]}</Text></View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: C.text, fontSize: 15 }}>{c.name}</Text>
                  <Text style={{ color: C.sub, fontSize: 13 }}>{c.email || '—'}</Text>
                  <Text style={{ color: C.faint, fontSize: 12 }}>{c.phone || '—'}</Text>
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={!!form} transparent animationType="slide">
        <View style={styles.modalWrap}>
          <ScrollView style={styles.modalCard}>
            <Text style={{ fontWeight: '800', fontSize: 17, color: C.text, marginBottom: 12 }}>{form?.id ? 'Edit customer' : 'Add customer'}</Text>
            <ErrorNote msg={error} />
            <Field label="Name *" value={form?.name || ''} onChangeText={(t) => setForm({ ...form!, name: t })} />
            <Field label="Email" value={form?.email || ''} onChangeText={(t) => setForm({ ...form!, email: t })} keyboardType="email-address" />
            <Field label="Phone" value={form?.phone || ''} onChangeText={(t) => setForm({ ...form!, phone: t })} keyboardType="phone-pad" placeholder="+230 …" />
            <Field label="Address" value={form?.address || ''} onChangeText={(t) => setForm({ ...form!, address: t })} multiline />
            <Btn label={form?.id ? 'Save changes' : 'Add customer'} onPress={save} />
            <Btn label="Close" variant="secondary" onPress={() => { setForm(null); setError(null); }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

export function Payments({ onOpenInvoice }: { onOpenInvoice: (id: number) => void }) {
  const { data, loading, reload, refreshing } = useFocusFetch<Payment[]>('/api/payments');
  if (loading) return <Loading />;
  const total = (data || []).reduce((s, p) => s + p.amount, 0);
  return (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />} contentContainerStyle={{ padding: 16 }}>
      <ScreenTitle title="Payments" subtitle={`${data?.length || 0} recorded · Rs ${total.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} />
      {!data || data.length === 0 ? <Empty title="No payments yet" hint="Record payments from sent invoices" /> : data.map((p) => (
        <Card key={p.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.text, fontSize: 14 }}>{METHOD_LABELS[p.method] || p.method}</Text>
              {p.invoice_id ? (
                <Text style={{ color: C.brand, fontSize: 13 }} onPress={() => onOpenInvoice(p.invoice_id!)}>
                  {p.invoice_number} · {p.customer_name}
                </Text>
              ) : <Text style={{ color: C.faint, fontSize: 12 }}>Standalone</Text>}
              {p.reference ? <Text style={{ color: C.faint, fontSize: 12 }}>Ref {p.reference}</Text> : null}
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ fontWeight: '800', color: C.green }}>Rs {p.amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}</Text>
              <Text style={{ color: C.faint, fontSize: 12 }}>{p.paid_at}</Text>
            </View>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  avatar: { width: 42, height: 42, borderRadius: 21, backgroundColor: C.brandLight, alignItems: 'center', justifyContent: 'center' },
  modalWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.5)' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '85%' },
});
