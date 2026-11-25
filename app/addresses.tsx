import C from '@/constants/colors';
import { useStore } from '@/store/StoreContext';
import * as Haptics from 'expo-haptics';
import * as Location from 'expo-location';
import { router, Stack } from 'expo-router';
import { AlertCircle, ArrowLeft, Check, Compass, Crosshair, MapPin, Plus, RefreshCw, X } from 'lucide-react-native';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
export default function AddressesScreen() {
  const { addresses, addressesLoading, addressesError, selectedAddressId, selectAddress, addAddress, refreshAddresses } = useStore();
  const insets = useSafeAreaInsets();
  const [adding, setAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [resolvingLocation, setResolvingLocation] = useState(false);
  const locationRequest = useRef(0);
  const [form, setForm] = useState({ city: '', state: '', pincode: '', flatnumber: '', latitude: '', longitude: '' });
  const [error, setError] = useState('');

  const locateCurrentPosition = async () => {
    const requestId = ++locationRequest.current;
    setError('');
    setResolvingLocation(true);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== Location.PermissionStatus.GRANTED) {
        setError('Allow location access to auto-fill your address.');
        return;
      }

      const current = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude, longitude } = current.coords;
      setForm(formState => ({
        ...formState,
        latitude: latitude.toFixed(6),
        longitude: longitude.toFixed(6),
        city: '',
        state: '',
        pincode: '',
      }));

      const [place] = await Location.reverseGeocodeAsync({ latitude, longitude });
      if (requestId !== locationRequest.current) return;
      if (!place) {
        setError('Could not find an address for your current location. Enter the city, state, and pincode manually.');
        return;
      }
      setForm(formState => ({
        ...formState,
        city: place.city || place.subregion || place.district || '',
        state: place.region || '',
        pincode: place.postalCode || '',
      }));
    } catch (cause) {
      if (requestId !== locationRequest.current) return;
      setError(cause instanceof Error
        ? `Could not get your current location: ${cause.message}`
        : 'Could not get your current location. Please try again or enter the address manually.');
    } finally {
      if (requestId === locationRequest.current) setResolvingLocation(false);
    }
  };

  const save = async () => {
    const latitude = Number(form.latitude);
    const longitude = Number(form.longitude);
    const flatnumber = Number(form.flatnumber);
    if (!form.flatnumber.trim() || !form.latitude.trim() || !form.longitude.trim() || !form.city.trim() || !form.state.trim() || !/^\d{6}$/.test(form.pincode) || !Number.isFinite(flatnumber) || !Number.isFinite(latitude) || !Number.isFinite(longitude) || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      setError('Enter a flat number, city, state, 6-digit pincode, and valid coordinates.');
      return;
    }
    setError('');
    setSaving(true);
    try {
      await addAddress({ city: form.city.trim(), state: form.state.trim(), pincode: form.pincode, flatnumber, latitude, longitude });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      setForm({ city: '', state: '', pincode: '', flatnumber: '', latitude: '', longitude: '' });
      setAdding(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save this address.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={[styles.header, { paddingTop: insets.top + 10 }]}>
        <TouchableOpacity style={styles.back} onPress={() => router.back()} activeOpacity={0.7}>
          <ArrowLeft size={21} color={C.ink} strokeWidth={2.2} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Delivery address</Text>
          <Text style={styles.sub}>Choose or add a delivery location</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 28 }]} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.sectionHeading}>
          <View>
            <Text style={styles.eyebrow}>SAVED LOCATIONS</Text>
            <Text style={styles.sectionTitle}>Your addresses</Text>
          </View>
          {addresses.length > 0 ? <Text style={styles.count}>{addresses.length} saved</Text> : null}
        </View>

        {addressesLoading && addresses.length === 0 ? <View style={styles.loading}><ActivityIndicator color={C.primary} /><Text style={styles.loadingText}>Loading saved addresses</Text></View> : null}
        {addressesError ? (
          <View style={styles.loadError}>
            <AlertCircle size={17} color={C.danger} />
            <Text style={styles.error}>{addressesError}</Text>
            <TouchableOpacity onPress={() => { void refreshAddresses().catch(() => {}); }} style={styles.retry} activeOpacity={0.7}>
              <RefreshCw size={14} color={C.primary} /><Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        ) : null}
        {addresses.map(a => {
          const selected = a.id === selectedAddressId;
          return (
            <TouchableOpacity
              key={a.id}
              style={[styles.card, selected && styles.cardSelected]}
              activeOpacity={0.8}
              onPress={() => { Haptics.selectionAsync().catch(() => {}); selectAddress(a.id); }}
            >
              <View style={[styles.addressIcon, selected && styles.addressIconSelected]}>
                <MapPin size={18} color={selected ? C.primary : C.sub} strokeWidth={2} />
              </View>
              <View style={styles.addressBody}>
                <View style={styles.addressTop}>
                  <Text style={styles.cardName} numberOfLines={1}>{a.name}</Text>
                  {selected ? <View style={styles.selectedChip}><Text style={styles.selectedChipText}>SELECTED</Text></View> : null}
                </View>
                <Text style={styles.cardLine} numberOfLines={2}>{a.line} · {a.area}</Text>
                <Text style={styles.cardMeta}>{a.pincode}{a.phone ? `  ·  +91 ${a.phone}` : ''}</Text>
              </View>
              <View style={[styles.radio, selected && styles.radioActive]}>
                {selected ? <Check size={12} color="#fff" strokeWidth={3} /> : null}
              </View>
            </TouchableOpacity>
          );
        })}

        {!addressesLoading && addresses.length === 0 && !addressesError ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}><MapPin size={24} color={C.primary} strokeWidth={1.8} /></View>
            <Text style={styles.emptyTitle}>No saved addresses</Text>
            <Text style={styles.emptySub}>Add a delivery location to continue with your order.</Text>
          </View>
        ) : null}

        {/* Add new */}
        {adding ? (
          <View style={styles.formCard}>
            <View style={styles.formHead}>
              <View>
                <Text style={styles.formEyebrow}>NEW LOCATION</Text>
                <Text style={styles.formTitle}>Address details</Text>
              </View>
              <TouchableOpacity style={styles.closeButton} onPress={() => { setAdding(false); setError(''); }} hitSlop={8} accessibilityLabel="Close address form">
                <X size={17} color={C.faint} strokeWidth={2.4} />
              </TouchableOpacity>
            </View>
            <View style={styles.fieldRow}>
              <Field label="Flat / house no." placeholder="e.g. 12" value={form.flatnumber} onChange={v => setForm(f => ({ ...f, flatnumber: v.replace(/\D/g, '') }))} keyboard="number-pad" />
              <Field label="Pincode" placeholder="6 digits" value={form.pincode} onChange={v => setForm(f => ({ ...f, pincode: v.replace(/\D/g, '').slice(0, 6) }))} keyboard="number-pad" />
            </View>
            <Field label="City" placeholder="Your city" value={form.city} onChange={v => setForm(f => ({ ...f, city: v }))} autoCapitalize="words" />
            <Field label="State" placeholder="Your state" value={form.state} onChange={v => setForm(f => ({ ...f, state: v }))} autoCapitalize="words" />
            <View style={styles.coordinateHead}>
              <View style={styles.coordinateIcon}><Compass size={15} color={C.blue} strokeWidth={2} /></View>
              <View style={{ flex: 1 }}>
                <Text style={styles.coordinateTitle}>Delivery coordinates</Text>
                <Text style={styles.coordinateHint}>Used to check service availability</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.locationButton}
              onPress={() => { void locateCurrentPosition(); }}
              disabled={resolvingLocation}
              activeOpacity={0.8}
            >
              <View style={styles.locationIcon}>
                {resolvingLocation
                  ? <ActivityIndicator size="small" color={C.primary} />
                  : <Crosshair size={17} color={C.primary} strokeWidth={2.2} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.locationButtonText}>{resolvingLocation ? 'Getting current location…' : 'Use current location'}</Text>
                <Text style={styles.locationButtonHint}>Auto-fill city, state, pincode and coordinates</Text>
              </View>
            </TouchableOpacity>
            {resolvingLocation ? (
              <View style={styles.locationStatus}>
                <Text style={styles.locationStatusText}>Reading your GPS coordinates and finding the address…</Text>
              </View>
            ) : null}
            <View style={styles.fieldRow}>
              <Field label="Latitude" placeholder="e.g. 18.5204" value={form.latitude} onChange={v => setForm(f => ({ ...f, latitude: v }))} keyboard="decimal-pad" />
              <Field label="Longitude" placeholder="e.g. 73.8567" value={form.longitude} onChange={v => setForm(f => ({ ...f, longitude: v }))} keyboard="decimal-pad" />
            </View>
            {error ? <View style={styles.formError}><AlertCircle size={15} color={C.danger} /><Text style={styles.error}>{error}</Text></View> : null}
            <TouchableOpacity style={[styles.saveBtn, saving && styles.buttonBusy]} onPress={save} disabled={saving} activeOpacity={0.85}>
              {saving ? <ActivityIndicator color="#fff" size="small" /> : <><Check size={17} color="#fff" strokeWidth={2.4} /><Text style={styles.saveText}>Save address</Text></>}
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity style={styles.addBtn} onPress={() => setAdding(true)} activeOpacity={0.75}>
            <View style={styles.addIcon}><Plus size={17} color={C.primary} strokeWidth={2.4} /></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.addText}>Add a new address</Text>
              <Text style={styles.addSub}>Enter a location for delivery</Text>
            </View>
            <Plus size={16} color={C.primary} strokeWidth={2.2} />
          </TouchableOpacity>
        )}

        <View style={styles.note}>
          <Compass size={14} color={C.sub} strokeWidth={2} />
          <Text style={styles.noteText}>Coordinates help confirm that delivery is available at this location.</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function Field({ label, placeholder, value, onChange, keyboard, autoCapitalize = 'none' }: {
  label: string; placeholder: string; value: string; onChange: (v: string) => void; keyboard?: 'phone-pad' | 'number-pad' | 'decimal-pad'; autoCapitalize?: 'none' | 'words';
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput style={styles.input} placeholder={placeholder} placeholderTextColor={C.faint} value={value} onChangeText={onChange} keyboardType={keyboard} autoCapitalize={autoCapitalize} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: C.line, backgroundColor: '#fff' },
  back: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 19, fontWeight: '900', color: C.ink },
  sub: { fontSize: 12, color: C.sub, marginTop: 3 },
  content: { paddingHorizontal: 18, paddingTop: 22 },
  sectionHeading: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 14 },
  eyebrow: { fontSize: 10, fontWeight: '800', color: C.primary, letterSpacing: 0.7 },
  sectionTitle: { fontSize: 19, fontWeight: '900', color: C.ink, marginTop: 4 },
  count: { color: C.sub, fontSize: 11, fontWeight: '700', paddingBottom: 3 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', padding: 14, borderRadius: 12, borderWidth: 1, borderColor: C.line, marginBottom: 10 },
  cardSelected: { borderColor: C.primary, backgroundColor: '#F5FBF7' },
  addressIcon: { width: 42, height: 42, borderRadius: 11, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  addressIconSelected: { backgroundColor: C.primarySoft },
  addressBody: { flex: 1, minWidth: 0 },
  addressTop: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  cardName: { flexShrink: 1, fontSize: 14, fontWeight: '800', color: C.ink },
  selectedChip: { backgroundColor: C.primarySoft, paddingHorizontal: 6, paddingVertical: 3, borderRadius: 4 },
  selectedChipText: { fontSize: 8, fontWeight: '900', color: C.primary },
  cardLine: { fontSize: 12, color: C.sub, marginTop: 5, lineHeight: 17 },
  cardMeta: { fontSize: 10.5, color: C.faint, marginTop: 4, fontWeight: '600' },
  radio: { width: 21, height: 21, borderRadius: 11, borderWidth: 1.5, borderColor: '#C8CEC8', alignItems: 'center', justifyContent: 'center' },
  radioActive: { backgroundColor: C.primary, borderColor: C.primary },
  loading: { alignItems: 'center', gap: 9, paddingVertical: 28 },
  loadingText: { fontSize: 12, color: C.sub, fontWeight: '600' },
  loadError: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, backgroundColor: C.dangerSoft, borderRadius: 8, marginBottom: 12 },
  retry: { flexDirection: 'row', alignItems: 'center', gap: 5, marginLeft: 'auto' },
  retryText: { fontSize: 11, fontWeight: '800', color: C.primary },
  error: { flex: 1, color: C.danger, fontSize: 11.5, fontWeight: '600', lineHeight: 16 },
  emptyState: { alignItems: 'center', paddingVertical: 27, paddingHorizontal: 26, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, marginBottom: 12 },
  emptyIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 11 },
  emptyTitle: { fontSize: 14, color: C.ink, fontWeight: '800' },
  emptySub: { fontSize: 12, color: C.sub, textAlign: 'center', lineHeight: 18, marginTop: 5 },
  addBtn: { flexDirection: 'row', alignItems: 'center', gap: 11, padding: 13, marginTop: 3, borderWidth: 1, borderColor: C.line, backgroundColor: '#fff', borderRadius: 12 },
  addIcon: { width: 36, height: 36, backgroundColor: C.primarySoft, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  addText: { fontSize: 13, fontWeight: '800', color: C.ink },
  addSub: { fontSize: 10.5, color: C.sub, marginTop: 2 },
  formCard: { padding: 15, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, marginTop: 3 },
  formHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  formEyebrow: { fontSize: 9, fontWeight: '800', color: C.primary, letterSpacing: 0.6 },
  formTitle: { fontSize: 16, fontWeight: '900', color: C.ink, marginTop: 3 },
  closeButton: { width: 34, height: 34, borderRadius: 10, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'center' },
  fieldRow: { flexDirection: 'row', gap: 11 },
  field: { flex: 1, minWidth: 0, marginBottom: 12 },
  fieldLabel: { color: C.ink, fontSize: 11, fontWeight: '700', marginBottom: 6 },
  input: { height: 46, backgroundColor: '#FBFCFA', borderRadius: 8, paddingHorizontal: 12, fontSize: 13, fontWeight: '600', color: C.ink, borderWidth: 1, borderColor: C.line },
  coordinateHead: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingVertical: 11, marginTop: 3, marginBottom: 7, borderTopWidth: 1, borderTopColor: C.line },
  coordinateIcon: { width: 30, height: 30, borderRadius: 8, backgroundColor: C.blueSoft, alignItems: 'center', justifyContent: 'center' },
  coordinateTitle: { color: C.ink, fontSize: 11.5, fontWeight: '800' },
  coordinateHint: { color: C.sub, fontSize: 10, marginTop: 2 },
  locationButton: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: C.primarySoft, borderRadius: 10, padding: 11, marginBottom: 10 },
  locationIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  locationButtonText: { color: C.primary, fontSize: 12, fontWeight: '800' },
  locationButtonHint: { color: C.sub, fontSize: 10, marginTop: 3 },
  locationStatus: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  locationStatusText: { color: C.sub, fontSize: 10.5, fontWeight: '600' },
  formError: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 3 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: C.primary, borderRadius: 9, minHeight: 48, marginTop: 10 },
  buttonBusy: { opacity: 0.7 },
  saveText: { color: '#fff', fontWeight: '800', fontSize: 13 },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 18, paddingHorizontal: 2 },
  noteText: { fontSize: 10.5, color: C.sub, flex: 1, lineHeight: 15 },
});
