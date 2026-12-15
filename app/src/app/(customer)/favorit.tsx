import { View, Text, FlatList, StyleSheet } from 'react-native';
import { useShop } from '../../lib/shop';
import MenuRow from '../../lib/MenuRow';

export default function Favorit() {
  const { menu, favIds, toggleFav, add } = useShop();
  const data = menu.filter((m) => favIds.includes(m.id));
  return (
    <View style={s.screen}>
      <View style={s.wrap}>
        <Text style={s.title}>Menu Favorit</Text>
        <FlatList
          data={data}
          keyExtractor={(i) => String(i.id)}
          ListEmptyComponent={<Text style={s.empty}>Belum ada favorit. Tekan "Suka" di halaman Menu.</Text>}
          renderItem={({ item }) => (
            <MenuRow item={item} fav onFav={() => toggleFav(item.id)} onAdd={() => add(item)} />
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
  empty: { textAlign: 'center', color: '#fff', marginTop: 30 },
});
