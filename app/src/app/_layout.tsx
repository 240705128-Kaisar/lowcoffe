import { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Slot, useRouter, useSegments } from 'expo-router';
import { AuthProvider, useAuth } from '../lib/auth';
import { ShopProvider } from '../lib/shop';

function Guard() {
  const { user, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const group = segments[0];
    if (!user) {
      if (group !== '(auth)') router.replace('/login' as any);
    } else if (user.role === 'admin') {
      if (group !== '(admin)') router.replace('/admin' as any);
    } else {
      if (group !== '(customer)') router.replace('/menu' as any);
    }
  }, [user, loading, segments]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3E2723" />
      </View>
    );
  }
  return <Slot />;
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <ShopProvider><Guard /></ShopProvider>
    </AuthProvider>
  );
}

