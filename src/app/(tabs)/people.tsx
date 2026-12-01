import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { generationOf, lifeYears, normalizeSearch } from '@/data/genealogy';
import { Person } from '@/data/types';
import { Avatar, EmptyState } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

export default function PeopleScreen() {
  const { data, canEdit } = useGenealogy();
  const [query, setQuery] = useState('');
  const [showSpouses, setShowSpouses] = useState(false);
  const people = useMemo(() => data.people
    .filter((person) => (showSpouses || person.inClan) && normalizeSearch(person.name).includes(normalizeSearch(query.trim())))
    .sort((a, b) => generationOf(a, data.people) - generationOf(b, data.people) || a.name.localeCompare(b.name, 'vi')), [data.people, query, showSpouses]);

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <View style={styles.header}>
      <View><Text style={styles.kicker}>TRA CỨU DÒNG HỌ</Text><Text style={styles.title}>Thành viên</Text></View>
      {canEdit && <Pressable accessibilityRole="button" accessibilityLabel="Thêm người" onPress={() => router.push('/person/form')} style={styles.add}><Text style={{ color: colors.forest, fontWeight: '700', fontSize: 12 }}>Thêm</Text></Pressable>}
    </View>
    <View style={styles.search}><Ionicons name="search-outline" size={19} color={colors.muted} /><TextInput style={styles.searchInput} value={query} onChangeText={setQuery} placeholder="Tìm theo tên, không cần dấu..." placeholderTextColor={colors.muted} autoCorrect={false} accessibilityLabel="Tìm thành viên" />{query ? <Pressable accessibilityRole="button" accessibilityLabel="Xóa tìm kiếm" onPress={() => setQuery('')}><Text style={{ color: colors.forest, fontWeight: '700', fontSize: 12 }}>Xóa</Text></Pressable> : null}</View>
    <View style={styles.controls}>
      <Text style={styles.count}>{people.length} người</Text>
      <Pressable accessibilityRole="button" accessibilityState={{ checked: showSpouses }} onPress={() => setShowSpouses((value) => !value)} style={[styles.toggle, showSpouses && styles.toggleSelected]}>
        <Text style={[styles.toggleText, showSpouses && styles.toggleTextSelected]}>Gồm phối ngẫu</Text>
      </Pressable>
    </View>
    <FlatList data={people} keyExtractor={(person) => person.id} contentContainerStyle={styles.list} renderItem={({ item }) => <PersonRow person={item} people={data.people} />} ListEmptyComponent={<EmptyState icon="search-outline" title="Không tìm thấy thành viên" description="Thử một tên khác hoặc thêm người vào phả hệ." />} />
  </SafeAreaView>;
}

function PersonRow({ person, people }: { person: Person; people: Person[] }) {
  const generation = person.inClan ? `Đời ${generationOf(person, people)}` : 'Phối ngẫu';
  return <Pressable accessibilityRole="button" onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })} style={({ pressed }) => [styles.row, pressed && { opacity: .7 }]}>
    <Avatar person={person} size={48} />
    <View style={{ flex: 1 }}><Text style={styles.rowName}>{person.name}</Text><Text style={styles.rowMeta}>{generation} · {lifeYears(person)}</Text></View>
  </Pressable>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: spacing.page, paddingTop: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: colors.ink, fontSize: 29, fontWeight: '800', letterSpacing: -.7, marginTop: 6 },
  add: { width: 43, height: 43, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  search: { marginHorizontal: spacing.page, marginTop: 22, backgroundColor: colors.paper, borderColor: colors.line, borderWidth: 1, borderRadius: 15, paddingHorizontal: 14, minHeight: 49, flexDirection: 'row', alignItems: 'center', gap: 10 },
  searchInput: { flex: 1, height: 48, color: colors.ink, fontSize: 14 },
  controls: { marginHorizontal: spacing.page, marginTop: 15, marginBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  count: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  toggle: { minHeight: 36, paddingHorizontal: 11, borderRadius: 10, borderWidth: 1, borderColor: colors.line, alignItems: 'center', justifyContent: 'center' },
  toggleSelected: { backgroundColor: colors.mint, borderColor: colors.leaf },
  toggleText: { color: colors.muted, fontSize: 12, fontWeight: '700' }, toggleTextSelected: { color: colors.forest },
  list: { paddingHorizontal: spacing.page, paddingBottom: 24, flexGrow: 1 },
  row: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 16, padding: 13, marginBottom: 9, flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowName: { color: colors.ink, fontSize: 15, fontWeight: '800' }, rowMeta: { color: colors.muted, fontSize: 12, marginTop: 4 },
});
