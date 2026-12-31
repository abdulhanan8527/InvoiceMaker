import React, { useEffect, useState } from 'react';
import { Platform, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { clearSession, loadSession, setMemorySession, type Session } from './src/api';
import Auth from './src/screens/Auth';
import Dashboard from './src/screens/Dashboard';
import Invoices, { InvoiceDetail, NewInvoice } from './src/screens/Invoices';
import Products, { Locations } from './src/screens/Products';
import Customers, { Payments } from './src/screens/Customers';
import Admin from './src/screens/Admin';
import More from './src/screens/More';
import { C } from './src/theme';

type Tab = 'home' | 'invoices' | 'products' | 'customers' | 'more';
type Route =
  | { name: 'tabs' }
  | { name: 'invoiceDetail'; id: number }
  | { name: 'newInvoice' }
  | { name: 'locations' }
  | { name: 'payments' };

const BUSINESS_TABS: Array<{ id: Tab; icon: string; label: string }> = [
  { id: 'home', icon: '📊', label: 'Home' },
  { id: 'invoices', icon: '🧾', label: 'Invoices' },
  { id: 'products', icon: '📦', label: 'Products' },
  { id: 'customers', icon: '👥', label: 'Customers' },
  { id: 'more', icon: '⚙️', label: 'More' },
];

export default function App() {
  const [bootstrapping, setBootstrapping] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [tab, setTab] = useState<Tab>('home');
  const [route, setRoute] = useState<Route>({ name: 'tabs' });

  useEffect(() => {
    (async () => {
      const s = await loadSession();
      if (s) { setMemorySession(s); setSession(s); }
      setBootstrapping(false);
    })();
  }, []);

  async function logout() {
    setMemorySession(null);
    await clearSession();
    setSession(null);
    setRoute({ name: 'tabs' });
    setTab('home');
  }

  function openInvoice(id: number) {
    setRoute({ name: 'invoiceDetail', id });
  }

  function switchTab(t: Tab) {
    setTab(t);
    setRoute({ name: 'tabs' });
  }

  const isAdmin = session?.role === 'platform_admin';

  function renderContent() {
    if (!session) return <Auth onLogin={setSession} />;
    if (route.name === 'invoiceDetail') return <InvoiceDetail id={route.id} onBack={() => setRoute({ name: 'tabs' })} onLoggedOut={logout} />;
    if (route.name === 'newInvoice') return <NewInvoice onBack={() => setRoute({ name: 'tabs' })} onCreated={(id) => { setTab('invoices'); openInvoice(id); }} />;
    if (route.name === 'locations') return <Locations />;
    if (route.name === 'payments') return <Payments onOpenInvoice={openInvoice} />;

    if (isAdmin) {
      return tab === 'more' ? <More session={session} onLogout={logout} onOpenLocations={() => setRoute({ name: 'locations' })} onOpenPayments={() => setRoute({ name: 'payments' })} /> : <Admin />;
    }

    switch (tab) {
      case 'home': return <Dashboard onOpenInvoice={openInvoice} />;
      case 'invoices':
        return (
          <View style={{ flex: 1 }}>
            <Invoices onOpen={openInvoice} />
            <View style={{ position: 'absolute', right: 18, bottom: 18 }}>
              <FloatingBtn onPress={() => setRoute({ name: 'newInvoice' })} />
            </View>
          </View>
        );
      case 'products': return <Products />;
      case 'customers': return <Customers />;
      case 'more': return <More session={session} onLogout={logout} onOpenLocations={() => setRoute({ name: 'locations' })} onOpenPayments={() => setRoute({ name: 'payments' })} />;
    }
  }

  if (bootstrapping) {
    return (
      <View style={{ flex: 1, backgroundColor: C.brandLight, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 40, fontWeight: '800', color: C.brand }}>Amazing-B</Text>
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1, backgroundColor: C.bg }} edges={['top', 'left', 'right']}>
        <StatusBar barStyle="dark-content" />
        <View style={{ flex: 1 }}>{renderContent()}</View>
        {session && route.name === 'tabs' && (
          <View style={styles.tabBar}>
            {(isAdmin ? [{ id: 'home' as Tab, icon: '🛠', label: 'Console' }, { id: 'more' as Tab, icon: '⚙️', label: 'More' }] : BUSINESS_TABS).map((t) => (
              <View key={t.id} style={{ flex: 1 }}>
                <TabButton icon={t.icon} label={t.label} active={tab === t.id} onPress={() => switchTab(t.id)} />
              </View>
            ))}
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function TabButton({ icon, label, active, onPress }: { icon: string; label: string; active: boolean; onPress: () => void }) {
  return (
    <Text onPress={onPress} style={{ textAlign: 'center' }}>
      <Text style={{ fontSize: 20 }}>{icon}{'\n'}</Text>
      <Text style={{ fontSize: 10, fontWeight: '700', color: active ? C.brand : C.faint }}>{label}</Text>
    </Text>
  );
}

function FloatingBtn({ onPress }: { onPress: () => void }) {
  return (
    <Text onPress={onPress} style={styles.fab}>＋</Text>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderColor: C.border,
    paddingVertical: Platform.OS === 'ios' ? 8 : 10, paddingHorizontal: 6,
  },
  fab: {
    backgroundColor: C.brand, color: '#fff', fontSize: 26, fontWeight: '700', width: 56, height: 56,
    borderRadius: 28, textAlign: 'center', lineHeight: 56, overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.25, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
      default: { elevation: 5 },
    }),
  },
});
