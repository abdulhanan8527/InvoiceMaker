import React, { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, type Session } from '../api';
import { Btn, Card, ScreenTitle } from '../components';
import { C } from '../theme';

const TUTORIALS = [
  { icon: '🧾', title: 'Create your first invoice', steps: ['Open the Invoices tab and tap "New".', 'Pick the customer, then tap catalogue products to add lines.', 'Set tax and notes, then "Save & Mark Sent".', 'Share the invoice from its detail screen.'] },
  { icon: '💰', title: 'Record a payment', steps: ['Open a sent or partially paid invoice.', 'Tap "Record payment".', 'Choose the method — Bank Transfer, MCB Juice, MyT Money, Blink, Cash or Card.', 'The invoice updates to Partial or Paid automatically.'] },
  { icon: '📷', title: 'Scan barcodes', steps: ['Open the Products tab and tap "Scan barcode".', 'Allow camera access and point at the barcode.', 'Known products open for editing; unknown ones get the barcode pre-filled.'] },
  { icon: '🏬', title: 'Organise stock locations', steps: ['Open More → Stock locations.', 'Add places like "Main Warehouse" or "B1".', 'Assign products to locations when editing them.'] },
];

export default function More({ session, onLogout, onOpenLocations, onOpenPayments }: { session: Session; onLogout: () => void; onOpenLocations: () => void; onOpenPayments: () => void }) {
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <ScreenTitle title="More" subtitle="Account, tutorials and tools" />

      <Card>
        <Text style={{ fontWeight: '700', color: C.text, fontSize: 15 }}>{session.name}</Text>
        <Text style={{ color: C.sub, fontSize: 13 }}>{session.email}</Text>
        <Text style={{ color: C.faint, fontSize: 12, marginTop: 2 }}>Role: {session.role.replace('_', ' ')} · Server: {API_URL}</Text>
      </Card>

      <Card>
        <Text style={{ fontWeight: '700', color: C.text, marginBottom: 6 }}>Subscription</Text>
        <View style={styles.subBox}>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '800', color: C.brandDark }}>Starter — $10/month</Text>
            <Text style={{ color: C.brand, fontSize: 12 }}>Unlimited clients and invoices</Text>
          </View>
          <View style={styles.trialPill}><Text style={{ color: C.violet, fontSize: 11, fontWeight: '700' }}>FREE TRIAL</Text></View>
        </View>
      </Card>

      <Btn label="💰 Payments history" variant="secondary" onPress={onOpenPayments} />
      <Btn label="🏬 Stock locations" variant="secondary" onPress={onOpenLocations} />

      <Text style={styles.sectionTitle}>Tutorials</Text>
      {TUTORIALS.map((t, i) => (
        <Card key={t.title}>
          <TouchableOpacity onPress={() => setOpenIdx(openIdx === i ? null : i)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 24 }}>{t.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.text, fontSize: 14 }}>{t.title}</Text>
              <Text style={{ color: C.faint, fontSize: 11 }}>{t.steps.length} steps</Text>
            </View>
            <Text style={{ color: C.faint, fontSize: 18 }}>{openIdx === i ? '−' : '+'}</Text>
          </TouchableOpacity>
          {openIdx === i && (
            <View style={{ marginTop: 10 }}>
              {t.steps.map((s, j) => (
                <View key={j} style={{ flexDirection: 'row', gap: 8, marginBottom: 6 }}>
                  <View style={styles.stepNum}><Text style={{ color: C.brand, fontWeight: '800', fontSize: 11 }}>{j + 1}</Text></View>
                  <Text style={{ flex: 1, color: C.sub, fontSize: 13 }}>{s}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>
      ))}

      <Btn label="Sign out" variant="danger" onPress={onLogout} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  subBox: { backgroundColor: C.brandLight, borderRadius: 12, padding: 12, flexDirection: 'row', alignItems: 'center' },
  trialPill: { backgroundColor: C.violetBg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  sectionTitle: { fontWeight: '800', fontSize: 17, color: C.text, marginVertical: 10 },
  stepNum: { width: 20, height: 20, borderRadius: 10, backgroundColor: C.brandLight, alignItems: 'center', justifyContent: 'center' },
});
