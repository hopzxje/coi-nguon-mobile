import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, ScrollViewInstance, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { useGenealogy } from '@/data/GenealogyContext';
import { clanMembers, generationOf } from '@/data/genealogy';
import { buildTreeLayout, NODE_HEIGHT, NODE_WIDTH } from '@/data/treeLayout';
import { colors, spacing } from '@/ui/theme';

export default function TreeScreen() {
  const { data } = useGenealogy();
  const params = useLocalSearchParams<{ branch?: string }>();
  const branchId = typeof params.branch === 'string' ? params.branch : undefined;
  const [zoom, setZoom] = useState(.9);
  const horizontalScroll = useRef<ScrollViewInstance>(null);
  const { width: screenWidth } = useWindowDimensions();
  const layout = useMemo(() => buildTreeLayout(data.people, branchId), [data.people, branchId]);
  const members = clanMembers(data.people);
  const roots = members.filter((person) => !person.lineageParentId);
  const firstRoot = roots[0];
  const branches = roots.length > 1 ? roots : firstRoot ? members.filter((person) => person.lineageParentId === firstRoot.id) : [];
  const selectedBranch = data.people.find((person) => person.id === branchId);

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <View style={styles.header}>
      <View><Text style={styles.kicker}>DÒNG HỌ · PHẢ HỆ</Text><Text style={styles.title}>Cây phả hệ</Text></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Thêm thành viên" style={styles.add} onPress={() => router.push('/person/form')}><Ionicons name="add" size={23} color={colors.forest} /></Pressable>
    </View>
    <Text style={styles.description}>Toàn cảnh các thế hệ và các chi. Chạm vào một người để xem hồ sơ.</Text>
    <ScrollView horizontal style={styles.filterScroll} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
      <Filter label="Toàn dòng họ" selected={!branchId} onPress={() => router.setParams({ branch: '' })} />
      {branches.map((person, index) => <Filter key={person.id} label={`Chi ${index + 1}`} selected={branchId === person.id} onPress={() => router.setParams({ branch: person.id })} />)}
    </ScrollView>
    <View style={styles.toolbar}>
      <View style={{ flex: 1 }}><Text style={styles.viewLabel}>{selectedBranch ? `Chi ${selectedBranch.name}` : 'Toàn bộ phả hệ'}</Text><Text style={styles.viewMeta}>{layout.nodes.length} người trong dòng họ</Text></View>
      <View style={styles.zoomControls}>
        <Pressable accessibilityRole="button" accessibilityLabel="Thu nhỏ cây" onPress={() => setZoom((value) => Math.max(.45, Math.round((value - .15) * 100) / 100))} style={styles.zoomButton}><Ionicons name="remove" size={19} color={colors.forest} /></Pressable>
        <Text style={styles.zoomLabel}>{Math.round(zoom * 100)}%</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Phóng to cây" onPress={() => setZoom((value) => Math.min(1.5, Math.round((value + .15) * 100) / 100))} style={styles.zoomButton}><Ionicons name="add" size={19} color={colors.forest} /></Pressable>
      </View>
    </View>
    <View style={styles.canvasFrame}>
      {layout.nodes.length ? <ScrollView ref={horizontalScroll} horizontal bounces showsHorizontalScrollIndicator contentContainerStyle={{ minWidth: '100%' }} onContentSizeChange={() => {
        const root = layout.nodes.find((node) => node.depth === 0);
        if (root) horizontalScroll.current?.scrollTo({ x: Math.max(0, (root.x + NODE_WIDTH / 2) * zoom - screenWidth / 2), animated: false });
      }}>
        <ScrollView nestedScrollEnabled bounces showsVerticalScrollIndicator>
          <View style={{ width: layout.width * zoom, height: layout.height * zoom, backgroundColor: '#FBFAF6' }}>
            <Svg width={layout.width * zoom} height={layout.height * zoom} style={StyleSheet.absoluteFill} pointerEvents="none">
              {layout.edges.map(({ from, to }) => {
                const sx = (from.x + NODE_WIDTH / 2) * zoom;
                const sy = (from.y + NODE_HEIGHT) * zoom;
                const ex = (to.x + NODE_WIDTH / 2) * zoom;
                const ey = to.y * zoom;
                const mid = (sy + ey) / 2;
                return <Path key={`${from.person.id}-${to.person.id}`} d={`M ${sx} ${sy} V ${mid} H ${ex} V ${ey}`} fill="none" stroke="#B8C8B9" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />;
              })}
            </Svg>
            {layout.nodes.map(({ person, x, y }) => {
              const spouses = data.people.filter((item) => item.spouseOfId === person.id);
              return <Pressable key={person.id} accessibilityRole="button" accessibilityLabel={`Xem hồ sơ ${person.name}`} onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })}
                style={[styles.node, { left: x * zoom, top: y * zoom, width: NODE_WIDTH * zoom, height: NODE_HEIGHT * zoom, borderRadius: 14 * zoom, padding: 10 * zoom }]}>
                <View style={[styles.nodeGeneration, { paddingHorizontal: 7 * zoom, paddingVertical: 3 * zoom, borderRadius: 5 * zoom }]}><Text style={{ color: colors.leaf, fontSize: Math.max(8, 9 * zoom), fontWeight: '800' }}>ĐỜI {generationOf(person, data.people)}</Text></View>
                <Text numberOfLines={1} style={{ color: colors.ink, fontSize: Math.max(9, 13 * zoom), fontWeight: '800', marginTop: 6 * zoom }}>{person.name}</Text>
                <Text numberOfLines={1} style={{ color: colors.muted, fontSize: Math.max(8, 10 * zoom), marginTop: 3 * zoom }}>{person.birthYear || '?'}{person.deathYear ? ` — ${person.deathYear}` : ''}</Text>
                {!!spouses.length && <Text numberOfLines={1} style={{ color: colors.gold, fontSize: Math.max(8, 9 * zoom), marginTop: 4 * zoom }}>♡ {spouses.map((item) => item.name).join(', ')}</Text>}
              </Pressable>;
            })}
          </View>
        </ScrollView>
      </ScrollView> : <View style={styles.empty}><Text style={styles.emptyText}>Chưa có người trong phả hệ. Hãy thêm vị đầu tiên.</Text></View>}
    </View>
    <View style={styles.footer}><Ionicons name="hand-left-outline" size={16} color={colors.muted} /><Text style={styles.footerText}>Kéo ngang, dọc để xem · Dùng + / − để đổi tỷ lệ</Text></View>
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
  toolbar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.page, paddingBottom: 14 },
  viewLabel: { color: colors.ink, fontSize: 15, fontWeight: '800' }, viewMeta: { color: colors.muted, fontSize: 11, marginTop: 3 },
  zoomControls: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.paper, borderRadius: 12, borderWidth: 1, borderColor: colors.line },
  zoomButton: { width: 34, height: 35, alignItems: 'center', justifyContent: 'center' },
  zoomLabel: { minWidth: 43, color: colors.ink, fontSize: 11, fontWeight: '800', textAlign: 'center' },
  canvasFrame: { flex: 1, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.line, backgroundColor: '#FBFAF6' },
  node: { position: 'absolute', backgroundColor: colors.paper, borderWidth: 1, borderColor: '#D8E2D7', overflow: 'hidden' },
  nodeGeneration: { alignSelf: 'flex-start', backgroundColor: colors.mint },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 }, emptyText: { color: colors.muted, textAlign: 'center' },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingVertical: 10 }, footerText: { color: colors.muted, fontSize: 11 },
});
