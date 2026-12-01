import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GenealogyProvider, useGenealogy } from '@/data/GenealogyContext';
import { colors } from '@/ui/theme';

export default function RootLayout() {
  return <SafeAreaProvider>
    <GenealogyProvider>
      <StatusBar style="dark" />
      <AppStack />
    </GenealogyProvider>
  </SafeAreaProvider>;
}

function AppStack() {
  const { ready } = useGenealogy();
  if (!ready) return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}><ActivityIndicator color={colors.forest} size="large" /></View>;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
    <Stack.Screen name="(tabs)" />
    <Stack.Screen name="person/[id]" />
    <Stack.Screen name="person/form" options={{ presentation: 'modal' }} />
  </Stack>;
}
