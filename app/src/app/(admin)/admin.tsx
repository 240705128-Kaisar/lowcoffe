import { View, Text, Pressable, StyleSheet } from 'react-native';
import { useAuth } from '../../lib/auth';

export default function Admin() {
  const { user, logout } = useAuth();
  return (
    <View style={s.screen}>
      <Text style={s.title}>Dashboard Admin</Text>
      <Text style={s.sub}>Login sebagai {user?.name} ({user?.role})</Text>
      <Pressable style={s.out} onPress={logout}><Text style={s.outText}>Logout</Text></Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff', padding: 20, paddingTop: 60 },
  title: { fontSize: 24, fontWeight: '800', color: '#3E2723' },
  sub: { color: '#7A5C4F', marginVertical: 12 },
  out: { backgroundColor: '#3E2723', padding: 12, borderRadius: 8, alignSelf: 'flex-start' },
  outText: { color: '#fff', fontWeight: '700' },
});
