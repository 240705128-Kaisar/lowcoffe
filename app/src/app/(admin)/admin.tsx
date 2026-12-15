import { useCallback, useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';
import { rupiah } from '../../lib/MenuRow';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [d, setD] = useState({ ordersToday: 0, revenueToday: 0, activeMenu: 0, newOrders: 0 });

  useFocusEffect(
    useCallback(() => {
      api.get('/admin/summary').then((r) => setD(r.data)).catch(() => {});
    }, [])
  );

  const cards = [
    ['Pesanan Hari Ini', String(d.ordersToday)],
    ['Pendapatan Hari Ini', rupiah(d.revenueToday)],
    ['Menu Aktif', String(d.activeMenu)],
    ['Pesanan Baru (menunggu)', String(d.newOrders)],
  ];

  return (
    <View style={s.screen}>
      <View style={s.wrap}>
        <View style={s.header}>
          <View>
            <Text style={s.title}>Dashboard Admin</Text>
            <Text style={s.sub}>Login sebagai {user?.name}</Text>
          </View>
          <Pressable style={s.out} onPress={logout}><Text style={s.outText}>Logout</Text></Pressable>
        </View>
        <View style={s.grid}>
          {cards.map(([label, value]) => (
            <View key={label} style={s.card}>
              <Text style={s.label}>{label}</Text>
              <Text style={s.value}>{value}</Text>
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F4F1' },
  wrap: { flex: 1, width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  title: { fontSize: 24, fontWeight: '800', color: '#3E2723' },
  sub: { color: '#7A5C4F', marginTop: 2 },
  out: { backgroundColor: '#3E2723', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  outText: { color: '#fff', fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#E6D9D2', flexGrow: 1, flexBasis: '45%' },
  label: { color: '#7A5C4F', fontWeight: '600', marginBottom: 6 },
  value: { fontSize: 22, fontWeight: '800', color: '#3E2723' },
});
