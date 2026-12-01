import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { useAuth } from '@/auth/AuthContext';
import { ActionButton, SectionTitle } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';
import { formatReminderTime, reminderTimeOf } from '@/data/reminderTime';
import type { ReminderTime } from '@/data/types';

export default function SettingsScreen() {
  const { data, updateClan, updateReminderTime, storageError, account, canEdit, refresh } = useGenealogy();
  const { signOut } = useAuth();
  const [clanName, setClanName] = useState(data.clanName);
  const [origin, setOrigin] = useState(data.origin);

  async function save() {
    if (!clanName.trim()) { Alert.alert('Thiếu tên dòng họ', 'Hãy nhập tên trước khi lưu.'); return; }
    try { await updateClan(clanName.trim(), origin.trim()); Alert.alert('Đã lưu', 'Thông tin dòng họ đã được cập nhật cho mọi thành viên.'); }
    catch (cause) { Alert.alert('Không lưu được', cause instanceof Error ? cause.message : 'Vui lòng thử lại.'); }
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.kicker}>QUẢN TRỊ GIA PHẢ</Text><Text style={styles.title}>Cấu hình</Text><Text style={styles.description}>Thông tin dòng họ và lịch nhắc cho mọi thành viên.</Text>
      <View style={styles.section}><SectionTitle title="Dòng họ của bạn" />
        <View style={styles.card}>
          <Text style={styles.label}>TÊN DÒNG HỌ</Text><TextInput editable={canEdit} value={clanName} onChangeText={setClanName} placeholder="Ví dụ: Dòng họ Nguyễn" placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel="Tên dòng họ" />
          <Text style={styles.label}>QUÊ GỐC</Text><TextInput editable={canEdit} value={origin} onChangeText={setOrigin} placeholder="Ví dụ: Nam Định" placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel="Quê gốc" />
          {canEdit && <ActionButton label="Lưu thông tin" icon="checkmark" onPress={save} />}
        </View>
      </View>
      <View style={styles.section}><SectionTitle title="Nhắc lịch" />
        <View style={styles.card}>
          <ReminderTimeEditor key={formatReminderTime(reminderTimeOf(data))} savedTime={reminderTimeOf(data)} onSave={updateReminderTime} />
        </View>
      </View>
      <View style={styles.section}><SectionTitle title="Tài khoản" /><View style={styles.card}>
        <View style={styles.accountHead}><View style={styles.accountIcon}><Ionicons name="person-outline" size={20} color={colors.forest} /></View><View style={{ flex: 1 }}><Text style={styles.infoTitle}>{account?.username}</Text>
        <Text style={styles.infoText}>{account?.role === 'admin' ? 'Quản trị viên · Có thể thêm và sửa gia phả' : 'Thành viên · Có thể xem gia phả'}</Text>
        </View></View>
        <View style={styles.divider} />
        <Pressable accessibilityRole="button" onPress={() => refresh()} style={styles.dangerRow}><Ionicons name="sync-outline" size={19} color={colors.leaf} /><Text style={[styles.dangerText, { color: colors.leaf }]}>Tải lại gia phả</Text><Ionicons name="chevron-forward" size={17} color={colors.muted} /></Pressable>
        <Pressable accessibilityRole="button" onPress={() => signOut().catch(() => Alert.alert('Không đăng xuất được', 'Vui lòng thử lại.'))} style={styles.dangerRow}><Ionicons name="log-out-outline" size={20} color={colors.danger} /><Text style={styles.dangerText}>Đăng xuất</Text><Ionicons name="chevron-forward" size={17} color={colors.muted} /></Pressable>
      </View></View>
      <View style={styles.section}><SectionTitle title="Dữ liệu" />
        <View style={styles.card}>
          <View style={styles.infoRow}><View style={styles.infoIcon}><Ionicons name="cloud-outline" size={19} color={colors.leaf} /></View><View style={{ flex: 1 }}><Text style={styles.infoTitle}>Gia phả dùng chung</Text><Text style={styles.infoText}>Thành viên có tài khoản xem cùng một gia phả. Admin quản lý nội dung.</Text></View></View>
          {!!storageError && <Text style={styles.error}>{storageError}</Text>}
        </View>
      </View>
      <Text style={styles.footer}>CỘI NGUỒN · BẢN ĐẦU TIÊN</Text>
    </ScrollView>
  </SafeAreaView>;
}

function ReminderTimeEditor({ savedTime, onSave }: { savedTime: ReminderTime; onSave: (time: ReminderTime) => Promise<void> }) {
  const [hour, setHour] = useState(String(savedTime.hour).padStart(2, '0'));
  const [minute, setMinute] = useState(String(savedTime.minute).padStart(2, '0'));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function saveTime() {
    if (busy) return;
    if (!/^\d{1,2}$/.test(hour) || !/^\d{1,2}$/.test(minute)
      || Number(hour) > 23 || Number(minute) > 59) {
      setError('Nhập giờ từ 00–23 và phút từ 00–59.');
      return;
    }
    setBusy(true); setError('');
    try {
      await onSave({ hour: Number(hour), minute: Number(minute) });
      Alert.alert('Đã lưu', 'Giờ nhắc sẽ được cập nhật cho các thành viên khi app của họ đang mở hoặc được mở lại.');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Không lưu được giờ nhắc.');
    } finally { setBusy(false); }
  }

  return <>
    <Text style={styles.infoText}>Nhắc trước rằm họ và sự kiện 1 ngày. Giờ được tính theo điện thoại của từng thành viên.</Text>
    <View style={styles.timeRow}>
      <View style={styles.timeField}><Text style={styles.label}>GIỜ</Text><TextInput value={hour} onChangeText={setHour} keyboardType="number-pad" maxLength={2} style={styles.timeInput} accessibilityLabel="Giờ thông báo" /></View>
      <Text style={styles.timeColon}>:</Text>
      <View style={styles.timeField}><Text style={styles.label}>PHÚT</Text><TextInput value={minute} onChangeText={setMinute} keyboardType="number-pad" maxLength={2} style={styles.timeInput} accessibilityLabel="Phút thông báo" /></View>
    </View>
    {!!error && <Text style={styles.error}>{error}</Text>}
    <Pressable accessibilityRole="button" disabled={busy} onPress={() => void saveTime()} style={[styles.timeButton, busy && styles.disabledButton]}><Text style={styles.timeButtonText}>{busy ? 'Đang lưu...' : 'Lưu giờ nhắc'}</Text></Pressable>
  </>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.page, paddingTop: 20, paddingBottom: 40 },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.6 }, title: { color: colors.ink, fontSize: 28, fontWeight: '800', marginTop: 7 }, description: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 7 },
  section: { marginTop: 28 }, card: { backgroundColor: colors.paper, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 18 },
  label: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 },
  input: { backgroundColor: colors.background, borderRadius: 12, borderWidth: 1, borderColor: colors.line, minHeight: 50, paddingHorizontal: 14, color: colors.ink, fontSize: 15, marginBottom: 18 },
  infoRow: { flexDirection: 'row', gap: 12 }, infoIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  accountHead: { flexDirection: 'row', alignItems: 'center', gap: 12 }, accountIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  infoTitle: { color: colors.ink, fontWeight: '700', fontSize: 15 }, infoText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 4 },
  divider: { height: 1, backgroundColor: colors.line, marginTop: 17, marginBottom: 4 },
  dangerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }, dangerText: { color: colors.danger, flex: 1, fontSize: 14, fontWeight: '700' },
  error: { color: colors.danger, fontSize: 12, marginTop: 8 }, footer: { color: colors.muted, textAlign: 'center', fontSize: 10, letterSpacing: 1.5, fontWeight: '800', marginTop: 30 },
  timeRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 12, marginTop: 20, marginBottom: 18 },
  timeField: { flex: 1 },
  timeInput: { backgroundColor: colors.background, borderRadius: 12, borderWidth: 1, borderColor: colors.line, minHeight: 56, textAlign: 'center', color: colors.ink, fontSize: 21, fontWeight: '700' },
  timeColon: { color: colors.ink, fontSize: 22, fontWeight: '800', paddingBottom: 10 },
  timeButton: { minHeight: 50, borderRadius: 14, backgroundColor: colors.forest, justifyContent: 'center', alignItems: 'center' },
  disabledButton: { opacity: .6 },
  timeButtonText: { color: colors.white, fontSize: 14, fontWeight: '700' },
});
