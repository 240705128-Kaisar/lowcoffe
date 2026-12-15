import { Tabs } from 'expo-router';
import { useShop } from '../../lib/shop';

export default function CustomerLayout() {
  const { count } = useShop();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#3E2723' }}>
      <Tabs.Screen name="menu" options={{ title: 'Menu' }} />
      <Tabs.Screen name="favorit" options={{ title: 'Favorit' }} />
      <Tabs.Screen name="keranjang" options={{ title: 'Keranjang', tabBarBadge: count > 0 ? count : undefined }} />
      <Tabs.Screen name="akun" options={{ title: 'Akun' }} />
    </Tabs>
  );
}
