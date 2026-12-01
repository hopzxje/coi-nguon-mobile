import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/auth/AuthContext';
import { useGenealogy } from '@/data/GenealogyContext';
import { colors, spacing } from '@/ui/theme';
import { DeleteAccountRequest } from '@/ui/DeleteAccountRequest';

export default function AccountScreen() {
  const { account, data, cloud, refresh } = useGenealogy();
  const { signOut } = useAuth();
  const myPerson = data.people.find((person) => person.id === account?.person_id);

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.kicker}>CỘI NGUỒN</Text>
      <Text style={styles.title}>Tài khoản</Text>
      <Text style={styles.description}>Thông tin đăng nhập và hồ sơ của bạn.</Text>
      <View style={styles.card}>
        <View style={styles.avatar}><Ionicons name="person-outline" size={27} color={colors.forest} /></View>
        <Text style={styles.name}>{myPerson?.name ?? account?.username ?? 'Dữ liệu trên thiết bị'}</Text>
        <Text style={styles.role}>{cloud ? 'Thành viên · Xem gia phả' : 'Chế độ lưu trên thiết bị'}</Text>
        {!!account?.username && <Text style={styles.username}>Tên đăng nhập: {account.username}</Text>}
      </View>
      {!!myPerson && <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/person/[id]', params: { id: myPerson.id } })} style={styles.row}>
        <Ionicons name="id-card-outline" size={20} color={colors.leaf} /><Text style={styles.rowText}>Xem hồ sơ của tôi</Text><Ionicons name="chevron-forward" size={17} color={colors.muted} />
      </Pressable>}
      {cloud && <>
        <Pressable accessibilityRole="button" onPress={() => refresh().catch(() => Alert.alert('Không tải lại được', 'Vui lòng thử lại.'))} style={styles.row}>
          <Ionicons name="sync-outline" size={20} color={colors.leaf} /><Text style={styles.rowText}>Tải lại gia phả</Text><Ionicons name="chevron-forward" size={17} color={colors.muted} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => signOut().catch(() => Alert.alert('Không đăng xuất được', 'Vui lòng thử lại.'))} style={styles.row}>
          <Ionicons name="log-out-outline" size={20} color={colors.danger} /><Text style={[styles.rowText, { color: colors.danger }]}>Đăng xuất</Text><Ionicons name="chevron-forward" size={17} color={colors.muted} />
        </Pressable>
      </>}
      {cloud && <DeleteAccountRequest />}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.page, paddingTop: 18, paddingBottom: 36 },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: colors.ink, fontSize: 29, fontWeight: '800', marginTop: 6 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8, marginBottom: 24 },
  card: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 20, marginBottom: 17 },
  avatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.ink, fontSize: 18, fontWeight: '800', marginTop: 14 },
  role: { color: colors.leaf, fontSize: 12, fontWeight: '700', marginTop: 4 },
  username: { color: colors.muted, fontSize: 12, marginTop: 12 },
  row: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 14, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, paddingHorizontal: 15, marginBottom: 8 },
  rowText: { flex: 1, color: colors.ink, fontSize: 13, fontWeight: '700' },
});
