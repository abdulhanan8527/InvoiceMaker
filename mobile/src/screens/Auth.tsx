import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { API_URL, login, type Session } from '../api';
import { Btn, ErrorNote, Field } from '../components';
import { C } from '../theme';

const DEMO_ACCOUNTS = [
  { label: 'Business', email: 'demo@amazingb.mu', pass: 'demo1234' },
  { label: 'Staff', email: 'staff@amazingb.mu', pass: 'staff1234' },
  { label: 'Admin', email: 'admin@amazingb.mu', pass: 'admin1234' },
];

export default function Auth({ onLogin }: { onLogin: (s: Session) => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e?: string, p?: string) {
    setBusy(true);
    setError(null);
    try {
      const s = await login(e || email, p || password);
      onLogin(s);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>A</Text>
        </View>
        <Text style={styles.title}>Amazing-B</Text>
        <Text style={styles.subtitle}>Invoicing & business management</Text>

        <View style={styles.form}>
          <ErrorNote msg={error} />
          <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@business.mu" keyboardType="email-address" />
          <Field label="Password" value={password} onChangeText={setPassword} placeholder="••••••••" secure />
          <Btn label={busy ? 'Signing in…' : 'Sign in'} onPress={() => submit()} disabled={busy} />

          <Text style={styles.demoLabel}>Demo accounts — tap to sign in</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {DEMO_ACCOUNTS.map((d) => (
              <TouchableOpacity key={d.label} style={styles.demoBtn} onPress={() => { setEmail(d.email); setPassword(d.pass); submit(d.email, d.pass); }}>
                <Text style={{ color: C.brand, fontWeight: '600', fontSize: 13 }}>{d.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <Text style={styles.serverNote}>Server: {API_URL}</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  wrap: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: C.brandLight },
  logoBox: { width: 64, height: 64, borderRadius: 16, backgroundColor: C.brand, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginBottom: 12 },
  logoText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  title: { fontSize: 28, fontWeight: '800', color: C.text, textAlign: 'center' },
  subtitle: { fontSize: 14, color: C.sub, textAlign: 'center', marginBottom: 20 },
  form: { backgroundColor: '#fff', borderRadius: 18, padding: 20, borderWidth: 1, borderColor: C.border },
  demoLabel: { color: C.faint, fontSize: 12, textAlign: 'center', marginVertical: 10 },
  demoBtn: { flex: 1, borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingVertical: 10, alignItems: 'center', backgroundColor: C.brandLight },
  serverNote: { color: C.faint, fontSize: 11, textAlign: 'center', marginTop: 12 },
});
