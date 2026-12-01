import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { useGenealogy } from '@/data/GenealogyContext';
import { colors, spacing } from '@/ui/theme';

export default function AccountPendingScreen() {
  const { signOut } = useAuth();
  const { storageError, refresh } = useGenealogy();
  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}><View style={styles.content}>
    <Text style={styles.title}>Chưa mở được gia phả</Text>
    <Text style={styles.description}>{storageError || 'Tài khoản chưa được liên kết với gia phả. Hãy liên hệ admin.'}</Text>
    <Pressable accessibilityRole="button" onPress={() => refresh()} style={styles.button}><Text style={styles.buttonText}>Thử lại</Text></Pressable>
    <Pressable accessibilityRole="button" onPress={() => signOut()} style={styles.signOut}><Text style={styles.signOutText}>Đăng xuất</Text></Pressable>
  </View></SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.page },
  title: { color: colors.ink, fontSize: 28, fontWeight: '800' }, description: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 10, marginBottom: 22 },
  button: { backgroundColor: colors.forest, borderRadius: 13, minHeight: 50, alignItems: 'center', justifyContent: 'center' }, buttonText: { color: colors.white, fontWeight: '800' },
  signOut: { alignItems: 'center', padding: 16 }, signOutText: { color: colors.leaf, fontWeight: '700' },
});
