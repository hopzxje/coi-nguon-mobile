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
    tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
    tabBarStyle: { backgroundColor: colors.paper, borderTopColor: colors.line, height: 66 + insets.bottom, paddingTop: 5, paddingBottom: 6 + insets.bottom },
  }}>
    <Tabs.Protected guard={!isAdmin} redirectTo="/manage">
      <Tabs.Screen name="index" options={{ title: 'Tổng quan' }} />
      <Tabs.Screen name="tree" options={{ title: 'Phả hệ' }} />
      <Tabs.Screen name="people" options={{ title: 'Thành viên' }} />
      <Tabs.Screen name="calendar" options={{ title: 'Lịch' }} />
    </Tabs.Protected>
    <Tabs.Protected guard={cloud && !isAdmin} redirectTo="/">
      <Tabs.Screen name="account" options={{ title: 'Tài khoản' }} />
    </Tabs.Protected>
    <Tabs.Protected guard={isAdmin} redirectTo="/">
      <Tabs.Screen name="manage" options={{ title: 'Thêm người' }} />
    </Tabs.Protected>
    <Tabs.Protected guard={isAdmin || !cloud} redirectTo="/">
      <Tabs.Screen name="settings" options={{ title: isAdmin ? 'Hệ thống' : 'Cài đặt' }} />
    </Tabs.Protected>
  </Tabs>;
}
