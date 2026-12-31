import React, { useState } from 'react';
import { Modal, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { api, money } from '../api';
import { Btn, Card, Empty, ErrorNote, Field, Loading, ScreenTitle } from '../components';
import { C } from '../theme';
import { useFocusFetch } from '../useFocusFetch';

type Product = { id: number; name: string; sku: string | null; barcode: string | null; price: number; cost: number; stock: number; location_id: number | null; location_name: string | null };
type Location = { id: number; name: string; description: string | null; product_count: number; stock_units: number };

export default function Products() {
  const { data, loading, reload, refreshing } = useFocusFetch<Product[]>('/api/products');
  const [q, setQ] = useState('');
  const [scanOpen, setScanOpen] = useState(false);
  const [form, setForm] = useState<{ id?: number; name: string; sku: string; barcode: string; price: string; stock: string; location_id: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [permission, requestPermission] = useCameraPermissions();

  if (loading) return <Loading />;
  const filtered = (data || []).filter((p) => !q || [p.name, p.sku, p.barcode].some((v) => (v || '').toLowerCase().includes(q.toLowerCase())));

  function openNew(barcode = '') {
    setForm({ name: '', sku: '', barcode, price: '0', stock: '0', location_id: '' });
  }
  function openEdit(p: Product) {
    setForm({ id: p.id, name: p.name, sku: p.sku || '', barcode: p.barcode || '', price: String(p.price), stock: String(p.stock), location_id: p.location_id ? String(p.location_id) : '' });
  }

  async function onScanned(code: string) {
    setScanOpen(false);
    const existing = (data || []).find((p) => p.barcode === code);
    if (existing) openEdit(existing);
    else openNew(code);
  }

  async function save() {
    if (!form) return;
    try {
      const body = { name: form.name, sku: form.sku, barcode: form.barcode, price: Number(form.price), stock: Number(form.stock), location_id: form.location_id ? Number(form.location_id) : null };
      if (!body.name.trim()) throw new Error('Product name is required');
      if (form.id) await api('PUT', `/api/products/${form.id}`, body);
      else await api('POST', '/api/products', body);
      setForm(null); reload();
    } catch (e) { setError((e as Error).message); }
  }

  return (
    <View style={{ flex: 1 }}>
      <View style={{ padding: 16, paddingBottom: 8 }}>
        <ScreenTitle title="Products" subtitle={`${data?.length || 0} in catalogue`} />
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 8 }}>
          <View style={{ flex: 1 }}>
            <Field label="" value={q} onChangeText={setQ} placeholder="Search name / SKU / barcode…" />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Btn label="📷 Scan barcode" variant="secondary" onPress={async () => { if (permission?.granted) setScanOpen(true); else { const r = await requestPermission(); if (r.granted) setScanOpen(true); else setError('Camera permission denied'); } }} />
          </View>
          <View style={{ flex: 1 }}>
            <Btn label="＋ Add product" onPress={() => openNew()} />
          </View>
        </View>
        <ErrorNote msg={error} />
      </View>

      <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />} contentContainerStyle={{ padding: 16, paddingTop: 0 }}>
        {filtered.length === 0 ? <Empty title="No products found" hint="Add products or scan a barcode" /> : filtered.map((p) => (
          <TouchableOpacity key={p.id} onPress={() => openEdit(p)}>
            <Card>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: '700', color: C.text, fontSize: 15 }}>{p.name}</Text>
                  <Text style={{ color: C.faint, fontSize: 12 }}>SKU {p.sku || '—'} · {p.barcode || 'no barcode'}</Text>
                  <Text style={{ color: C.faint, fontSize: 12, marginTop: 2 }}>📍 {p.location_name || 'No location'}</Text>
                </View>
                <View style={{ alignItems: 'flex-end', gap: 4 }}>
                  <Text style={{ fontWeight: '800', color: C.brand }}>{money(p.price)}</Text>
                  <View style={[styles.stockPill, { backgroundColor: p.stock <= 50 ? C.roseBg : p.stock <= 100 ? C.amberBg : C.greenBg }]}>
                    <Text style={{ fontSize: 11, fontWeight: '700', color: p.stock <= 50 ? C.rose : p.stock <= 100 ? C.amber : C.green }}>{p.stock} in stock</Text>
                  </View>
                </View>
              </View>
            </Card>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Modal visible={scanOpen} animationType="slide">
        <View style={{ flex: 1 }}>
          <CameraView
            style={{ flex: 1 }}
            facing="back"
            barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39', 'qr'] }}
            onBarcodeScanned={({ data: code }) => onScanned(code)}
          />
          <View style={{ position: 'absolute', top: 50, left: 20, right: 20 }}>
            <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center', textShadowColor: '#000', textShadowRadius: 4 }}>Point at a barcode</Text>
          </View>
          <View style={{ position: 'absolute', bottom: 30, left: 20, right: 20 }}>
            <Btn label="Close scanner" variant="secondary" onPress={() => setScanOpen(false)} />
          </View>
        </View>
      </Modal>

      <Modal visible={!!form} transparent animationType="slide">
        <View style={styles.modalWrap}>
          <ScrollView style={styles.modalCard}>
            <Text style={{ fontWeight: '800', fontSize: 17, color: C.text, marginBottom: 12 }}>{form?.id ? 'Edit product' : 'Add product'}</Text>
            <Field label="Name *" value={form?.name || ''} onChangeText={(t) => setForm({ ...form!, name: t })} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}><Field label="SKU" value={form?.sku || ''} onChangeText={(t) => setForm({ ...form!, sku: t })} /></View>
              <View style={{ flex: 1 }}><Field label="Barcode" value={form?.barcode || ''} onChangeText={(t) => setForm({ ...form!, barcode: t })} /></View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <View style={{ flex: 1 }}><Field label="Price (Rs)" value={form?.price || '0'} onChangeText={(t) => setForm({ ...form!, price: t })} keyboardType="numeric" /></View>
              <View style={{ flex: 1 }}><Field label="Stock" value={form?.stock || '0'} onChangeText={(t) => setForm({ ...form!, stock: t })} keyboardType="numeric" /></View>
            </View>
            <Btn label="Save product" onPress={save} />
            <Btn label="Close" variant="secondary" onPress={() => { setForm(null); setError(null); }} />
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

export function Locations() {
  const { data, loading, reload, refreshing } = useFocusFetch<Location[]>('/api/locations');
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [error, setError] = useState<string | null>(null);

  async function add() {
    try {
      if (!name.trim()) throw new Error('Location name is required');
      await api('POST', '/api/locations', { name, description: desc });
      setName(''); setDesc(''); reload();
    } catch (e) { setError((e as Error).message); }
  }

  if (loading) return <Loading />;
  return (
    <ScrollView refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} />} contentContainerStyle={{ padding: 16 }}>
      <ScreenTitle title="Stock Locations" subtitle="Warehouses, bays and shelves" />
      <Card>
        <ErrorNote msg={error} />
        <Field label="New location name" value={name} onChangeText={setName} placeholder='e.g. "B1"' />
        <Field label="Description" value={desc} onChangeText={setDesc} placeholder="Optional" />
        <Btn label="＋ Add location" onPress={add} />
      </Card>
      {!data || data.length === 0 ? <Empty title="No locations yet" /> : data.map((l) => (
        <Card key={l.id}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Text style={{ fontSize: 26 }}>🏬</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.text, fontSize: 15 }}>{l.name}</Text>
              <Text style={{ color: C.faint, fontSize: 12 }}>{l.description || 'No description'}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={{ color: C.sub, fontSize: 12 }}>{l.product_count} products</Text>
              <Text style={{ color: C.sub, fontSize: 12 }}>{l.stock_units} units</Text>
            </View>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  stockPill: { borderRadius: 999, paddingHorizontal: 8, paddingVertical: 3 },
  modalWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(15,23,42,0.5)' },
  modalCard: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 20, maxHeight: '80%' },
});
