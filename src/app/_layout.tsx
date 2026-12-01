import '@/auth/login.web.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GenealogyProvider, useGenealogy } from '@/data/GenealogyContext';
import { AuthProvider, useAuth } from '@/auth/AuthContext';
import { cloudConfigured } from '@/auth/supabase';
import { colors } from '@/ui/theme';
import { ReminderProvider } from '@/notifications/Reminders';

export default function RootLayout() {
  return <SafeAreaProvider>
    <AuthProvider><SessionApp /></AuthProvider>
  </SafeAreaProvider>;
}

function SessionApp() {
  const { session } = useAuth();
  return <GenealogyProvider key={session?.user.id ?? 'guest'}>
    <ReminderProvider><StatusBar style={session ? 'dark' : 'light'} /><AppStack /></ReminderProvider>
  </GenealogyProvider>;
}

function AppStack() {
  const { ready, account, canEdit, storageError } = useGenealogy();
  const { ready: authReady, session } = useAuth();
  if (!ready || !authReady) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator color={colors.forest} size="large" /></View>;
  if (cloudConfigured) {
    const allowed = !!session && account?.user_id === session.user.id && !account.must_change_password && !storageError;
    return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Protected guard={!session}><Stack.Screen name="login" /></Stack.Protected>
      <Stack.Protected guard={!!session && !!account?.must_change_password}><Stack.Screen name="change-password" /></Stack.Protected>
      <Stack.Protected guard={!!session && !allowed && !account?.must_change_password}><Stack.Screen name="account-pending" /></Stack.Protected>
      <Stack.Protected guard={allowed} redirectTo="/login">
        <Stack.Screen name="(tabs)" /><Stack.Screen name="person/[id]" />
      </Stack.Protected>
      <Stack.Protected guard={allowed && canEdit}><Stack.Screen name="person/form" options={{ presentation: 'modal' }} /></Stack.Protected>
    </Stack>;
  }
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
    <Stack.Screen name="login" />
    <Stack.Protected guard={false}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="person/[id]" />
      <Stack.Screen name="person/form" options={{ presentation: 'modal' }} />
      <Stack.Screen name="change-password" />
      <Stack.Screen name="account-pending" />
    </Stack.Protected>
  </Stack>;
}
