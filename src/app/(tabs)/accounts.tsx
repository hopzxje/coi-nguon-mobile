import { Ionicons } from '@expo/vector-icons';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { supabase } from '@/auth/supabase';
import { useGenealogy } from '@/data/GenealogyContext';
import { normalizeSearch } from '@/data/genealogy';
import { Avatar } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

type ManagedAccount = {
  user_id: string;
  username: string;
  person_id: string | null;
  role: 'admin' | 'member';
  must_change_password: boolean;
  created_at: string;
};

async function invoke(body: { action: string; userId?: string }) {
  if (!supabase) throw new Error('Chưa kết nối Supabase.');
  const { data, error } = await supabase.functions.invoke('manage-accounts', { body });
  if (error) throw new Error('Không kết nối được chức năng quản lý tài khoản.');
  if (data?.error) throw new Error(data.error);
  return data;
}

export default function AccountsScreen() {
  const { data, account } = useGenealogy();
  const [accounts, setAccounts] = useState<ManagedAccount[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [resetting, setResetting] = useState<string | null>(null);
  const peopleById = useMemo(() => new Map(data.people.map((person) => [person.id, person])), [data.people]);

  const load = useCallback(async () => {
    if (account?.role !== 'admin') return;
    setLoading(true); setError('');
    try {
      const result = await invoke({ action: 'list' });
      setAccounts(Array.isArray(result.accounts) ? result.accounts : []);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không tải được tài khoản.'); }
    finally { setLoading(false); }
  }, [account?.role]);

  useEffect(() => {
    if (account?.role !== 'admin') return;
    let active = true;
    invoke({ action: 'list' }).then((result) => {
      if (active) setAccounts(Array.isArray(result.accounts) ? result.accounts : []);
    }).catch((cause) => {
      if (active) setError(cause instanceof Error ? cause.message : 'Không tải được tài khoản.');
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [account?.role]);

  const filtered = accounts.filter((item) => {
    const personName = item.person_id ? peopleById.get(item.person_id)?.name ?? '' : '';
    const search = normalizeSearch(query.trim());
    return !search || normalizeSearch(`${item.username} ${personName}`).includes(search);
  });

  async function resetPassword(target: ManagedAccount) {
    if (resetting) return;
    setResetting(target.user_id);
    try {
      const result = await invoke({ action: 'reset-password', userId: target.user_id });
      setAccounts((current) => current.map((item) => item.user_id === target.user_id ? { ...item, must_change_password: true } : item));
      const message = `Tên đăng nhập: ${result.username}\nMật khẩu tạm: ${result.temporaryPassword}\nHãy gửi riêng cho thành viên. Họ phải đổi mật khẩu khi đăng nhập.`;
      if (Platform.OS === 'web') globalThis.alert(message);
      else Alert.alert('Đã đặt lại mật khẩu', message);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : 'Vui lòng thử lại.';
      if (Platform.OS === 'web') globalThis.alert(message);
      else Alert.alert('Không đặt lại được', message);
    }
    finally { setResetting(null); }
  }

  function confirmReset(target: ManagedAccount) {
    const name = target.person_id ? peopleById.get(target.person_id)?.name ?? target.username : target.username;
    const message = `Đặt lại mật khẩu của ${name} về năm sinh? Người này sẽ phải đổi mật khẩu khi đăng nhập lại.`;
    if (Platform.OS === 'web') {
      if (globalThis.confirm(message)) void resetPassword(target);
      return;
    }
    Alert.alert('Đặt lại mật khẩu', message, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đặt lại', onPress: () => void resetPassword(target) },
    ]);
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
      <View style={styles.header}><View><Text style={styles.kicker}>QUẢN TRỊ GIA PHẢ</Text><Text style={styles.title}>Tài khoản</Text></View>
        <Pressable accessibilityRole="button" accessibilityLabel="Tải lại tài khoản" onPress={() => void load()} style={styles.refresh}><Ionicons name="refresh-outline" size={20} color={colors.forest} /></Pressable>
      </View>
      <View style={styles.search}><Ionicons name="search-outline" size={19} color={colors.muted} /><TextInput value={query} onChangeText={setQuery} placeholder="Tìm tên hoặc tài khoản" placeholderTextColor={colors.muted} style={styles.searchInput} accessibilityLabel="Tìm tài khoản" /></View>
      <View style={styles.sectionHead}><Text style={styles.sectionTitle}>Trong hệ thống</Text><Text style={styles.count}>{filtered.length} tài khoản</Text></View>
      {!!error && <View style={styles.messageCard}><Text style={styles.error}>{error}</Text><Pressable accessibilityRole="button" onPress={() => void load()}><Text style={styles.retry}>Thử lại</Text></Pressable></View>}
      {loading && <Text style={styles.message}>Đang tải tài khoản...</Text>}
      {!loading && !error && (filtered.length ? <View style={styles.list}>{filtered.map((item, index) => {
        const person = item.person_id ? peopleById.get(item.person_id) : undefined;
        return <View key={item.user_id} style={[styles.row, index > 0 && styles.separator]}>
          <Avatar person={person} size={42} />
          <View style={styles.rowBody}>
            <Text style={styles.name} numberOfLines={1}>{person?.name ?? item.username}</Text>
            <Text style={styles.username} numberOfLines={1}>{item.username}</Text>
            <Text style={styles.status}>{item.role === 'admin' ? 'Quản trị viên' : item.must_change_password ? 'Chưa đổi mật khẩu' : 'Thành viên'}</Text>
          </View>
          {item.role === 'member' && !!person && !person.deathYear && <Pressable accessibilityRole="button" accessibilityLabel={`Đặt lại mật khẩu cho ${person.name}`} disabled={resetting !== null} onPress={() => confirmReset(item)} style={[styles.resetButton, resetting === item.user_id && styles.disabled]}><Ionicons name="key-outline" size={19} color={colors.forest} /></Pressable>}
        </View>;
      })}</View> : <View style={styles.messageCard}><Text style={styles.message}>{query ? 'Không tìm thấy tài khoản phù hợp.' : 'Chưa có tài khoản nào.'}</Text></View>)}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.page, paddingTop: 20, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  title: { color: colors.ink, fontSize: 28, fontWeight: '800', marginTop: 7 },
  refresh: { width: 44, height: 44, borderRadius: 13, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  search: { minHeight: 52, borderRadius: 14, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24 },
  searchInput: { flex: 1, color: colors.ink, fontSize: 14, paddingVertical: 0 },
  sectionHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, marginBottom: 14 },
  sectionTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' },
  count: { color: colors.muted, fontSize: 12 },
  list: { backgroundColor: colors.paper, borderRadius: 18, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 14 },
  row: { minHeight: 84, flexDirection: 'row', alignItems: 'center', gap: 11 },
  separator: { borderTopWidth: 1, borderTopColor: colors.line },
  rowBody: { flex: 1, minWidth: 0 },
  name: { color: colors.ink, fontSize: 14, fontWeight: '700' },
  username: { color: colors.muted, fontSize: 12, marginTop: 3 },
  status: { color: colors.leaf, fontSize: 11, fontWeight: '700', marginTop: 4 },
  resetButton: { width: 44, height: 44, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  disabled: { opacity: .5 },
  messageCard: { backgroundColor: colors.paper, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 20 },
  message: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  error: { color: colors.danger, fontSize: 13, lineHeight: 19 },
  retry: { color: colors.leaf, fontSize: 13, fontWeight: '700', marginTop: 12 },
});
