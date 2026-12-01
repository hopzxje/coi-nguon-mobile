import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { cloudConfigured } from '@/auth/supabase';
import { colors, spacing } from '@/ui/theme';

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState<'username' | 'password' | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit() {
    if (!cloudConfigured) { setError('Ứng dụng chưa được kết nối Supabase. Hãy kiểm tra cấu hình môi trường.'); return; }
    if (!username.trim() || !password) { setError('Hãy nhập tên đăng nhập và mật khẩu.'); return; }
    setBusy(true); setError('');
    try { await signIn(username, password); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Không đăng nhập được.'); }
    finally { setBusy(false); }
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
    <KeyboardAvoidingView style={styles.keyboard} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <View style={styles.heroCircleOne} /><View style={styles.heroCircleTwo} />
          <View style={styles.heroInner}>
            <View style={styles.brandMark}><Ionicons name="leaf-outline" size={26} color={colors.forest} /></View>
            <Text style={styles.brandEyebrow}>GIA PHẢ DÒNG HỌ</Text>
            <Text style={styles.brandTitle}>Cội Nguồn</Text>
            <Text style={styles.brandDescription}>Gìn giữ mạch nguồn qua từng thế hệ.</Text>
          </View>
        </View>
        <View style={styles.main}>
          <View style={styles.card}>
            <Text style={styles.title}>Đăng nhập</Text>
            <Text style={styles.description}>Sử dụng tài khoản được cấp để xem gia phả.</Text>
            <Text style={styles.label}>TÊN ĐĂNG NHẬP HOẶC EMAIL</Text>
            <View style={[styles.field, focused === 'username' && styles.fieldFocused]}>
              <Ionicons name="person-outline" size={19} color={focused === 'username' ? colors.forest : colors.muted} />
              <TextInput value={username} onChangeText={(value) => { setUsername(value); setError(''); }} onFocus={() => setFocused('username')} onBlur={() => setFocused(null)} autoCapitalize="none" autoCorrect={false} textContentType="username" placeholder="Tên đăng nhập của bạn" placeholderTextColor={colors.muted} style={styles.fieldInput} accessibilityLabel="Tên đăng nhập hoặc email" />
            </View>
            <Text style={styles.label}>MẬT KHẨU</Text>
            <View style={[styles.field, focused === 'password' && styles.fieldFocused]}>
              <Ionicons name="lock-closed-outline" size={19} color={focused === 'password' ? colors.forest : colors.muted} />
              <TextInput value={password} onChangeText={(value) => { setPassword(value); setError(''); }} onFocus={() => setFocused('password')} onBlur={() => setFocused(null)} secureTextEntry={!visible} autoCapitalize="none" placeholder="Nhập mật khẩu" placeholderTextColor={colors.muted} style={styles.fieldInput} accessibilityLabel="Mật khẩu" />
              <Pressable accessibilityRole="button" accessibilityLabel={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} onPress={() => setVisible((value) => !value)} style={styles.eyeButton}><Ionicons name={visible ? 'eye-off-outline' : 'eye-outline'} size={21} color={colors.leaf} /></Pressable>
            </View>
            {!!error && <Text style={styles.error}>{error}</Text>}
            {!cloudConfigured && !error && <Text style={styles.error}>Ứng dụng chưa được kết nối Supabase. Hãy kiểm tra cấu hình môi trường.</Text>}
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: busy || !cloudConfigured }} disabled={busy || !cloudConfigured} onPress={submit} style={({ pressed }) => [styles.button, pressed && styles.buttonPressed, !cloudConfigured && styles.buttonDisabled]}>
              {busy ? <ActivityIndicator color={colors.white} /> : <><Text style={styles.buttonText}>Đăng nhập</Text><Ionicons name="arrow-forward" size={19} color={colors.white} /></>}
            </Pressable>
          </View>
          <Text style={styles.note}>Chưa có tài khoản? Liên hệ admin của dòng họ.</Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.forest },
  keyboard: { flex: 1 },
  scroll: { flexGrow: 1, backgroundColor: colors.background },
  hero: { minHeight: 282, backgroundColor: colors.forest, overflow: 'hidden' },
  heroInner: { width: '100%', maxWidth: 460, alignSelf: 'center', paddingHorizontal: spacing.page, paddingTop: 38, paddingBottom: 55 },
  heroCircleOne: { position: 'absolute', width: 250, height: 250, borderRadius: 125, borderWidth: 1, borderColor: '#3C6758', right: -62, top: -120 },
  heroCircleTwo: { position: 'absolute', width: 180, height: 180, borderRadius: 90, borderWidth: 1, borderColor: '#3C6758', right: -26, top: -83 },
  brandMark: { width: 52, height: 52, borderRadius: 16, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center', marginBottom: 23 },
  brandEyebrow: { color: '#C9D9CB', fontSize: 10, fontWeight: '800', letterSpacing: 2 },
  brandTitle: { color: colors.white, fontSize: 34, fontWeight: '800', letterSpacing: -.7, marginTop: 5 },
  brandDescription: { color: '#D1DDD3', fontSize: 13, lineHeight: 19, marginTop: 5 },
  main: { width: '100%', maxWidth: 460, alignSelf: 'center', paddingHorizontal: spacing.page, marginTop: -28, paddingBottom: 30 },
  card: { backgroundColor: colors.paper, borderRadius: 23, borderWidth: 1, borderColor: colors.line, padding: 21 },
  title: { color: colors.ink, fontSize: 25, fontWeight: '800', letterSpacing: -.4 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 5, marginBottom: 24 },
  label: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 8 },
  field: { minHeight: 54, borderWidth: 1, borderColor: colors.line, borderRadius: 13, backgroundColor: colors.background, flexDirection: 'row', alignItems: 'center', gap: 10, paddingLeft: 14, marginBottom: 20 },
  fieldFocused: { borderColor: colors.leaf, backgroundColor: colors.paper },
  fieldInput: { flex: 1, minHeight: 52, color: colors.ink, fontSize: 14, paddingRight: 12 },
  eyeButton: { width: 48, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  error: { color: colors.danger, fontSize: 12, lineHeight: 18, marginTop: -9, marginBottom: 13 },
  button: { backgroundColor: colors.forest, minHeight: 54, borderRadius: 13, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 3 },
  buttonPressed: { backgroundColor: colors.forestDark },
  buttonDisabled: { opacity: .5 },
  buttonText: { color: colors.white, fontSize: 15, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 12, lineHeight: 18, textAlign: 'center', marginTop: 21 },
});
