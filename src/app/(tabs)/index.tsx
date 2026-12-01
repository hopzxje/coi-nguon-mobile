import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { generationOf, lifeYears } from '@/data/genealogy';
import { buildTreeLayout, chartMembersOf } from '@/data/treeLayout';
import { ActionButton, Avatar, Eyebrow, SectionTitle } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

export default function HomeScreen() {
  const { data, ready, storageError, canEdit } = useGenealogy();
  const members = chartMembersOf(data.people);
  const roots = members.filter((person) => !person.lineageParentId);
  const maxGeneration = Math.max(0, ...members.map((person) => generationOf(person, data.people)));
  const firstRoot = roots[0];
  const branches = roots.length > 1 ? roots : firstRoot ? members.filter((person) => person.lineageParentId === firstRoot.id && person.gender === 'male') : [];

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topline}>
        <View style={styles.brandMark}><Ionicons name="leaf-outline" size={22} color={colors.paper} /></View>
        <View style={{ flex: 1 }}><Eyebrow>CỘI NGUỒN</Eyebrow><Text style={styles.greeting}>Gìn giữ mạch nguồn</Text></View>
        {canEdit && <Pressable accessibilityRole="button" accessibilityLabel="Thêm thành viên" style={styles.topAdd} onPress={() => router.push('/person/form')}>
          <Ionicons name="add" size={24} color={colors.forest} />
        </Pressable>}
      </View>

      <View style={styles.hero}>
        <View style={styles.heroCircleOne} /><View style={styles.heroCircleTwo} />
        <Eyebrow light>GIA PHẢ DÒNG HỌ</Eyebrow>
        <Text style={styles.heroTitle}>{data.clanName}</Text>
        <Text style={styles.heroSub}>{data.origin ? `Khởi nguồn từ ${data.origin}` : 'Nơi lưu giữ câu chuyện của mỗi thế hệ'}</Text>
        <Pressable accessibilityRole="button" onPress={() => router.push('/tree')} style={styles.heroLink}>
          <Text style={styles.heroLinkText}>Xem phả hệ tổng quát</Text><Ionicons name="arrow-forward" size={18} color={colors.forest} />
        </Pressable>
      </View>

      {storageError && <Text style={styles.warning}>{storageError}</Text>}
      {!ready && <Text style={styles.loading}>Đang mở gia phả trên máy...</Text>}

      <View style={styles.stats}>
        <Stat number={members.length} label="Thành viên" icon="people-outline" />
        <Stat number={maxGeneration} label="Thế hệ" icon="layers-outline" />
        <Stat number={branches.length} label="Chi họ" icon="git-branch-outline" />
      </View>

      <View style={styles.section}>
        <SectionTitle title="Các chi trong dòng họ" action="Xem cây" onAction={() => router.push('/tree')} />
        {branches.length ? branches.map((person, index) => (
          <Pressable key={person.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/tree', params: { branch: person.id } })} style={styles.branch}>
            <View style={styles.branchNumber}><Text style={styles.branchNumberText}>{String(index + 1).padStart(2, '0')}</Text></View>
            <View style={{ flex: 1 }}><Text style={styles.branchTitle}>{roots.length > 1 ? 'Nhánh' : 'Chi'} {person.name}</Text><Text style={styles.branchMeta}>{buildTreeLayout(data.people, person.id).memberCount} người · Từ đời {generationOf(person, data.people)}</Text></View>
            <Ionicons name="chevron-forward" size={19} color={colors.muted} />
          </Pressable>
        )) : <Text style={styles.hint}>Thêm con cháu của vị thủy tổ để tạo các chi.</Text>}
      </View>

      <View style={styles.section}>
        <SectionTitle title="Khởi nguồn" />
        {firstRoot ? <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/person/[id]', params: { id: firstRoot.id } })} style={styles.founder}>
          <Avatar person={firstRoot} size={56} />
          <View style={{ flex: 1 }}><Text style={styles.founderName}>{firstRoot.name}</Text><Text style={styles.founderMeta}>Đời thứ nhất · {lifeYears(firstRoot)}</Text></View>
          <Ionicons name="arrow-forward" size={20} color={colors.leaf} />
        </Pressable> : <Text style={styles.hint}>Chưa có thành viên trong phả hệ.</Text>}
      </View>
      {canEdit && <ActionButton label="Thêm thành viên" icon="person-add-outline" onPress={() => router.push('/person/form')} />}
      {!data.people.length && <Text style={styles.sampleNote}>Gia phả chưa có thành viên. Admin sẽ bổ sung hồ sơ cho dòng họ.</Text>}
    </ScrollView>
  </SafeAreaView>;
}

function Stat({ number, label, icon }: { number: number; label: string; icon: keyof typeof Ionicons.glyphMap }) {
  return <View style={styles.stat}><Ionicons name={icon} size={20} color={colors.leaf} /><Text style={styles.statNumber}>{number}</Text><Text style={styles.statLabel}>{label}</Text></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.page, paddingTop: 18, paddingBottom: 32 },
  topline: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  brandMark: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center' },
  greeting: { fontSize: 15, color: colors.ink, fontWeight: '600', marginTop: 3 },
  topAdd: { width: 42, height: 42, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  hero: { minHeight: 237, padding: 24, borderRadius: 24, backgroundColor: colors.forest, overflow: 'hidden', justifyContent: 'center' },
  heroCircleOne: { position: 'absolute', width: 250, height: 250, borderRadius: 125, borderWidth: 1, borderColor: '#3C6758', right: -75, top: -100 },
  heroCircleTwo: { position: 'absolute', width: 190, height: 190, borderRadius: 95, borderWidth: 1, borderColor: '#3C6758', right: -45, top: -68 },
  heroTitle: { color: colors.white, fontSize: 30, fontWeight: '800', letterSpacing: -.8, marginTop: 11, marginBottom: 7 },
  heroSub: { color: '#D1DDD3', fontSize: 14, lineHeight: 21, marginBottom: 21 },
  heroLink: { height: 43, borderRadius: 13, backgroundColor: '#F7F4EB', flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', paddingHorizontal: 15, gap: 10 },
  heroLinkText: { color: colors.forest, fontSize: 13, fontWeight: '800' },
  warning: { marginTop: 12, color: colors.danger }, loading: { marginTop: 12, color: colors.muted },
  stats: { flexDirection: 'row', gap: 9, marginTop: 16 },
  stat: { flex: 1, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 18, padding: 14, minHeight: 111 },
  statNumber: { color: colors.ink, fontSize: 23, fontWeight: '800', marginTop: 9 }, statLabel: { color: colors.muted, fontSize: 11, marginTop: 2 },
  section: { marginTop: 31 },
  branch: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, padding: 13, borderRadius: 16, flexDirection: 'row', alignItems: 'center', gap: 13, marginBottom: 9 },
  branchNumber: { width: 42, height: 42, borderRadius: 13, backgroundColor: colors.goldLight, alignItems: 'center', justifyContent: 'center' },
  branchNumberText: { color: colors.gold, fontSize: 15, fontWeight: '800' },
  branchTitle: { color: colors.ink, fontSize: 14, fontWeight: '700' }, branchMeta: { color: colors.muted, fontSize: 12, marginTop: 3 },
  founder: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 17, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 13 },
  founderName: { color: colors.ink, fontSize: 16, fontWeight: '800' }, founderMeta: { color: colors.muted, fontSize: 12, marginTop: 4 },
  hint: { color: colors.muted, lineHeight: 21 },
  sampleNote: { color: colors.muted, fontSize: 11, lineHeight: 17, textAlign: 'center', marginTop: 19 },
});
