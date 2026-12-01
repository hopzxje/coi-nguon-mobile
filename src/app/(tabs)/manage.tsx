import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { ActionButton, SectionTitle } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

export default function ManageScreen() {
  const { data } = useGenealogy();
  const recent = data.people.slice(-5).reverse();

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.kicker}>QUẢN TRỊ GIA PHẢ</Text>
      <Text style={styles.title}>Thêm người</Text>
      <Text style={styles.description}>Ghi thêm người trong họ hoặc vợ, chồng của họ vào phả hệ.</Text>
      <View style={styles.card}>
        <View style={styles.icon}><Ionicons name="person-add-outline" size={27} color={colors.forest} /></View>
        <Text style={styles.cardTitle}>Thêm hồ sơ mới</Text>
        <Text style={styles.cardDescription}>Người còn sống sẽ được tạo tài khoản sau khi lưu hồ sơ. Hãy nhập năm sinh đủ 4 chữ số.</Text>
        <ActionButton label="Bắt đầu thêm người" icon="add" onPress={() => router.push('/person/form')} />
      </View>
      <View style={styles.section}>
        <SectionTitle title="Vừa thêm gần đây" />
        {recent.length ? recent.map((person) => <Pressable key={person.id} accessibilityRole="button" onPress={() => router.push({ pathname: '/person/[id]', params: { id: person.id } })} style={styles.row}>
          <View style={styles.avatar}><Text style={styles.avatarText}>{person.name.trim().charAt(0).toUpperCase()}</Text></View>
          <View style={styles.rowInfo}><Text style={styles.name}>{person.name}</Text><Text style={styles.meta}>{person.inClan ? 'Người trong họ' : 'Người phối ngẫu'}{person.birthYear ? ` · ${person.birthYear}` : ''}</Text></View>
          
        </Pressable>) : <Text style={styles.empty}>Chưa có hồ sơ nào. Hãy thêm người đầu tiên vào phả hệ.</Text>}
      </View>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.page, paddingTop: 18, paddingBottom: 36 },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: colors.ink, fontSize: 29, fontWeight: '800', marginTop: 6 },
  description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8, marginBottom: 24 },
  card: { backgroundColor: colors.paper, borderRadius: 19, borderWidth: 1, borderColor: colors.line, padding: 20 },
  icon: { width: 54, height: 54, borderRadius: 16, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  cardTitle: { color: colors.ink, fontSize: 19, fontWeight: '800', marginTop: 16 },
  cardDescription: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 6, marginBottom: 20 },
  section: { marginTop: 30 },
  row: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 15, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 11, marginBottom: 8 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: colors.forest, fontWeight: '800', fontSize: 16 },
  rowInfo: { flex: 1 }, name: { color: colors.ink, fontWeight: '700', fontSize: 14 }, meta: { color: colors.muted, fontSize: 12, marginTop: 3 },
  empty: { color: colors.muted, fontSize: 13, lineHeight: 20 },
});
