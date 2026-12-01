import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { generationOf, lifeYears } from '@/data/genealogy';
import { Person } from '@/data/types';
import { ActionButton, Avatar, EmptyState, SectionTitle } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

export default function PersonScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, canEdit } = useGenealogy();
  const person = data.people.find((item) => item.id === id);
  if (!person) return <SafeAreaView style={styles.safe}><View style={styles.notFound}><EmptyState icon="person-outline" title="Không tìm thấy hồ sơ" description="Người này có thể đã bị thay đổi trong dữ liệu." /><ActionButton label="Về danh sách" onPress={() => router.replace('/people')} /></View></SafeAreaView>;
  const parent = data.people.find((item) => item.id === person.lineageParentId);
  const possibleOtherParents = parent ? data.people.filter((item) => item.spouseOfId === parent.id) : [];
  const otherParent = data.people.find((item) => item.id === person.otherParentId) ?? (possibleOtherParents.length === 1 ? possibleOtherParents[0] : undefined);
  const spouseTarget = data.people.find((item) => item.id === person.spouseOfId);
  const spouses = person.inClan ? data.people.filter((item) => item.spouseOfId === person.id) : spouseTarget ? [spouseTarget] : [];
  const showsChildren = person.inClan ? person.gender === 'male' : spouseTarget?.gender === 'male';
  const children = showsChildren ? data.people.filter((item) => item.lineageParentId === person.id || item.otherParentId === person.id || (!person.inClan && spouseTarget && item.lineageParentId === spouseTarget.id && data.people.filter((candidate) => candidate.spouseOfId === spouseTarget.id).length === 1)) : [];
  const siblings = parent ? data.people.filter((item) => item.lineageParentId === parent.id && item.id !== person.id) : [];
  const generation = person.inClan ? generationOf(person, data.people) : spouseTarget ? generationOf(spouseTarget, data.people) : 0;

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.nav}><Pressable accessibilityRole="button" accessibilityLabel="Quay lại" style={styles.navButton} onPress={() => router.back()}><Ionicons name="arrow-back" size={20} color={colors.forest} /></Pressable><Text style={styles.navTitle}>Hồ sơ thành viên</Text>{canEdit ? <Pressable accessibilityRole="button" accessibilityLabel="Sửa hồ sơ" style={styles.navButton} onPress={() => router.push({ pathname: '/person/form', params: { id: person.id } })}><Ionicons name="create-outline" size={20} color={colors.forest} /></Pressable> : <View style={styles.navButton} />}</View>
      <View style={styles.profile}>
        <Avatar person={person} size={80} />
        <Text style={styles.role}>{person.inClan ? `THẾ HỆ THỨ ${generation}` : 'NGƯỜI PHỐI NGẪU'}</Text>
        <Text style={styles.name}>{person.name}</Text>
        <Text style={styles.years}>{lifeYears(person)}</Text>
        {person.hometown ? <View style={styles.place}><Ionicons name="location-outline" size={15} color={colors.leaf} /><Text style={styles.placeText}>{person.hometown}</Text></View> : null}
      </View>
      <View style={styles.quickFacts}>
        <Fact label="Đời" value={generation ? String(generation).padStart(2, '0') : '—'} />
        <View style={styles.factDivider} />
        <Fact label="Con cái" value={String(children.length).padStart(2, '0')} />
        <View style={styles.factDivider} />
        <Fact label="Anh chị em" value={String(siblings.length).padStart(2, '0')} />
      </View>
      {person.biography ? <View style={styles.section}><SectionTitle title="Câu chuyện" /><Text style={styles.biography}>{person.biography}</Text></View> : null}
      <View style={styles.section}><SectionTitle title="Quan hệ gia đình" />
        <View style={styles.relCard}>
          <Text style={styles.relLabel}>CHA / MẸ TRONG DÒNG HỌ</Text>
          {parent || otherParent ? <>{parent && <Relative person={parent} />}{otherParent && <Relative person={otherParent} />}</> : <Text style={styles.relEmpty}>Chưa ghi nhận</Text>}
          <View style={styles.divider} /><Text style={styles.relLabel}>PHỐI NGẪU</Text>
          {spouses.length ? spouses.map((item) => <Relative key={item.id} person={item} />) : <Text style={styles.relEmpty}>Chưa ghi nhận</Text>}
          {showsChildren && <><View style={styles.divider} /><Text style={styles.relLabel}>CON CÁI TRONG DÒNG HỌ</Text>
            {children.length ? children.map((item) => <Relative key={item.id} person={item} />) : <Text style={styles.relEmpty}>Chưa ghi nhận</Text>}</>}
        </View>
      </View>
      {person.inClan && <ActionButton label="Mở cây phả hệ" icon="git-network-outline" subtle onPress={() => router.push('/tree')} />}
      <View style={{ height: 22 }} />
    </ScrollView>
  </SafeAreaView>;
}

function Fact({ label, value }: { label: string; value: string }) { return <View style={styles.fact}><Text style={styles.factValue}>{value}</Text><Text style={styles.factLabel}>{label}</Text></View>; }
function Relative({ person }: { person: Person }) { return <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })} style={styles.relative}><Avatar person={person} size={39} /><View style={{ flex: 1 }}><Text style={styles.relativeName}>{person.name}</Text><Text style={styles.relativeYears}>{lifeYears(person)}</Text></View><Ionicons name="chevron-forward" size={17} color={colors.muted} /></Pressable>; }

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, content: { paddingHorizontal: spacing.page, paddingBottom: 24 },
  notFound: { flex: 1, justifyContent: 'center', padding: 20, gap: 18 },
  nav: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 13 },
  navButton: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  navTitle: { color: colors.ink, fontWeight: '700', fontSize: 15 },
  profile: { alignItems: 'center', paddingTop: 28, paddingBottom: 24 },
  role: { color: colors.leaf, fontSize: 10, letterSpacing: 2, fontWeight: '800', marginTop: 17 },
  name: { color: colors.ink, fontSize: 29, fontWeight: '800', letterSpacing: -.7, textAlign: 'center', marginTop: 7 },
  years: { color: colors.muted, fontSize: 14, marginTop: 5 },
  place: { marginTop: 13, backgroundColor: colors.mint, borderRadius: 100, paddingHorizontal: 12, paddingVertical: 6, flexDirection: 'row', alignItems: 'center', gap: 4 },
  placeText: { color: colors.leaf, fontSize: 12, fontWeight: '700' },
  quickFacts: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, borderRadius: 17, paddingVertical: 15 },
  fact: { flex: 1, alignItems: 'center' }, factValue: { color: colors.forest, fontSize: 21, fontWeight: '800' }, factLabel: { color: colors.muted, fontSize: 11, marginTop: 3 },
  factDivider: { width: 1, height: 26, backgroundColor: colors.line }, section: { marginTop: 29 },
  biography: { color: colors.ink, lineHeight: 23, backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 17, padding: 17 },
  relCard: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 17, padding: 16 },
  relLabel: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginBottom: 9 },
  relEmpty: { color: colors.muted, fontSize: 13, paddingVertical: 7 }, divider: { height: 1, backgroundColor: colors.line, marginVertical: 15 },
  relative: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 5 },
  relativeName: { color: colors.ink, fontSize: 14, fontWeight: '700' }, relativeYears: { color: colors.muted, fontSize: 11, marginTop: 3 },
});
