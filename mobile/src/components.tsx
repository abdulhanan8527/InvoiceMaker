import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { C, STATUS_STYLE } from './theme';

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Badge({ status }: { status: string }) {
  const s = STATUS_STYLE[status] || STATUS_STYLE.draft;
  return (
    <View style={[styles.badge, { backgroundColor: s.bg }]}>
      <Text style={[styles.badgeText, { color: s.fg }]}>{status.replace('_', ' ').toUpperCase()}</Text>
    </View>
  );
}

export function Btn({ label, onPress, variant = 'primary', disabled }: { label: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger'; disabled?: boolean }) {
  const bg = variant === 'primary' ? C.brand : variant === 'danger' ? C.roseBg : '#fff';
  const fg = variant === 'primary' ? '#fff' : variant === 'danger' ? C.rose : C.text;
  const border = variant === 'secondary' ? C.border : variant === 'danger' ? C.roseBg : C.brand;
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={[styles.btn, { backgroundColor: bg, borderColor: border }, disabled && { opacity: 0.5 }]}>
      <Text style={[styles.btnText, { color: fg }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function Field({ label, value, onChangeText, placeholder, keyboardType, secure, multiline }: {
  label: string; value: string; onChangeText: (t: string) => void; placeholder?: string;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad'; secure?: boolean; multiline?: boolean;
}) {
  return (
    <View style={{ marginBottom: 12 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        style={[styles.field, multiline && { height: 70, textAlignVertical: 'top' }]}
        value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor={C.faint}
        keyboardType={keyboardType || 'default'} secureTextEntry={secure} multiline={multiline} autoCapitalize="none"
      />
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator size="large" color={C.brand} />
    </View>
  );
}

export function Empty({ title, hint }: { title: string; hint?: string }) {
  return (
    <View style={{ alignItems: 'center', paddingVertical: 48 }}>
      <Text style={{ fontSize: 40 }}>📭</Text>
      <Text style={[styles.fieldLabel, { fontSize: 15, marginTop: 8 }]}>{title}</Text>
      {hint ? <Text style={{ color: C.faint, fontSize: 13 }}>{hint}</Text> : null}
    </View>
  );
}

export function ErrorNote({ msg }: { msg: string | null }) {
  if (!msg) return null;
  return (
    <View style={{ backgroundColor: C.roseBg, borderRadius: 10, padding: 10, marginBottom: 10 }}>
      <Text style={{ color: C.rose, fontSize: 13 }}>{msg}</Text>
    </View>
  );
}

export function ScreenTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.screenTitle}>{title}</Text>
      {subtitle ? <Text style={{ color: C.sub, fontSize: 13 }}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: C.border },
  badge: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3, alignSelf: 'flex-start' },
  badgeText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.4 },
  btn: { borderRadius: 12, paddingVertical: 12, paddingHorizontal: 16, alignItems: 'center', borderWidth: 1, marginBottom: 8 },
  btnText: { fontSize: 15, fontWeight: '600' },
  fieldLabel: { color: C.sub, fontSize: 13, fontWeight: '600', marginBottom: 5 },
  field: { borderWidth: 1, borderColor: C.border, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: C.text, backgroundColor: '#fff' },
  screenTitle: { fontSize: 24, fontWeight: '800', color: C.text },
});
