import { useEffect, useState } from 'react';
import { View, Text, FlatList, Pressable, StyleSheet } from 'react-native';
import { useAuth } from '../../lib/auth';
import { api } from '../../lib/api';

export default function Menu() {
  const { user, logout } = useAuth();
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    api.get('/menu').then((r) => setItems(r.data)).catch(() => {});
  }, []);

  return (
    <View style={s.screen}>
      <View style={s.header}>
        <Text style={s.title}>Halo, {user?.name}</Text>
        <Pressable style={s.out} onPress={logout}><Text style={s.outText}>Logout</Text></Pressable>
      </View>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <View style={s.row}>
            <Text style={s.name}>{item.name}</Text>
            <Text>Rp {item.price}</Text>
          </View>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#A98F82', padding: 20, paddingTop: 50 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  title: { fontSize: 20, fontWeight: '800', color: '#fff' },
  out: { backgroundColor: '#3E2723', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8 },
  outText: { color: '#fff', fontWeight: '700' },
  row: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between' },
  name: { fontWeight: '700' },
});
