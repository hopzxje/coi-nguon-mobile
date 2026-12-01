import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '@/ui/theme';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return <Tabs screenOptions={{
    headerShown: false,
    tabBarActiveTintColor: colors.forest,
    tabBarInactiveTintColor: colors.muted,
    tabBarLabelStyle: { fontSize: 11, fontWeight: '700', marginTop: 1 },
    tabBarStyle: { backgroundColor: colors.paper, borderTopColor: colors.line, height: 66 + insets.bottom, paddingTop: 5, paddingBottom: 6 + insets.bottom },
  }}>
    <Tabs.Screen name="index" options={{ title: 'Tổng quan', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    <Tabs.Screen name="tree" options={{ title: 'Phả hệ', tabBarIcon: ({ color, size }) => <Ionicons name="git-network-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    <Tabs.Screen name="people" options={{ title: 'Thành viên', tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    <Tabs.Screen name="calendar" options={{ title: 'Lịch', tabBarIcon: ({ color, size }) => <Ionicons name="calendar-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
    <Tabs.Screen name="settings" options={{ title: 'Cài đặt', tabBarIcon: ({ color, size }) => <Ionicons name="options-outline" size={size} color={typeof color === 'string' ? color : colors.muted} /> }} />
  </Tabs>;
}
