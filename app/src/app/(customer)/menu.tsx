import { useMemo, useState } from 'react';
import { View, Text, TextInput, FlatList, Pressable, StyleSheet } from 'react-native';
import { useShop } from '../../lib/shop';
import MenuRow from '../../lib/MenuRow';

const CATS = ['semua', 'kopi', 'non-kopi', 'makanan'];

export default function Menu() {
  const { menu, favIds, toggleFav, add } = useShop();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('semua');

  const data = useMemo(
    () =>
      menu.filter(
        (m) =>
          (cat === 'semua' || m.category === cat) &&
          m.name.toLowerCase().includes(q.trim().toLowerCase())
      ),
    [menu, q, cat]
  );

  return (
    <View style={s.screen}>
      <View style={s.wrap}>
        <Text style={s.title}>Low Coffe</Text>
        <TextInput style={s.search} placeholder="Cari menu..." value={q} onChangeText={setQ} />
        <View style={s.chips}>
          {CATS.map((c) => (
            <Pressable key={c} onPress={() => setCat(c)} style={[s.chip, cat === c && s.chipOn]}>
              <Text style={[s.chipText, cat === c && { color: '#fff' }]}>{c}</Text>
            </Pressable>
          ))}
        </View>
        <FlatList
          data={data}
          keyExtractor={(i) => String(i.id)}
          ListEmptyComponent={<Text style={s.empty}>Menu tidak ditemukan</Text>}
          renderItem={({ item }) => (
            <MenuRow item={item} fav={favIds.includes(item.id)}
              onFav={() => toggleFav(item.id)} onAdd={() => add(item)} />
          )}
        />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#A98F82' },
  wrap: { flex: 1, width: '100%', maxWidth: 540, alignSelf: 'center', padding: 20, paddingTop: 50 },
  title: { fontSize: 26, fontWeight: '800', color: '#fff', marginBottom: 12 },
  search: { backgroundColor: '#fff', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 10, marginBottom: 12 },
  chips: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, backgroundColor: '#fff' },
  chipOn: { backgroundColor: '#3E2723' },
  chipText: { color: '#3E2723', fontWeight: '700' },
  empty: { textAlign: 'center', color: '#fff', marginTop: 30 },
});
