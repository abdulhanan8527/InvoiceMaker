import React, { useCallback, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { api, money } from '../api';
import { Badge, Card, Loading, ScreenTitle } from '../components';
import { C, displayStatus } from '../theme';
import { useFocusFetch } from '../useFocusFetch';

type Dash = {
  totals: { revenue: number; outstanding: number; overdue: number; invoice_count: number; overdue_count: number };
  monthly: Array<{ month: string; billed: number; collected: number }>;
  recent: Array<{ id: number; number: string; customer_name: string; total: number; status: string; due_date: string }>;
  lowStock: Array<{ id: number; name: string; stock: number; location_name: string | null }>;
  customerCount: number;
  productCount: number;
};

export default function Dashboard({ onOpenInvoice }: { onOpenInvoice: (id: number) => void }) {
  const { data, loading, reload, refreshing } = useFocusFetch<Dash>('/api/dashboard');
  if (loading || !data) return <Loading />;
  const t = data.totals;
  const max = Math.max(1, ...data.monthly.map((m) => Math.max(m.billed, m.collected)));

  return (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />} contentContainerStyle={{ padding: 16 }}>
      <ScreenTitle title="Dashboard" subtitle="Your business at a glance" />

      <View style={styles.statsGrid}>
        <Stat label="Collected" value={money(t.revenue)} color={C.green} />
        <Stat label="Outstanding" value={money(t.outstanding)} color={C.amber} />
        <Stat label="Overdue" value={money(t.overdue)} color={C.rose} sub={`${t.overdue_count} invoices`} />
        <Stat label="Customers" value={String(data.customerCount)} color={C.brand} sub={`${data.productCount} products`} />
      </View>

      <Card>
        <Text style={styles.cardTitle}>Billing vs collections (6 mo)</Text>
        <View style={styles.chart}>
          {data.monthly.map((m) => (
            <View key={m.month} style={styles.chartCol}>
              <View style={styles.bars}>
                <View style={[styles.bar, { height: `${(m.billed / max) * 100}%`, backgroundColor: C.brand }]} />
                <View style={[styles.bar, { height: `${(m.collected / max) * 100}%`, backgroundColor: '#34d399' }]} />
              </View>
              <Text style={styles.chartLabel}>{m.month.slice(5)}</Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 14, marginTop: 6 }}>
          <Legend color={C.brand} label="Billed" />
          <Legend color="#34d399" label="Collected" />
        </View>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Low stock</Text>
        {data.lowStock.length === 0 && <Text style={{ color: C.faint, fontSize: 13 }}>All stock levels healthy 🎉</Text>}
        {data.lowStock.map((p) => (
          <View key={p.id} style={styles.stockRow}>
            <Text style={{ color: C.text, fontSize: 14, flex: 1 }}>{p.name}{p.location_name ? ` · ${p.location_name}` : ''}</Text>
            <Text style={{ color: p.stock <= 50 ? C.rose : C.amber, fontWeight: '700' }}>{p.stock} left</Text>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={styles.cardTitle}>Recent invoices</Text>
        {data.recent.map((inv) => (
          <View key={inv.id} style={styles.invRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.brand, fontSize: 14 }} onPress={() => onOpenInvoice(inv.id)}>{inv.number}</Text>
              <Text style={{ color: C.sub, fontSize: 12 }}>{inv.customer_name} · due {inv.due_date}</Text>
            </View>
            <View style={{ alignItems: 'flex-end', gap: 4 }}>
              <Text style={{ fontWeight: '700', color: C.text }}>{money(inv.total)}</Text>
              <Badge status={displayStatus(inv.status, inv.due_date)} />
            </View>
          </View>
        ))}
      </Card>
    </ScrollView>
  );
}

function Stat({ label, value, color, sub }: { label: string; value: string; color: string; sub?: string }) {
  return (
    <View style={[styles.stat, { width: '48%' }]}>
      <Text style={{ color, fontSize: 11, fontWeight: '700' }}>{label.toUpperCase()}</Text>
      <Text style={{ fontSize: 18, fontWeight: '800', color: C.text, marginTop: 2 }} numberOfLines={1}>{value}</Text>
      {sub ? <Text style={{ color: C.faint, fontSize: 11 }}>{sub}</Text> : null}
    </View>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
      <View style={{ width: 10, height: 10, borderRadius: 3, backgroundColor: color }} />
      <Text style={{ color: C.sub, fontSize: 12 }}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 10 },
  stat: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border },
  cardTitle: { fontWeight: '700', color: C.text, fontSize: 15, marginBottom: 10 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: 6 },
  chartCol: { flex: 1, alignItems: 'center' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 3, height: 90 },
  bar: { width: 10, borderRadius: 3, minHeight: 3 },
  chartLabel: { color: C.faint, fontSize: 10, marginTop: 4 },
  stockRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 7, borderBottomWidth: 1, borderBottomColor: C.border },
  invRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: C.border },
});
