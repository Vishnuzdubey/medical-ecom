import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Stack } from 'expo-router';
import { ArrowLeft, MapPin, Plus, Trash2, Check, X, Home, Briefcase, Building2 } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import type { Address } from '@/types';

const LABELS: { id: Address['label']; icon: typeof Home }[] = [
  { id: 'Home', icon: Home },
  { id: 'Work', icon: Briefcase },
  { id: 'Other', icon: Building2 },
];

export default function AddressesScreen() {
  const { addresses, selectedAddressId, selectAddress, deleteAddress, addAddress } = useStore();
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ name: '', phone: '', line: '', area: '', pincode: '' });
  const [label, setLabel] = useState<Address['label']>('Home');
  const [error, setError] = useState('');

  const save = () => {
    if (!form.name.trim() || !form.line.trim() || !form.area.trim() || form.pincode.length !== 6) {
      setError('Please fill all fields (pincode must be 6 digits)');
      return;
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    addAddress({ ...form, label });
    setForm({ name: '', phone: '', line: '', area: '', pincode: '' });
    setAdding(false);
    setError('');
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Addresses</Text>
          <Text style={styles.sub}>Where should we deliver?</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {addresses.map(a => {
          const selected = a.id === selectedAddressId;
          return (
            <TouchableOpacity
              key={a.id}
              style={[styles.card, selected && styles.cardSelected]}
              activeOpacity={0.8}
              onPress={() => { Haptics.selectionAsync().catch(() => {}); selectAddress(a.id); }}
            >
              <View style={[styles.radio, selected && styles.radioActive]}>
                {selected && <Check size={12} color="#fff" strokeWidth={3.2} />}
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                  <Text style={styles.cardName}>{a.name}</Text>
                  <View style={styles.labelChip}><Text style={styles.labelChipText}>{a.label}</Text></View>
                </View>
                <Text style={styles.cardLine} numberOfLines={2}>{a.line}, {a.area} — {a.pincode}</Text>
                <Text style={styles.cardPhone}>+91 {a.phone}</Text>
              </View>
              {addresses.length > 1 && (
                <TouchableOpacity onPress={() => deleteAddress(a.id)} hitSlop={8} activeOpacity={0.6}>
                  <Trash2 size={15} color={C.faint} strokeWidth={2} />
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          );
        })}

        {/* Add new */}
        {adding ? (
          <View style={[styles.card, { borderColor: C.primary, borderWidth: 1.4 }]}>
            <View style={styles.formHead}>
              <Text style={styles.formTitle}>New Address</Text>
              <TouchableOpacity onPress={() => { setAdding(false); setError(''); }} hitSlop={8}>
                <X size={17} color={C.faint} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>
            <View style={styles.fieldRow}>
              <Field placeholder="Full name" value={form.name} onChange={v => setForm(f => ({ ...f, name: v }))} />
              <Field placeholder="Phone" value={form.phone} onChange={v => setForm(f => ({ ...f, phone: v.replace(/\D/g, '').slice(0, 10) }))} keyboard="phone-pad" half />
            </View>
            <Field placeholder="House / flat / street" value={form.line} onChange={v => setForm(f => ({ ...f, line: v }))} />
            <Field placeholder="Area, locality" value={form.area} onChange={v => setForm(f => ({ ...f, area: v }))} />
            <Field placeholder="Pincode" value={form.pincode} onChange={v => setForm(f => ({ ...f, pincode: v.replace(/\D/g, '').slice(0, 6) }))} keyboard="number-pad" />
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              {LABELS.map(l => (
                <TouchableOpacity key={l.id} style={[styles.labelPick, label === l.id && styles.labelPickActive]} onPress={() => setLabel(l.id)} activeOpacity={0.7}>
                  <l.icon size={13} color={label === l.id ? C.primary : C.sub} strokeWidth={2.1} />
                  <Text style={[styles.labelPickText, label === l.id && { color: C.primary }]}>{l.id}</Text>
                </TouchableOpacity>
              ))}
            </View>
            {error ? <Text style={styles.error}>{error}</Text> : null}
            <TouchableOpacity style={styles.saveBtn} onPress={save} activeOpacity={0.85}>
              <Text style={styles.saveText}>Save Address</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.addBtn} onPress={() => setAdding(true)} activeOpacity={0.7}>
            <Plus size={15} color={C.primary} strokeWidth={2.6} />
            <Text style={styles.addText}>Add New Address</Text>
          </TouchableOpacity>
        )}

        <View style={styles.note}>
          <MapPin size={13} color={C.sub} strokeWidth={2.1} />
          <Text style={styles.noteText}>Deliveries are currently available in Bengaluru only.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Field({ placeholder, value, onChange, keyboard, half }: {
  placeholder: string; value: string; onChange: (v: string) => void; keyboard?: 'phone-pad' | 'number-pad'; half?: boolean;
}) {
  return (
    <TextInput
      style={[styles.input, half && { flex: 1 }]}
      placeholder={placeholder}
      placeholderTextColor={C.faint}
      value={value}
      onChangeText={onChange}
      keyboardType={keyboard}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingBottom: 12 },
  back: { width: 40, height: 40, borderRadius: 13, backgroundColor: '#fff', borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink, letterSpacing: -0.3 },
  sub: { fontSize: 11.5, color: C.sub, marginTop: 1 },
  card: { backgroundColor: '#fff', borderRadius: 16, padding: 14, flexDirection: 'row', gap: 12, borderWidth: 1, borderColor: C.line, marginBottom: 11 },
  cardSelected: { borderColor: C.primary, borderWidth: 1.4 },
  radio: { width: 20, height: 20, borderRadius: 10, borderWidth: 2, borderColor: '#CFC9BC', alignItems: 'center', justifyContent: 'center', marginTop: 2 },
  radioActive: { backgroundColor: C.primary, borderColor: C.primary },
  cardName: { fontSize: 14, fontWeight: '800', color: C.ink },
  labelChip: { backgroundColor: C.primarySoft, borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  labelChipText: { fontSize: 9, fontWeight: '800', color: C.primary, letterSpacing: 0.5 },
  cardLine: { fontSize: 12, color: C.sub, marginTop: 4, lineHeight: 17 },
  cardPhone: { fontSize: 11.5, color: C.faint, marginTop: 3, fontWeight: '600' },
  addBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    paddingVertical: 14, borderRadius: 14, borderWidth: 1.4, borderStyle: 'dashed', borderColor: '#C9C4B8',
  },
  addText: { fontSize: 13.5, fontWeight: '800', color: C.primary },
  formHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  formTitle: { fontSize: 14.5, fontWeight: '800', color: C.ink },
  fieldRow: { flexDirection: 'row', gap: 9 },
  input: {
    backgroundColor: C.bg, borderRadius: 12, paddingHorizontal: 13, height: 46, fontSize: 13.5,
    fontWeight: '600', color: C.ink, borderWidth: 1, borderColor: C.line, marginBottom: 9, flex: 1,
  },
  labelPick: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: C.bg, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999, borderWidth: 1, borderColor: C.line },
  labelPickActive: { backgroundColor: C.primarySoft, borderColor: C.primary },
  labelPickText: { fontSize: 12, fontWeight: '700', color: C.sub },
  error: { color: C.danger, fontSize: 12, fontWeight: '600', marginTop: 4 },
  saveBtn: { backgroundColor: C.primary, borderRadius: 13, paddingVertical: 13, alignItems: 'center', marginTop: 8 },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 13.5 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 16, paddingHorizontal: 6 },
  noteText: { fontSize: 11.5, color: C.sub, flex: 1, fontWeight: '600' },
});
