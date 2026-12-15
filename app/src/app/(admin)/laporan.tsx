import { useCallback, useState } from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { api, errMsg } from '../../lib/api';
import { rupiah } from '../../lib/MenuRow';

type Report = {
  totalRevenue: number; totalOrders: number; avgOrder: number;
  daily: { day: string; orders: number; revenue: number }[];
  top: { name: string; qty: number }[];
};

export default function Laporan() {
  const [days, setDays] = useState(30);
  const [r, setR] = useState<Report | null>(null);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      api.get('/admin/reports', { params: { days } })
        .then((res) => { setR(res.data); setError(''); })
        .catch((e) => setError(errMsg(e)));
    }, [days])
  );

  const max = r ? Math.max(1, ...r.daily.map((d) => d.revenue)) : 1;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.wrap}>
      <Text style={s.title}>Laporan Penjualan</Text>
      <View style={s.chips}>
        {[7, 30, 90].map((d) => (
          <Pressable key={d} onPress={() => setDays(d)} style={[s.chip, days === d && s.chipOn]}>
            <Text style={[s.chipText, days === d && { color: '#fff' }]}>{d} hari</Text>
          </Pressable>
        ))}
      </View>
      {!!error && <Text style={s.error}>{error}</Text>}
      {r && (
        <>
          <View style={s.grid}>
            <View style={s.card}><Text style={s.label}>Total Pendapatan</Text><Text style={s.value}>{rupiah(r.totalRevenue)}</Text></View>
            <View style={s.card}><Text style={s.label}>Total Pesanan</Text><Text style={s.value}>{r.totalOrders}</Text></View>
            <View style={s.card}><Text style={s.label}>Rata-rata Pesanan</Text><Text style={s.value}>{rupiah(r.avgOrder)}</Text></View>
          </View>

          <View style={s.panel}>
            <Text style={s.heading}>Tren Pendapatan</Text>
            {r.daily.length === 0 ? (
              <Text style={s.empty}>Belum ada data penjualan</Text>
            ) : (
              <>
                <View style={s.bars}>
                  {r.daily.map((d) => (
                    <View key={d.day} style={s.barCol}>
                      <View style={[s.bar, { height: Math.max(4, (d.revenue / max) * 100) }]} />
                    </View>
                  ))}
                </View>
                <View style={s.axis}>
                  <Text style={s.axisText}>{r.daily[0].day}</Text>
                  <Text style={s.axisText}>{r.daily[r.daily.length - 1].day}</Text>
                </View>
                <Text style={s.hint}>Hanya hari yang memiliki pesanan</Text>
              </>
            )}
          </View>

          <View style={s.panel}>
            <Text style={s.heading}>Menu Terlaris</Text>
            {r.top.length === 0 && <Text style={s.empty}>Belum ada data</Text>}
            {r.top.map((t, i) => (
              <View key={t.name} style={s.topRow}>
                <Text style={s.topName}>{i + 1}. {t.name}</Text>
                <Text style={s.topQty}>{t.qty} terjual</Text>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F8F4F1' },
  wrap: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: 20, paddingTop: 50 },
  title: { fontSize: 24, fontWeight: '800', color: '#3E2723', marginBottom: 14 },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1, borderColor: '#A98F82' },
  chipOn: { backgroundColor: '#3E2723', borderColor: '#3E2723' },
  chipText: { color: '#7A5C4F', fontWeight: '700' },
  error: { color: '#C62828', marginBottom: 10 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 14 },
  card: { backgroundColor: '#fff', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#E6D9D2', flexGrow: 1, flexBasis: '30%' },
  label: { color: '#7A5C4F', fontWeight: '600', marginBottom: 4, fontSize: 12 },
  value: { fontSize: 18, fontWeight: '800', color: '#3E2723' },
  panel: { backgroundColor: '#fff', borderRadius: 14, padding: 16, borderWidth: 1, borderColor: '#E6D9D2', marginBottom: 14 },
  heading: { fontWeight: '800', color: '#3E2723', fontSize: 16, marginBottom: 12 },
  empty: { color: '#7A5C4F' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', height: 110, gap: 3 },
  barCol: { flex: 1, justifyContent: 'flex-end' },
  bar: { backgroundColor: '#7A5C4F', borderTopLeftRadius: 3, borderTopRightRadius: 3 },
  axis: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  axisText: { color: '#7A5C4F', fontSize: 11 },
  hint: { color: '#A98F82', fontSize: 11, marginTop: 4 },
  topRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, borderBottomWidth: 1, borderBottomColor: '#F1E9E4' },
  topName: { color: '#3E2723', fontWeight: '600' },
  topQty: { color: '#7A5C4F' },
});
