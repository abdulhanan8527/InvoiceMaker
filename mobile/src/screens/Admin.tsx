import React, { useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { api, money } from '../api';
import { Badge, Btn, Card, ErrorNote, Field, Loading, ScreenTitle } from '../components';
import { C } from '../theme';
import { useFocusFetch } from '../useFocusFetch';

type Business = {
  id: number; name: string; owner_name: string | null; email: string | null; plan: string;
  subscription_status: string; created_at: string; users: number; customers: number; invoices: number; billed: number;
};
type Stats = { businesses: number; users: number; invoices: number; billed: number; collected: number; active_subs: number; trials: number; past_due: number };

/** Platform admin console inside the mobile app (same /api/admin endpoints as the web portal). */
export default function Admin() {
  const { data, loading, reload, refreshing } = useFocusFetch<{ businesses: Business[]; stats: Stats }>('/api/admin');
  const [form, setForm] = useState<{ name: string; owner_name: string; owner_email: string; phone: string } | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function setSubscription(b: Business, status: string) {
    try {
      await api('POST', '/api/admin', { action: 'update_subscription', id: b.id, subscription_status: status, plan: b.plan });
      reload();
    } catch (e) { setError((e as Error).message); }
  }

  async function createBusiness() {
    if (!form) return;
    try {
      if (!form.name.trim()) throw new Error('Business name is required');
      await api('POST', '/api/admin', { action: 'create_business', ...form, owner_password: 'demo1234', subscription_status: 'trialing' });
      setForm(null); reload();
    } catch (e) { setError((e as Error).message); }
  }

  if (loading || !data) return <Loading />;
  const s = data.stats;

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />} contentContainerStyle={{ padding: 16 }}>
      <ScreenTitle title="Admin Console" subtitle="Platform operations" />
      <ErrorNote msg={error} />

      <View style={styles.statsGrid}>
        <Stat label="Businesses" value={String(s.businesses)} color={C.brand} sub={`${s.users} users`} />
        <Stat label="MRR" value={`$${s.active_subs * 10}`} color={C.green} sub={`${s.active_subs} active · ${s.trials} trials`} />
        <Stat label="Invoices" value={String(s.invoices)} color={C.violet} sub={`${money(s.billed)} billed`} />
        <Stat label="Past due" value={String(s.past_due)} color={C.rose} sub="subscriptions" />
      </View>

      <Btn label="＋ Onboard business" onPress={() => setForm({ name: '', owner_name: '', owner_email: '', phone: '' })} />

      {data.businesses.map((b) => (
        <Card key={b.id}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: C.text, fontSize: 15 }}>{b.name}</Text>
              <Text style={{ color: C.sub, fontSize: 12 }}>{b.owner_name || '—'} · {b.email}</Text>
            </View>
            <Badge status={b.subscription_status} />
          </View>
          <Text style={{ color: C.faint, fontSize: 12, marginBottom: 8 }}>
            {b.users} users · {b.customers} customers · {b.invoices} invoices · {money(b.billed)} billed · since {b.created_at.slice(0, 10)}
          </Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {b.subscription_status !== 'active' && (
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: C.greenBg }]} onPress={() => setSubscription(b, 'active')}>
                <Text style={{ color: C.green, fontWeight: '700', fontSize: 12 }}>Activate</Text>
              </TouchableOpacity>
            )}
            {b.subscription_status !== 'past_due' && (
              <TouchableOpacity style={[styles.actionBtn, { backgroundColor: C.roseBg }]} onPress={() => setSubscription(b, 'past_due')}>
                <Text style={{ color: C.rose, fontWeight: '700', fontSize: 12 }}>Suspend</Text>
              </TouchableOpacity>
            )}
          </View>
        </Card>
      ))}

      {form && (
        <Card>
          <Text style={{ fontWeight: '800', fontSize: 16, color: C.text, marginBottom: 10 }}>Onboard new business</Text>
          <Field label="Business name *" value={form.name} onChangeText={(t) => setForm({ ...form, name: t })} />
          <Field label="Owner name" value={form.owner_name} onChangeText={(t) => setForm({ ...form, owner_name: t })} />
          <Field label="Owner email (login)" value={form.owner_email} onChangeText={(t) => setForm({ ...form, owner_email: t })} keyboardType="email-address" />
          <Field label="Phone" value={form.phone} onChangeText={(t) => setForm({ ...form, phone: t })} keyboardType="phone-pad" />
          <Text style={{ color: C.faint, fontSize: 12, marginBottom: 8 }}>Owner password will be set to demo1234 (trialing).</Text>
          <Btn label="Create business" onPress={createBusiness} />
          <Btn label="Cancel" variant="secondary" onPress={() => setForm(null)} />
        </Card>
      )}
    </ScrollView>
  );
}

function Stat({ label, value, color, sub }: { label: string; value: string; color: string; sub?: string }) {
  return (
    <View style={[styles.stat, { width: '48%' }]}>
      <Text style={{ color, fontSize: 11, fontWeight: '700' }}>{label.toUpperCase()}</Text>
      <Text style={{ fontSize: 18, fontWeight: '800', color: C.text, marginTop: 2 }}>{value}</Text>
      {sub ? <Text style={{ color: C.faint, fontSize: 11 }}>{sub}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 },
  stat: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border },
  actionBtn: { borderRadius: 10, paddingHorizontal: 14, paddingVertical: 8 },
});
