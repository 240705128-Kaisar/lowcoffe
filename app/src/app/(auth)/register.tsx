import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../../lib/auth';
import { errMsg } from '../../lib/api';

export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError('');
    if (!name || !email || !password) return setError('Semua kolom wajib diisi');
    if (password.length < 6) return setError('Password minimal 6 karakter');
    setBusy(true);
    try {
      await register(name.trim(), email.trim(), password);
    } catch (e) {
      setError(errMsg(e));
    }
    setBusy(false);
  };

  return (
    <View style={s.screen}>
      <View style={s.card}>
        <Text style={s.title}>Daftar</Text>
        <Text style={s.sub}>Buat akun Low Coffe</Text>
        <TextInput style={s.input} placeholder="Nama lengkap" value={name} onChangeText={setName} />
        <TextInput style={s.input} placeholder="Email" autoCapitalize="none"
          keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Password (min. 6 karakter)" secureTextEntry
          value={password} onChangeText={setPassword} />
        {!!error && <Text style={s.error}>{error}</Text>}
        <Pressable style={s.btn} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Daftar</Text>}
        </Pressable>
        <Link href={'/login' as any} style={s.link}>Sudah punya akun? Masuk</Link>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#A98F82', justifyContent: 'center', alignItems: 'center', padding: 20 },
  card: { width: '100%', maxWidth: 420, backgroundColor: '#fff', borderRadius: 16, padding: 24 },
  title: { fontSize: 28, fontWeight: '800', color: '#3E2723', textAlign: 'center' },
  sub: { color: '#7A5C4F', textAlign: 'center', marginBottom: 20, marginTop: 4 },
  input: { borderWidth: 1, borderColor: '#E6D9D2', borderRadius: 10, padding: 12, marginBottom: 12 },
  btn: { backgroundColor: '#3E2723', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 4 },
  btnText: { color: '#fff', fontWeight: '700' },
  error: { color: '#C62828', marginBottom: 8 },
  link: { textAlign: 'center', marginTop: 16, color: '#7A5C4F' },
});
