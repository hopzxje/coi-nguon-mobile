import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/ui/theme';
import { useGenealogy } from '@/data/GenealogyContext';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { cloud, account } = useGenealogy();
  const isAdmin = cloud && account?.role === 'admin';
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: colors.forest,
    tabBarInactiveTintColor: colors.muted,
    tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 1 },
    tabBarStyle: { backgroundColor: colors.paper, borderTopColor: colors.line, height: 66 + insets.bottom, paddingTop: 5, paddingBottom: 6 + insets.bottom },
  }}>
    <Tabs.Protected guard={!isAdmin} redirectTo="/manage">
      <Tabs.Screen name="index" options={{ title: 'Tổng quan', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
      <Tabs.Screen name="people" options={{ title: 'Thành viên', tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    </Tabs.Protected>
    <Tabs.Screen name="tree" options={{ title: 'Phả hệ', tabBarIcon: ({ color, size }) => <Ionicons name="git-network-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    <Tabs.Protected guard={cloud && !isAdmin} redirectTo="/">
      <Tabs.Screen name="account" options={{ title: 'Tài khoản', tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    </Tabs.Protected>
    <Tabs.Protected guard={isAdmin} redirectTo="/">
      <Tabs.Screen name="manage" options={{ title: 'Thêm người', tabBarIcon: ({ color, size }) => <Ionicons name="person-add-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
      <Tabs.Screen name="accounts" options={{ title: 'Tài khoản', tabBarIcon: ({ color, size }) => <Ionicons name="key-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    </Tabs.Protected>
    <Tabs.Screen name="calendar" options={{ title: 'Lịch', tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    <Tabs.Protected guard={isAdmin || !cloud} redirectTo="/">
      <Tabs.Screen name="settings" options={{ title: isAdmin ? 'Hệ thống' : 'Cài đặt', tabBarIcon: ({ color, size }) => <Ionicons name="options-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    </Tabs.Protected>
  </Tabs>;
}
