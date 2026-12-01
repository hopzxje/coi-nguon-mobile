import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useGenealogy } from '@/data/GenealogyContext';
import { generationOf, lifeYears } from '@/data/genealogy';
import { buildTreeLayout, chartMembersOf, NODE_HEIGHT, NODE_WIDTH } from '@/data/treeLayout';
import { Avatar } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

export default function TreeScreen() {
  const { data } = useGenealogy();
  const params = useLocalSearchParams<{ branch?: string }>();
  const branchId = typeof params.branch === 'string' ? params.branch : undefined;
  const [zoom, setZoom] = useState(.9);
  const [selectedGeneration, setSelectedGeneration] = useState<number | null>(null);
  const horizontalScroll = useRef<ScrollViewInstance>(null);
  const { width: screenWidth } = useWindowDimensions();
  const layout = useMemo(() => buildTreeLayout(data.people, branchId), [data.people, branchId]);
  const members = chartMembersOf(data.people);
  const roots = members.filter((person) => !person.lineageParentId);
  const firstRoot = roots[0];
  const branches = roots.length > 1 ? roots : firstRoot ? members.filter((person) => person.lineageParentId === firstRoot.id && person.gender === 'male') : [];
  const selectedBranch = data.people.find((person) => person.id === branchId);
  const branchMembers = layout.nodes.filter((node) => node.role === 'member').map((node) => node.person);
  const generations = [...new Set(branchMembers.map((person) => generationOf(person, data.people)))].sort((a, b) => a - b);
  const generationPeople = selectedGeneration === null ? [] : branchMembers.filter((person) => generationOf(person, data.people) === selectedGeneration);

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <View style={styles.header}>
      <View><Text style={styles.kicker}>DÒNG HỌ · PHẢ HỆ</Text><Text style={styles.title}>Cây phả hệ</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Thêm thành viên" style={styles.add} onPress={() => router.push('/person/form')}><Ionicons name="add" size={23} color={colors.forest} /></Pressable>
    </View>
    <Text style={styles.description}>Toàn cảnh các thế hệ và các chi. Chạm vào một người để xem hồ sơ.</Text>
    <ScrollView horizontal style={styles.filterScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
      <Filter label="Toàn dòng họ" selected={!branchId} onPress={() => { setSelectedGeneration(null); router.setParams({ branch: '' }); }} />
      {branches.map((person, index) => <Filter key={person.id} label={`Chi ${index + 1} · ${person.name}`} selected={branchId === person.id} onPress={() => { setSelectedGeneration(null); router.setParams({ branch: person.id }); }} />)}
    </ScrollView>
    {selectedBranch && <View style={styles.generationSection}>
      <Text style={styles.generationEyebrow}>CHI {selectedBranch.name.toUpperCase()} · CHỌN ĐỜI</Text>
      <ScrollView horizontal style={styles.generationScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.generationFilters}>
        <Filter label="Toàn chi" selected={selectedGeneration === null} onPress={() => setSelectedGeneration(null)} />
        {generations.map((generation) => <Filter key={generation} label={`Đời ${generation}`} selected={selectedGeneration === generation} onPress={() => setSelectedGeneration(generation)} />)}
      </ScrollView>
    </View>}
    <View style={styles.toolbar}>
      <View style={{ flex: 1 }}><Text style={styles.viewLabel}>{selectedGeneration === null ? selectedBranch ? `Cây chi ${selectedBranch.name}` : 'Toàn bộ phả hệ' : `Đời ${selectedGeneration} · ${selectedBranch?.name}`}</Text><Text style={styles.viewMeta}>{selectedGeneration === null ? layout.memberCount : generationPeople.length} người trong dòng họ</Text></View>
      {selectedGeneration === null && <View style={styles.zoomControls}>
        <Pressable accessibilityRole="button" accessibilityLabel="Thu nhỏ cây" onPress={() => setZoom((value) => Math.max(.45, Math.round((value - .15) * 100) / 100))} style={styles.zoomButton}><Ionicons name="remove" size={19} color={colors.forest} /></Pressable>
        <Text style={styles.zoomLabel}>{Math.round(zoom * 100)}%</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Phóng to cây" onPress={() => setZoom((value) => Math.min(1.5, Math.round((value + .15) * 100) / 100))} style={styles.zoomButton}><Ionicons name="add" size={19} color={colors.forest} /></Pressable>
      </View>}
    </View>
    <View style={styles.canvasFrame}>
      {selectedGeneration !== null ? <ScrollView contentContainerStyle={styles.generationList} showsVerticalScrollIndicator={false}>
        <Text style={styles.generationIntro}>Những người thuộc đời {selectedGeneration} của chi này</Text>
        {generationPeople.map((person) => {
          const spouses = data.people.filter((item) => item.spouseOfId === person.id);
          return <View key={person.id} style={styles.generationCard}>
            <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })} style={styles.generationPerson}>
              <Avatar person={person} size={46} /><View style={{ flex: 1 }}><Text style={styles.generationName}>{person.name}</Text><Text style={styles.generationYears}>{lifeYears(person)}</Text></View><Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
            {spouses.map((spouse) => <Pressable key={spouse.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/person/[id]', params: { id: spouse.id } })} style={styles.generationSpouse}>
              <Ionicons name="heart-outline" size={16} color={colors.gold} /><Text style={styles.generationSpouseText}>{spouse.gender === 'female' ? 'Vợ' : 'Chồng'}: {spouse.name}</Text><Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </Pressable>)}
          </View>;
        })}
      </ScrollView> : layout.nodes.length ? <ScrollView ref={horizontalScroll} horizontal bounces showsHorizontalScrollIndicator contentContainerStyle={{ minWidth: '100%' }} onContentSizeChange={() => {
        const root = layout.nodes.find((node) => node.depth === 0 && node.role === 'member');
        const spouse = root && layout.nodes.find((node) => node.role === 'spouse' && node.person.spouseOfId === root.person.id);
        if (root) {
          const center = spouse ? (root.x + spouse.x + NODE_WIDTH) / 2 : root.x + NODE_WIDTH / 2;
          horizontalScroll.current?.scrollTo({ x: Math.max(0, center * zoom - screenWidth / 2), animated: false });
        }
      }}>
        <ScrollView nestedScrollEnabled bounces showsVerticalScrollIndicator>
          <View style={{ width: layout.width * zoom, height: layout.height * zoom, backgroundColor: '#FBFAF6' }}>
            <Svg width={layout.width * zoom} height={layout.height * zoom} style={StyleSheet.absoluteFill} pointerEvents="none">
              {layout.edges.map((edge) => {
                const sx = edge.fromX * zoom;
                const sy = edge.fromY * zoom;
                const ex = edge.toX * zoom;
                const ey = edge.toY * zoom;
                const mid = (sy + ey) / 2;
                return <Path key={edge.id} d={edge.kind === 'marriage' ? `M ${sx} ${sy} H ${ex}` : `M ${sx} ${sy} V ${mid} H ${ex} V ${ey}`} fill="none" stroke={edge.kind === 'marriage' ? colors.gold : '#B8C8B9'} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />;
              })}
            </Svg>
            {layout.nodes.map(({ person, x, y, role }) => {
              const badge = role === 'spouse' ? (person.gender === 'female' ? 'VỢ' : person.gender === 'male' ? 'CHỒNG' : 'PHỐI NGẪU') : `ĐỜI ${generationOf(person, data.people)}`;
              return <Pressable key={person.id} accessibilityRole="button" accessibilityLabel={`Xem hồ sơ ${person.name}`} onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })}
                style={[styles.node, role === 'spouse' && styles.spouseNode, { left: x * zoom, top: y * zoom, width: NODE_WIDTH * zoom, height: NODE_HEIGHT * zoom, borderRadius: 14 * zoom, padding: 10 * zoom }]}>
                <View style={[styles.nodeGeneration, role === 'spouse' && styles.spouseBadge, { paddingHorizontal: 7 * zoom, paddingVertical: 3 * zoom, borderRadius: 5 * zoom }]}><Text style={{ color: role === 'spouse' ? colors.gold : colors.leaf, fontSize: Math.max(8, 9 * zoom), fontWeight: '800' }}>{badge}</Text></View>
                <Text numberOfLines={1} style={{ color: colors.ink, fontSize: Math.max(9, 13 * zoom), fontWeight: '800', marginTop: 6 * zoom }}>{person.name}</Text>
                <Text numberOfLines={1} style={{ color: colors.muted, fontSize: Math.max(8, 10 * zoom), marginTop: 3 * zoom }}>{person.birthYear || '?'}{person.deathYear ? ` — ${person.deathYear}` : ''}</Text>
              </Pressable>;
            })}
          </View>
        </ScrollView>
      </ScrollView> : <View style={styles.empty}><Text style={styles.emptyText}>Chưa có người trong phả hệ. Hãy thêm vị đầu tiên.</Text></View>}
    </View>
    <View style={styles.footer}><Ionicons name={selectedGeneration === null ? 'hand-left-outline' : 'people-outline'} size={16} color={colors.muted} /><Text style={styles.footerText}>{selectedGeneration === null ? 'Kéo ngang, dọc để xem · Dùng + / − để đổi tỷ lệ' : 'Chạm vào một người để xem hồ sơ'}</Text></View>
  </SafeAreaView>;
}

function Filter({ label, selected, onPress }: { label: string; selected: boolean; onPress: () => void }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ selected }} onPress={onPress} style={[styles.filter, selected && styles.filterSelected]}><Text style={[styles.filterText, selected && styles.filterTextSelected]}>{label}</Text></Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.page, paddingTop: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: colors.ink, fontSize: 29, fontWeight: '800', letterSpacing: -.7, marginTop: 6 },
  add: { width: 43, height: 43, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  description: { color: colors.muted, marginHorizontal: spacing.page, marginTop: 9, fontSize: 13, lineHeight: 19 },
  filters: { paddingHorizontal: spacing.page, gap: 8, paddingTop: 11, paddingBottom: 11 },
  filterScroll: { height: 58, flexGrow: 0, flexShrink: 0 },
  filter: { borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, paddingHorizontal: 14, paddingVertical: 9 },
  filterSelected: { borderColor: colors.forest, backgroundColor: colors.forest },
  filterText: { color: colors.ink, fontWeight: '700', fontSize: 12 }, filterTextSelected: { color: colors.white },
  generationSection: { paddingTop: 2, paddingBottom: 7 },
  generationEyebrow: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1.1, marginHorizontal: spacing.page },
  generationScroll: { height: 51, flexGrow: 0, flexShrink: 0 },
  generationFilters: { paddingHorizontal: spacing.page, gap: 8, paddingVertical: 7 },
  toolbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.page, paddingBottom: 14 },
  viewLabel: { color: colors.ink, fontSize: 15, fontWeight: '800' }, viewMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  zoomControls: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.paper, borderRadius: 12, borderWidth: 1, borderColor: colors.line },
  zoomButton: { width: 34, height: 35, alignItems: 'center', justifyContent: 'center' },
  zoomLabel: { minWidth: 43, color: colors.ink, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  canvasFrame: { flex: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line, backgroundColor: '#FBFAF6' },
  node: { position: 'absolute', backgroundColor: colors.paper, borderWidth: 1, borderColor: '#D8E2D7', overflow: 'hidden' },
  spouseNode: { backgroundColor: '#FFFCF6', borderColor: '#E9D9BF' },
  nodeGeneration: { alignSelf: 'flex-start', backgroundColor: colors.mint },
  spouseBadge: { backgroundColor: colors.goldLight },
  generationList: { paddingHorizontal: spacing.page, paddingTop: 20, paddingBottom: 25, gap: 10 },
  generationIntro: { color: colors.muted, fontSize: 12, marginBottom: 4 },
  generationCard: { backgroundColor: colors.paper, borderRadius: 16, borderWidth: 1, borderColor: colors.line, overflow: 'hidden' },
  generationPerson: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 73, paddingHorizontal: 14 },
  generationName: { color: colors.ink, fontSize: 15, fontWeight: '800' }, generationYears: { color: colors.muted, fontSize: 12, marginTop: 4 },
  generationSpouse: { flexDirection: 'row', alignItems: 'center', gap: 8, borderTopWidth: 1, borderTopColor: colors.line, minHeight: 43, paddingHorizontal: 16, backgroundColor: '#FFFCF6' },
  generationSpouseText: { color: colors.ink, fontSize: 12, flex: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }, emptyText: { color: colors.muted, textAlign: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10 }, footerText: { color: colors.muted, fontSize: 11 },
});
