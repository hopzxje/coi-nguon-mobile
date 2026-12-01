import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { supabase } from '@/auth/supabase';
import { useGenealogy } from '@/data/GenealogyContext';
import { colors, spacing } from '@/ui/theme';

export default function ChangePasswordScreen() {
  const { signOut } = useAuth();
  const { account, refresh } = useGenealogy();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (password.length < 8) { setError('Mật khẩu mới cần ít nhất 8 ký tự.'); return; }
    if (password !== confirm) { setError('Hai mật khẩu chưa giống nhau.'); return; }
    setBusy(true); setError('');
    try {
      if (!supabase) throw new Error('Chưa kết nối Supabase.');
      const { data, error: functionError } = await supabase.functions.invoke('change-password', { body: { password } });
      if (functionError || data?.error) throw new Error(data?.error || 'Không đổi được mật khẩu.');
      await refresh();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không đổi được mật khẩu.'); }
    finally { setBusy(false); }
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
    <View style={styles.content}>
      <Text style={styles.kicker}>BẢO VỆ TÀI KHOẢN</Text>
      <Text style={styles.title}>Đổi mật khẩu</Text>
      <Text style={styles.description}>Xin chào {account?.username}. Mật khẩu năm sinh chỉ dùng cho lần đăng nhập đầu. Hãy đặt mật khẩu mới để tiếp tục xem gia phả.</Text>
      <View style={styles.card}>
        <Text style={styles.label}>MẬT KHẨU MỚI</Text>
        <TextInput value={password} onChangeText={setPassword} secureTextEntry autoCapitalize="none" placeholder="Ít nhất 8 ký tự" placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel="Mật khẩu mới" />
        <Text style={styles.label}>NHẬP LẠI MẬT KHẨU</Text>
        <TextInput value={confirm} onChangeText={setConfirm} secureTextEntry autoCapitalize="none" placeholder="Nhập lại mật khẩu mới" placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel="Nhập lại mật khẩu" />
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Pressable accessibilityRole="button" disabled={busy} onPress={submit} style={styles.button}>{busy ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Lưu mật khẩu</Text>}</Pressable>
      </View>
      <Pressable accessibilityRole="button" onPress={() => signOut()} style={styles.signOut}><Text style={styles.signOutText}>Đăng xuất</Text></Pressable>
    </View>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.page },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.7 }, title: { color: colors.ink, fontSize: 30, fontWeight: '800', marginTop: 7 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 9, marginBottom: 22 },
  card: { backgroundColor: colors.paper, padding: 19, borderRadius: 19, borderWidth: 1, borderColor: colors.line },
  label: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1, marginBottom: 8 },
  input: { minHeight: 50, borderWidth: 1, borderColor: colors.line, borderRadius: 12, paddingHorizontal: 13, backgroundColor: colors.background, color: colors.ink, marginBottom: 17 },
  error: { color: colors.danger, marginBottom: 10 }, button: { backgroundColor: colors.forest, borderRadius: 13, minHeight: 50, alignItems: 'center', justifyContent: 'center' },
  buttonText: { color: colors.white, fontWeight: '800' }, signOut: { padding: 16, alignItems: 'center' }, signOutText: { color: colors.leaf, fontWeight: '700' },
});
