import { Tabs } from 'expo-router';

export default function AdminLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: '#3E2723' }}>
      <Tabs.Screen name="admin" options={{ title: 'Dashboard' }} />
      <Tabs.Screen name="kelola-menu" options={{ title: 'Kelola Menu' }} />
    </Tabs>
  );
}
