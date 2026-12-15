import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { Link } from 'expo-router';
import { useAuth } from '../../lib/auth';
import { errMsg } from '../../lib/api';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    setError('');
    if (!email || !password) return setError('Email dan password wajib diisi');
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (e) {
      setError(errMsg(e));
    }
    setBusy(false);
  };

  return (
    <View style={s.screen}>
      <View style={s.card}>
        <Text style={s.title}>Low Coffe</Text>
        <Text style={s.sub}>Masuk ke akun Anda</Text>
        <TextInput style={s.input} placeholder="Email" autoCapitalize="none"
          keyboardType="email-address" value={email} onChangeText={setEmail} />
        <TextInput style={s.input} placeholder="Password" secureTextEntry
          value={password} onChangeText={setPassword} />
        {!!error && <Text style={s.error}>{error}</Text>}
        <Pressable style={s.btn} onPress={submit} disabled={busy}>
          {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.btnText}>Masuk</Text>}
        </Pressable>
        <Link href={'/register' as any} style={s.link}>Belum punya akun? Daftar</Link>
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
