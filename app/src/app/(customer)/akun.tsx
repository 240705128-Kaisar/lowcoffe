import { useCallback, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import { rupiah } from '../../lib/MenuRow';

export default function Akun() {
  const { user, logout } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);

  useFocusEffect(
    useCallback(() => {
      api.get('/orders/mine').then((r) => setOrders(r.data)).catch(() => {});
    }, [])
  );

  return (
    <View style={s.screen}>
      <View style={s.wrap}>
        <Text style={s.title}>Akun Saya</Text>
        <View style={s.card}>
          <Text style={s.name}>{user?.name}</Text>
          <Text style={s.meta}>{user?.email}</Text>
          <Pressable style={s.out} onPress={logout}><Text style={s.outText}>Logout</Text></Pressable>
        </View>
        <Text style={s.sub}>Riwayat Pesanan</Text>
        <FlatList
          data={orders}
          keyExtractor={(o) => String(o.id)}
          ListEmptyComponent={<Text style={s.empty}>Belum ada pesanan</Text>}
          renderItem={({ item }) => (
            <View style={s.row}>
              <Text style={s.name}>Pesanan #{item.id}</Text>
              <Text style={s.meta}>{rupiah(item.total)} - status: {item.status}</Text>
            </View>
          )}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#A98F82' },
  wrap: { flex: 1, width: '100%', maxWidth: 540, alignSelf: 'center', padding: 20, paddingTop: 50 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 14 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, marginBottom: 18 },
  name: { fontWeight: '800', color: '#3E2723', fontSize: 16 },
  meta: { color: '#7A5C4F', marginTop: 2 },
  out: { backgroundColor: '#3E2723', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10, alignSelf: 'flex-start', marginTop: 12 },
  outText: { color: '#fff', fontWeight: '700' },
  sub: { color: '#fff', fontWeight: '800', fontSize: 18, marginBottom: 10 },
  row: { backgroundColor: '#fff', borderRadius: 12, padding: 12, marginBottom: 8 },
  empty: { textAlign: 'center', color: '#fff', marginTop: 20 },
});
