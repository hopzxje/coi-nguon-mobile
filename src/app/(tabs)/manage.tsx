import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { ActionButton, Avatar, SectionTitle } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

export default function ManageScreen() {
  const { data } = useGenealogy();
  const recent = data.people.slice(-5).reverse();

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.kicker}>QUẢN TRỊ GIA PHẢ</Text>
      <Text style={styles.title}>Thêm người</Text>
      <Text style={styles.description}>Ghi thêm thành viên và người phối ngẫu vào phả hệ.</Text>
      <View style={styles.hero}>
        <View style={styles.heroTop}>
          <View style={styles.heroIcon}><Ionicons name="people-outline" size={26} color={colors.forest} /></View>
          <Text style={styles.heroCount}>{data.people.length} hồ sơ</Text>
        </View>
        <Text style={styles.heroTitle}>Tiếp nối câu chuyện dòng họ</Text>
        <Text style={styles.heroBody}>Thêm một người, chọn chi và đời để họ xuất hiện đúng vị trí trong cây phả hệ.</Text>
        <ActionButton label="Thêm người mới" subtle onPress={() => router.push('/person/form')} />
      </View>
      <View style={styles.section}>
        <SectionTitle title="Thêm gần đây" />
        {recent.length ? <View style={styles.list}>{recent.map((person, index) => <Pressable
          key={person.id}
          accessibilityRole="button"
          onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })}
          style={({ pressed }) => [styles.row, index > 0 && styles.rowBorder, pressed && styles.rowPressed]}
        >
          <Avatar person={person} size={42} />
          <View style={styles.rowInfo}>
            <Text style={styles.name} numberOfLines={1}>{person.name}</Text>
            <Text style={styles.meta}>{person.inClan ? 'Người trong họ' : 'Người phối ngẫu'}{person.birthYear ? ` · ${person.birthYear}` : ''}</Text>
          </View>
          <Ionicons name="chevron-forward" size={17} color={colors.muted} />
        </Pressable>)}</View> : <View style={styles.empty}>
          <View style={styles.emptyIcon}><Ionicons name="git-branch-outline" size={22} color={colors.leaf} /></View>
          <Text style={styles.emptyTitle}>Chưa có hồ sơ nào</Text>
          <Text style={styles.emptyText}>Hãy thêm người đầu tiên để bắt đầu cây phả hệ.</Text>
        </View>}
      </View>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.page, paddingTop: 20, paddingBottom: 40 },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.6 },
  title: { color: colors.ink, fontSize: 28, fontWeight: '800', marginTop: 7 },
  description: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 7, marginBottom: 24 },
  hero: { backgroundColor: colors.forest, borderRadius: 22, padding: 20 },
  heroTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  heroIcon: { width: 48, height: 48, borderRadius: 15, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  heroCount: { color: '#D7E6DA', fontSize: 12, fontWeight: '700', marginTop: 4 },
  heroTitle: { color: colors.white, fontSize: 20, lineHeight: 27, fontWeight: '800', marginTop: 20 },
  heroBody: { color: '#D7E6DA', fontSize: 13, lineHeight: 20, marginTop: 7, marginBottom: 20 },
  section: { marginTop: 30 },
  list: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 18, paddingHorizontal: 14 },
  row: { minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowBorder: { borderTopWidth: 1, borderTopColor: colors.line },
  rowPressed: { opacity: .7 },
  rowInfo: { flex: 1 },
  name: { color: colors.ink, fontWeight: '700', fontSize: 14 },
  meta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  empty: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 22, alignItems: 'center' },
  emptyIcon: { width: 46, height: 46, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: colors.ink, fontSize: 15, fontWeight: '700', marginTop: 12 },
  emptyText: { color: colors.muted, fontSize: 13, textAlign: 'center', lineHeight: 19, marginTop: 5 },
});
