import { useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { useShop } from '../../lib/shop';
import { rupiah } from '../../lib/MenuRow';
import { errMsg } from '../../lib/api';

export default function Keranjang() {
  const { cart, total, add, dec, placeOrder, reload } = useShop();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const checkout = async () => {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const id = await placeOrder();
      setInfo(`Pesanan #${id} berhasil dibuat. Lihat statusnya di tab Akun.`);
    } catch (e) {
      setError(errMsg(e));
      reload();
    }
    setBusy(false);
  };

  return (
    <View style={s.screen}>
      <View style={s.wrap}>
        <Text style={s.title}>Keranjang</Text>
        {!!info && <Text style={s.info}>{info}</Text>}
        {!!error && <Text style={s.error}>{error}</Text>}
        <FlatList
          data={cart}
          keyExtractor={(l) => String(l.item.id)}
          ListEmptyComponent={<Text style={s.empty}>Keranjang masih kosong</Text>}
          renderItem={({ item: l }) => (
            <View style={s.row}>
              <View style={{ flex: 1 }}>
                <Text style={s.name}>{l.item.name}</Text>
                <Text style={s.meta}>{rupiah(l.item.price)}</Text>
              </View>
              <Pressable style={s.qtyBtn} onPress={() => dec(l.item.id)}><Text style={s.qtyText}>-</Text></Pressable>
              <Text style={s.qty}>{l.qty}</Text>
              <Pressable style={s.qtyBtn} onPress={() => add(l.item)}><Text style={s.qtyText}>+</Text></Pressable>
            </View>
          )}
        />
        {cart.length > 0 && (
          <View style={s.footer}>
            <Text style={s.total}>Total: {rupiah(total)}</Text>
            <Pressable style={s.btn} onPress={checkout} disabled={busy}>
              {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Pesan Sekarang</Text>}
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#A98F82' },
  wrap: { flex: 1, width: '100%', maxWidth: 540, alignSelf: 'center', padding: 20, paddingTop: 50 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 14 },
  empty: { textAlign: 'center', color: '#fff', marginTop: 30 },
  info: { backgroundColor: '#E8F5E9', color: '#2E7D32', padding: 12, borderRadius: 10, marginBottom: 12, fontWeight: '700' },
  error: { backgroundColor: '#FFEBEE', color: '#C62828', padding: 12, borderRadius: 10, marginBottom: 12, fontWeight: '700' },
  row: { backgroundColor: '#fff', borderRadius: 14, padding: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontWeight: '800', color: '#3E2723' },
  meta: { color: '#7A5C4F' },
  qtyBtn: { backgroundColor: '#3E2723', width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  qtyText: { color: '#fff', fontWeight: '800', fontSize: 16 },
  qty: { fontWeight: '800', minWidth: 20, textAlign: 'center' },
  footer: { backgroundColor: '#3E2723', borderRadius: 14, padding: 16, marginTop: 8 },
  total: { color: '#fff', fontWeight: '800', fontSize: 18, marginBottom: 10 },
  btn: { backgroundColor: '#fff', borderRadius: 10, padding: 13, alignItems: 'center' },
  btnText: { color: '#3E2723', fontWeight: '800' },
});
