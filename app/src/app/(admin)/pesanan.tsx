import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api, errMsg } from '../../lib/api';
import { rupiah } from '../../lib/MenuRow';

const FILTERS = ['semua', 'baru', 'diproses', 'selesai', 'dibatalkan'];
const COLOR: Record<string, string> = {
  baru: '#1565C0', diproses: '#EF6C00', selesai: '#2E7D32', dibatalkan: '#C62828',
};

export default function Pesanan() {
  const [orders, setOrders] = useState<any[]>([]);
  const [filter, setFilter] = useState('semua');
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const r = await api.get('/orders', { params: filter === 'semua' ? {} : { status: filter } });
      setOrders(r.data);
      setError('');
    } catch (e) {
      setError(errMsg(e));
    }
  }, [filter]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const setStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/orders/${id}/status`, { status });
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  };

  const actions = (status: string): [string, string][] => {
    if (status === 'baru') return [['Proses', 'diproses'], ['Batalkan', 'dibatalkan']];
    if (status === 'diproses') return [['Selesai', 'selesai'], ['Batalkan', 'dibatalkan']];
    return [];
  };

  return (
    <View style={s.screen}>
      <View style={s.wrap}>
        <Text style={s.title}>Manajemen Pesanan</Text>
        <View style={s.chips}>
          {FILTERS.map((f) => (
            <Pressable key={f} onPress={() => setFilter(f)} style={[s.chip, filter === f && s.chipOn]}>
              <Text style={[s.chipText, filter === f && { color: '#fff' }]}>{f}</Text>
            </Pressable>
          ))}
        </View>
        {!!error && <Text style={s.error}>{error}</Text>}
        <FlatList
          data={orders}
          keyExtractor={(o) => String(o.id)}
          ListEmptyComponent={<Text style={s.empty}>Tidak ada pesanan</Text>}
          renderItem={({ item }) => (
            <View style={s.card}>
              <View style={s.top}>
                <Text style={s.name}>Pesanan #{item.id} - {item.customer}</Text>
                <Text style={[s.badge, { backgroundColor: COLOR[item.status] }]}>{item.status}</Text>
              </View>
              <Text style={s.items}>{item.items}</Text>
              <Text style={s.meta}>{rupiah(item.total)} - {new Date(item.created_at).toLocaleString('id-ID')}</Text>
              <View style={s.btnRow}>
                {actions(item.status).map(([label, st]) => (
                  <Pressable key={st} style={[s.btn, st === 'dibatalkan' && s.btnDanger]}
                    onPress={() => setStatus(item.id, st)}>
                    <Text style={s.btnText}>{label}</Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F4F1' },
  wrap: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20, paddingTop: 50 },
  title: { fontSize: 24, fontWeight: '800', color: '#3E2723', marginBottom: 14 },
  chips: { flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#A98F82' },
  chipOn: { backgroundColor: '#3E2723', borderColor: '#3E2723' },
  chipText: { color: '#7A5C4F', fontWeight: '700' },
  error: { color: '#C62828', marginBottom: 10 },
  empty: { textAlign: 'center', color: '#7A5C4F', marginTop: 24 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, marginBottom: 10, borderWidth: 1, borderColor: '#E6D9D2' },
  top: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  name: { fontWeight: '800', color: '#3E2723', flex: 1 },
  badge: { color: '#fff', fontWeight: '700', fontSize: 12, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10, overflow: 'hidden' },
  items: { color: '#3E2723', marginTop: 6 },
  meta: { color: '#7A5C4F', marginTop: 4 },
  btnRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  btn: { backgroundColor: '#3E2723', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  btnDanger: { backgroundColor: '#C62828' },
  btnText: { color: '#fff', fontWeight: '700' },
});
