import { useCallback, useState } from 'react';
import {
  View, Text, TextInput, Pressable, FlatList, Switch, StyleSheet, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api, errMsg } from '../../lib/api';

type Item = {
  id: number;
  name: string;
  category: 'kopi' | 'non-kopi' | 'makanan';
  price: number;
  image_url: string | null;
  is_available: number | boolean;
};

const CATS = ['kopi', 'non-kopi', 'makanan'] as const;

export default function KelolaMenu() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);

  const [editId, setEditId] = useState<number | null>(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState<(typeof CATS)[number]>('kopi');
  const [price, setPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [available, setAvailable] = useState(true);

  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const load = async () => {
    try {
      const r = await api.get('/menu');
      setItems(r.data);
    } catch (e) {
      setError(errMsg(e));
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [])
  );

  const resetForm = () => {
    setEditId(null);
    setName('');
    setCategory('kopi');
    setPrice('');
    setImageUrl('');
    setAvailable(true);
  };

  const startEdit = (it: Item) => {
    setEditId(it.id);
    setName(it.name);
    setCategory(it.category);
    setPrice(String(it.price));
    setImageUrl(it.image_url ?? '');
    setAvailable(!!it.is_available);
    setError('');
    setInfo('');
    setConfirmId(null);
  };

  const save = async () => {
    setError('');
    setInfo('');
    const p = Number(price);
    if (!name.trim()) return setError('Nama menu wajib diisi');
    if (!price || isNaN(p) || p <= 0) return setError('Harga harus berupa angka lebih dari 0');
    setBusy(true);
    const body = {
      name: name.trim(),
      category,
      price: p,
      image_url: imageUrl.trim() || null,
      is_available: available,
    };
    try {
      if (editId) {
        await api.put(`/menu/${editId}`, body);
        setInfo('Menu berhasil diperbarui');
      } else {
        await api.post('/menu', body);
        setInfo('Menu berhasil ditambahkan');
      }
      resetForm();
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
    setBusy(false);
  };

  const remove = async (id: number) => {
    setError('');
    setInfo('');
    try {
      await api.delete(`/menu/${id}`);
      setConfirmId(null);
      if (editId === id) resetForm();
      setInfo('Menu berhasil dihapus');
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const form = (
    <View style={s.card}>
      <Text style={s.heading}>{editId ? 'Edit Menu' : 'Tambah Menu'}</Text>
      <TextInput style={s.input} placeholder="Nama menu" value={name} onChangeText={setName} />
      <View style={s.chips}>
        {CATS.map((c) => (
          <Pressable key={c} onPress={() => setCategory(c)}
            style={[s.chip, category === c && s.chipOn]}>
            <Text style={[s.chipText, category === c && s.chipTextOn]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      <TextInput style={s.input} placeholder="Harga (contoh: 18000)" keyboardType="numeric"
        value={price} onChangeText={setPrice} />
      <TextInput style={s.input} placeholder="URL gambar (opsional)" autoCapitalize="none"
        value={imageUrl} onChangeText={setImageUrl} />
      <View style={s.switchRow}>
        <Text style={s.label}>Stok tersedia</Text>
        <Switch value={available} onValueChange={setAvailable} />
      </View>
      {!!error && <Text style={s.error}>{error}</Text>}
      {!!info && <Text style={s.info}>{info}</Text>}
      <View style={s.btnRow}>
        <Pressable style={[s.btn, { flex: 1 }]} onPress={save} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> :
            <Text style={s.btnText}>{editId ? 'Simpan Perubahan' : 'Tambah'}</Text>}
        </Pressable>
        {editId && (
          <Pressable style={[s.btn, s.btnGhost]} onPress={resetForm}>
            <Text style={[s.btnText, { color: '#3E2723' }]}>Batal</Text>
          </Pressable>
        )}
      </View>
    </View>
  );

  if (loading) {
    return <View style={s.center}><ActivityIndicator size="large" color="#3E2723" /></View>;
  }

  return (
    <View style={s.screen}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={s.list}
        ListHeaderComponent={
          <View>
            <Text style={s.title}>Kelola Menu</Text>
            {form}
            <Text style={s.heading}>Daftar Menu ({items.length})</Text>
          </View>
        }
        ListEmptyComponent={<Text style={s.empty}>Belum ada menu</Text>}
        renderItem={({ item }) => (
          <View style={s.row}>
            <View style={{ flex: 1 }}>
              <Text style={s.name}>{item.name}</Text>
              <Text style={s.meta}>{item.category} - Rp {item.price}</Text>
              <Text style={[s.badge, item.is_available ? s.ok : s.out]}>
                {item.is_available ? 'Tersedia' : 'Habis'}
              </Text>
            </View>
            {confirmId === item.id ? (
              <View style={s.actions}>
                <Text style={s.ask}>Hapus?</Text>
                <Pressable style={s.del} onPress={() => remove(item.id)}>
                  <Text style={s.btnText}>Ya</Text>
                </Pressable>
                <Pressable style={s.cancel} onPress={() => setConfirmId(null)}>
                  <Text style={{ color: '#3E2723', fontWeight: '700' }}>Batal</Text>
                </Pressable>
              </View>
            ) : (
              <View style={s.actions}>
                <Pressable style={s.edit} onPress={() => startEdit(item)}>
                  <Text style={s.btnText}>Edit</Text>
                </Pressable>
                <Pressable style={s.del} onPress={() => setConfirmId(item.id)}>
                  <Text style={s.btnText}>Hapus</Text>
                </Pressable>
              </View>
            )}
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F4F1' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  list: { padding: 20, paddingTop: 50, maxWidth: 640, width: '100%', alignSelf: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: '#3E2723', marginBottom: 14 },
  heading: { fontSize: 16, fontWeight: '800', color: '#3E2723', marginBottom: 10, marginTop: 6 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 16, borderWidth: 1, borderColor: '#E6D9D2' },
  input: { borderWidth: 1, borderColor: '#E6D9D2', borderRadius: 10, padding: 12, marginBottom: 12, backgroundColor: '#fff' },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#A98F82' },
  chipOn: { backgroundColor: '#3E2723', borderColor: '#3E2723' },
  chipText: { color: '#7A5C4F', fontWeight: '600' },
  chipTextOn: { color: '#fff' },
  switchRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  label: { color: '#3E2723', fontWeight: '600' },
  btnRow: { flexDirection: 'row', gap: 10 },
  btn: { backgroundColor: '#3E2723', borderRadius: 10, padding: 14, alignItems: 'center' },
  btnGhost: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#3E2723' },
  btnText: { color: '#fff', fontWeight: '700' },
  error: { color: '#C62828', marginBottom: 10 },
  info: { color: '#2E7D32', marginBottom: 10 },
  row: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: '#E6D9D2' },
  name: { fontWeight: '800', fontSize: 16, color: '#3E2723' },
  meta: { color: '#7A5C4F', marginVertical: 2 },
  badge: { alignSelf: 'flex-start', fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 8, overflow: 'hidden' },
  ok: { backgroundColor: '#E8F5E9', color: '#2E7D32' },
  out: { backgroundColor: '#FFEBEE', color: '#C62828' },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  edit: { backgroundColor: '#7A5C4F', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  del: { backgroundColor: '#C62828', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  cancel: { paddingHorizontal: 10, paddingVertical: 8, borderRadius: 8, borderWidth: 1, borderColor: '#3E2723' },
  ask: { color: '#C62828', fontWeight: '700' },
  empty: { textAlign: 'center', color: '#7A5C4F', marginTop: 20 },
});
