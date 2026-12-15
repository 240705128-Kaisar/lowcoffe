import { View, Text, Pressable, StyleSheet } from 'react-native';
import { MenuItem } from './shop';

export const rupiah = (n: number) =>
  'Rp ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

type Props = { item: MenuItem; fav: boolean; onFav: () => void; onAdd: () => void };

export default function MenuRow({ item, fav, onFav, onAdd }: Props) {
  const ok = !!item.is_available;
  return (
    <View style={[s.row, !ok && { opacity: 0.55 }]}>
      <View style={{ flex: 1 }}>
        <Text style={s.name}>{item.name}</Text>
        <Text style={s.meta}>{item.category} - {rupiah(item.price)}</Text>
        {!ok && <Text style={s.habis}>Habis</Text>}
      </View>
      <Pressable onPress={onFav} style={[s.fav, fav && s.favOn]}>
        <Text style={[s.favText, fav && { color: '#fff' }]}>{fav ? 'Disukai' : 'Suka'}</Text>
      </Pressable>
      <Pressable onPress={onAdd} disabled={!ok} style={s.add}>
        <Text style={s.addText}>+</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  row: { backgroundColor: '#fff', borderRadius: 14, padding: 12, marginBottom: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  name: { fontWeight: '800', fontSize: 16, color: '#3E2723' },
  meta: { color: '#7A5C4F', marginTop: 2 },
  habis: { color: '#C62828', fontWeight: '700', marginTop: 2 },
  fav: { borderWidth: 1, borderColor: '#A98F82', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6 },
  favOn: { backgroundColor: '#C62828', borderColor: '#C62828' },
  favText: { color: '#7A5C4F', fontWeight: '700', fontSize: 12 },
  add: { backgroundColor: '#3E2723', width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  addText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
