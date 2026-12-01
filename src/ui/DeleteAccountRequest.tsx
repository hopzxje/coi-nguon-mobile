import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/auth/AuthContext';
import { supabase } from '@/auth/supabase';
import { useGenealogy } from '@/data/GenealogyContext';
import { colors } from './theme';

export function DeleteAccountRequest() {
  const { session } = useAuth();
  const { account } = useGenealogy();
  const [requestedAt, setRequestedAt] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!supabase || !session) return;
    let active = true;
    supabase.from('account_deletion_requests').select('requested_at').eq('user_id', session.user.id).maybeSingle()
      .then(({ data }) => { if (active) setRequestedAt(data?.requested_at ?? null); });
    return () => { active = false; };
  }, [session]);

  if (!supabase || !session || !account) return null;

  async function submit() {
    if (!supabase || !session || !account) return;
    setBusy(true);
    setError('');
    const { data, error: insertError } = await supabase.from('account_deletion_requests')
      .insert({ user_id: session.user.id, clan_id: account.clan_id }).select('requested_at').single();
    setBusy(false);
    if (insertError) {
      setError('Không gửi được yêu cầu. Vui lòng thử lại.');
      return;
    }
    setRequestedAt(data.requested_at);
    setConfirming(false);
  }

  return <View style={styles.box}>
    <Text style={styles.title}>Xóa tài khoản</Text>
    {requestedAt ? <Text style={styles.body}>Đã gửi yêu cầu xóa tài khoản. Quản trị viên dòng họ sẽ xử lý trong vòng 30 ngày và xác nhận khi hoàn tất.</Text> : <>
      <Text style={styles.body}>Bạn có thể yêu cầu xóa tài khoản và dữ liệu cá nhân liên quan. Quản trị viên dòng họ sẽ xử lý trong vòng 30 ngày.</Text>
      {confirming && <Text style={styles.warning}>Sau khi xử lý, bạn sẽ không thể đăng nhập bằng tài khoản này.</Text>}
      <Pressable accessibilityRole="button" disabled={busy} onPress={() => confirming ? void submit() : setConfirming(true)} style={styles.action}>
        <Text style={styles.actionText}>{busy ? 'Đang gửi...' : confirming ? 'Xác nhận gửi yêu cầu' : 'Yêu cầu xóa tài khoản'}</Text>
      </Pressable>
      {confirming && <Pressable accessibilityRole="button" onPress={() => setConfirming(false)}><Text style={styles.cancel}>Hủy</Text></Pressable>}
    </>}
    {!!error && <Text style={styles.error}>{error}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  box: { marginTop: 22, borderTopWidth: 1, borderColor: colors.line, paddingTop: 18 },
  title: { color: colors.ink, fontSize: 14, fontWeight: '800' },
  body: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 7 },
  warning: { color: colors.danger, fontSize: 12, lineHeight: 18, marginTop: 8 },
  action: { marginTop: 14, minHeight: 46, borderWidth: 1, borderColor: colors.danger, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actionText: { color: colors.danger, fontSize: 13, fontWeight: '700' },
  cancel: { color: colors.muted, fontSize: 13, textAlign: 'center', padding: 12 },
  error: { color: colors.danger, fontSize: 12, marginTop: 8 },
});
