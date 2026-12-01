import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { cloudConfigured } from '@/auth/supabase';
import { colors, spacing } from '@/ui/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (!cloudConfigured) { setError('Ứng dụng chưa được kết nối Supabase. Hãy kiểm tra cấu hình môi trường.'); return; }
    if (!username.trim() || !password) { setError('Hãy nhập tên đăng nhập hoặc email và mật khẩu.'); return; }
    setBusy(true); setError('');
    try { await signIn(username, password); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Không đăng nhập được.'); }
    finally { setBusy(false); }
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
    <KeyboardAvoidingView style={styles.content} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <View style={styles.mark}><Ionicons name="leaf-outline" size={30} color={colors.white} /></View>
      <Text style={styles.kicker}>CỘI NGUỒN · DÒNG HỌ</Text>
      <Text style={styles.title}>Đăng nhập</Text>
      <Text style={styles.description}>Đăng nhập bằng tài khoản admin của dòng họ đã cấp cho bạn.</Text>
      {!cloudConfigured && <Text style={styles.error}>Ứng dụng chưa được kết nối Supabase. Hãy kiểm tra cấu hình môi trường.</Text>}
      <View style={styles.card}>
        <Text style={styles.label}>TÊN ĐĂNG NHẬP HOẶC EMAIL ADMIN</Text>
        <TextInput value={username} onChangeText={setUsername} autoCapitalize="none" autoCorrect={false} textContentType="username" placeholder="Ví dụ: nguyenvanminh1985" placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel="Tên đăng nhập hoặc email admin" />
        <Text style={styles.label}>MẬT KHẨU</Text>
        <View style={styles.passwordRow}><TextInput value={password} onChangeText={setPassword} secureTextEntry={!visible} autoCapitalize="none" placeholder="Mật khẩu được admin cấp" placeholderTextColor={colors.muted} style={styles.passwordInput} accessibilityLabel="Mật khẩu" /><Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onPress={() => setVisible((value) => !value)}><Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={21} color={colors.muted} /></Pressable></View>
        {!!error && <Text style={styles.error}>{error}</Text>}
        <Pressable accessibilityRole="button" disabled={busy} onPress={submit} style={styles.button}>{busy ? <ActivityIndicator color={colors.white} /> : <Text style={styles.buttonText}>Đăng nhập</Text>}</Pressable>
      </View>
      <Text style={styles.note}>Nếu chưa có tài khoản, hãy liên hệ admin của dòng họ.</Text>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, content: { flex: 1, justifyContent: 'center', paddingHorizontal: spacing.page },
  mark: { width: 58, height: 58, borderRadius: 18, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.7 },
  title: { color: colors.ink, fontSize: 34, fontWeight: '800', marginTop: 7 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 8, marginBottom: 24 },
  card: { backgroundColor: colors.paper, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 20 },
  label: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 8 },
  input: { backgroundColor: colors.background, borderRadius: 12, borderWidth: 1, borderColor: colors.line, minHeight: 50, paddingHorizontal: 13, color: colors.ink, fontSize: 14, marginBottom: 20 },
  passwordRow: { backgroundColor: colors.background, borderRadius: 12, borderWidth: 1, borderColor: colors.line, minHeight: 50, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', gap: 10 },
  passwordInput: { flex: 1, color: colors.ink, fontSize: 14 },
  error: { color: colors.danger, fontSize: 12, marginTop: 12 },
  button: { backgroundColor: colors.forest, minHeight: 50, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginTop: 22 },
  buttonText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 12, textAlign: 'center', marginTop: 20 },
});
