import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { ActionButton, SectionTitle } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

export default function SettingsScreen() {
  const { data, updateClan, startFresh, resetSample, storageError } = useGenealogy();
  const [clanName, setClanName] = useState(data.clanName);
  const [origin, setOrigin] = useState(data.origin);

  function save() {
    if (!clanName.trim()) { Alert.alert('Thiếu tên dòng họ', 'Hãy nhập tên trước khi lưu.'); return; }
    updateClan(clanName.trim(), origin.trim());
    Alert.alert('Đã lưu', 'Thông tin dòng họ đã được cập nhật trên máy này.');
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.kicker}>CỘI NGUỒN</Text><Text style={styles.title}>Cài đặt</Text><Text style={styles.description}>Chỉnh thông tin chung cho phả hệ của dòng họ.</Text>
      <View style={styles.section}><SectionTitle title="Dòng họ của bạn" />
        <View style={styles.card}>
          <Text style={styles.label}>TÊN DÒNG HỌ</Text><TextInput value={clanName} onChangeText={setClanName} placeholder="Ví dụ: Dòng họ Nguyễn" placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel="Tên dòng họ" />
          <Text style={styles.label}>QUÊ GỐC</Text><TextInput value={origin} onChangeText={setOrigin} placeholder="Ví dụ: Nam Định" placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel="Quê gốc" />
          <ActionButton label="Lưu thông tin" icon="checkmark" onPress={save} />
        </View>
      </View>
      <View style={styles.section}><SectionTitle title="Dữ liệu" />
        <View style={styles.card}>
          <View style={styles.infoRow}><View style={styles.infoIcon}><Ionicons name="phone-portrait-outline" size={19} color={colors.leaf} /></View><View style={{ flex: 1 }}><Text style={styles.infoTitle}>Lưu trên thiết bị</Text><Text style={styles.infoText}>Thay đổi được giữ trên máy này. Phiên bản đầu chưa có tài khoản, đồng bộ hoặc sao lưu.</Text></View></View>
          {!!storageError && <Text style={styles.error}>{storageError}</Text>}
          <View style={styles.divider} />
          <Pressable accessibilityRole="button" style={styles.dangerRow} onPress={() => Alert.alert('Bắt đầu gia phả mới?', 'Toàn bộ dữ liệu hiện tại trên máy sẽ được thay bằng một phả hệ trống. Không thể hoàn tác.', [{ text: 'Hủy', style: 'cancel' }, { text: 'Tạo mới', style: 'destructive', onPress: () => { startFresh(); setClanName('Dòng họ của tôi'); setOrigin(''); } }])}>
            <Ionicons name="add-circle-outline" size={20} color={colors.danger} /><Text style={styles.dangerText}>Tạo phả hệ trống</Text><Ionicons name="chevron-forward" size={17} color={colors.muted} />
          </Pressable>
          <Pressable accessibilityRole="button" style={styles.dangerRow} onPress={() => Alert.alert('Khôi phục dữ liệu mẫu?', 'Toàn bộ dữ liệu hiện tại trên máy sẽ được thay bằng dữ liệu ví dụ. Không thể hoàn tác.', [{ text: 'Hủy', style: 'cancel' }, { text: 'Khôi phục', style: 'destructive', onPress: () => { resetSample(); setClanName('Dòng họ mẫu'); setOrigin('Nam Định'); } }])}>
            <Ionicons name="refresh-outline" size={20} color={colors.danger} /><Text style={styles.dangerText}>Khôi phục dữ liệu mẫu</Text><Ionicons name="chevron-forward" size={17} color={colors.muted} />
          </Pressable>
        </View>
      </View>
      <Text style={styles.footer}>CỘI NGUỒN · BẢN ĐẦU TIÊN</Text>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.page, paddingTop: 18, paddingBottom: 36 },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 }, title: { color: colors.ink, fontSize: 29, fontWeight: '800', marginTop: 6 }, description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8 },
  section: { marginTop: 30 }, card: { backgroundColor: colors.paper, borderRadius: 18, borderWidth: 1, borderColor: colors.line, padding: 17 },
  label: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 },
  input: { backgroundColor: colors.background, borderRadius: 12, borderWidth: 1, borderColor: colors.line, minHeight: 48, paddingHorizontal: 13, color: colors.ink, marginBottom: 18 },
  infoRow: { flexDirection: 'row', gap: 12 }, infoIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  infoTitle: { color: colors.ink, fontWeight: '800', fontSize: 14 }, infoText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 4 },
  divider: { height: 1, backgroundColor: colors.line, marginTop: 17, marginBottom: 4 },
  dangerRow: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 47 }, dangerText: { color: colors.danger, flex: 1, fontSize: 13, fontWeight: '700' },
  error: { color: colors.danger, fontSize: 12, marginTop: 8 }, footer: { color: colors.muted, textAlign: 'center', fontSize: 10, letterSpacing: 1.5, fontWeight: '800', marginTop: 30 },
});
