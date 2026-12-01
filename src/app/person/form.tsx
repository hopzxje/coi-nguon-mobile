import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { descendantsOf, normalizeSearch } from '@/data/genealogy';
import { Person, PersonInput } from '@/data/types';
import { ActionButton, Avatar } from '@/ui/components';
import { colors, spacing } from '@/ui/theme';

export default function PersonFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, addPerson, updatePerson, cloud } = useGenealogy();
  const existing = data.people.find((person) => person.id === id);
  const [inClan, setInClan] = useState(existing?.inClan ?? true);
  const [name, setName] = useState(existing?.name ?? '');
  const [gender, setGender] = useState<Person['gender']>(existing?.gender ?? 'male');
  const [birthYear, setBirthYear] = useState(existing?.birthYear ?? '');
  const [deathYear, setDeathYear] = useState(existing?.deathYear ?? '');
  const [hometown, setHometown] = useState(existing?.hometown ?? '');
  const [biography, setBiography] = useState(existing?.biography ?? '');
  const [photoUri, setPhotoUri] = useState(existing?.photoUri ?? '');
  const [lineageParentId, setLineageParentId] = useState<string | null>(existing?.lineageParentId ?? null);
  const [otherParentId, setOtherParentId] = useState<string | null>(existing?.otherParentId ?? null);
  const [spouseOfId, setSpouseOfId] = useState<string | null>(existing?.spouseOfId ?? null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerKind, setPickerKind] = useState<'lineage' | 'other' | 'spouse'>('lineage');
  const [pickerQuery, setPickerQuery] = useState('');
  const [saving, setSaving] = useState(false);
  const relatedId = inClan ? lineageParentId : spouseOfId;
  const related = data.people.find((person) => person.id === relatedId);
  const otherParent = data.people.find((person) => person.id === otherParentId);
  const choices = useMemo(() => {
    const excludedIds = existing ? new Set([existing.id, ...descendantsOf(existing.id, data.people).map((person) => person.id)]) : new Set<string>();
    return data.people.filter((person) => (pickerKind === 'other' ? person.spouseOfId === lineageParentId : pickerKind === 'lineage' ? person.inClan && person.gender === 'male' : person.inClan) && !excludedIds.has(person.id) && normalizeSearch(person.name).includes(normalizeSearch(pickerQuery.trim())));
  }, [data.people, existing, lineageParentId, pickerKind, pickerQuery]);

  async function choosePhoto() {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: .7 });
      if (result.canceled || !result.assets[0]) return;
      const asset = result.assets[0];
      const extension = asset.mimeType === 'image/png' ? 'png' : 'jpg';
      const destination = new File(Paths.document, `portrait-${Date.now()}.${extension}`);
      await new File(asset.uri).copy(destination);
      setPhotoUri(destination.uri);
    } catch {
      Alert.alert('Không chọn được ảnh', 'Vui lòng thử lại với một ảnh khác.');
    }
  }

  async function save() {
    if (saving) return;
    if (!name.trim()) { Alert.alert('Thiếu họ tên', 'Vui lòng nhập họ tên trước khi lưu.'); return; }
    if (!inClan && !spouseOfId) { Alert.alert('Thiếu quan hệ', 'Vui lòng chọn người trong dòng họ là phối ngẫu.'); return; }
    if (birthYear && (!/^\d{1,4}$/.test(birthYear) || Number(birthYear) < 1)) { Alert.alert('Năm sinh chưa hợp lệ', 'Nhập năm bằng chữ số, ví dụ 1985.'); return; }
    if (deathYear && (!/^\d{1,4}$/.test(deathYear) || Number(deathYear) < 1)) { Alert.alert('Năm mất chưa hợp lệ', 'Nhập năm bằng chữ số, ví dụ 2020.'); return; }
    if (birthYear && deathYear && Number(deathYear) < Number(birthYear)) { Alert.alert('Năm chưa hợp lệ', 'Năm mất phải từ năm sinh trở đi.'); return; }
    if (cloud && !existing && !deathYear && !/^\d{4}$/.test(birthYear)) { Alert.alert('Cần năm sinh', 'Người còn sống cần năm sinh đủ 4 chữ số để tạo tài khoản.'); return; }
    const input: PersonInput = {
      name: name.trim(), gender, birthYear: birthYear.trim(), deathYear: deathYear.trim(),
      hometown: hometown.trim(), biography: biography.trim(), photoUri, inClan,
      lineageParentId: inClan ? lineageParentId : null,
      otherParentId: inClan ? otherParentId : null,
      spouseOfId: inClan ? null : spouseOfId,
    };
    setSaving(true);
    try {
      if (existing) {
        await updatePerson(existing.id, input);
        router.replace({ pathname: '/person/[id]', params: { id: existing.id } });
      } else {
        const result = await addPerson(input);
        router.replace({ pathname: '/person/[id]', params: { id: result.id } });
        if (result.username) Alert.alert('Đã tạo tài khoản', `Tên đăng nhập: ${result.username}\nMật khẩu lần đầu: ${result.temporaryPassword}\nHãy gửi riêng cho thành viên. Mật khẩu phải đổi khi đăng nhập lần đầu.`);
      }
    } catch (cause) { Alert.alert('Không lưu được', cause instanceof Error ? cause.message : 'Vui lòng thử lại.'); }
    finally { setSaving(false); }
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <View style={styles.header}><Pressable accessibilityRole="button" accessibilityLabel="Đóng" onPress={() => router.back()} style={styles.close}><Ionicons name="close" size={22} color={colors.forest} /></Pressable><Text style={styles.headerTitle}>{existing ? 'Sửa hồ sơ' : 'Thêm thành viên'}</Text><View style={{ width: 40 }} /></View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.kicker}>THÔNG TIN PHẢ HỆ</Text>
        <Text style={styles.title}>{existing ? 'Cập nhật câu chuyện' : 'Ghi thêm một cái tên'}</Text>
        <Text style={styles.description}>Mỗi hồ sơ góp thêm một phần vào lịch sử dòng họ.</Text>

        {!existing && <View style={styles.modeRow}>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: inClan }} onPress={() => { setInClan(true); setSpouseOfId(null); }} style={[styles.mode, inClan && styles.modeActive]}><Text style={[styles.modeText, inClan && styles.modeTextActive]}>Người trong họ</Text></Pressable>
          <Pressable accessibilityRole="button" accessibilityState={{ selected: !inClan }} onPress={() => { setInClan(false); setLineageParentId(null); setOtherParentId(null); }} style={[styles.mode, !inClan && styles.modeActive]}><Text style={[styles.modeText, !inClan && styles.modeTextActive]}>Người phối ngẫu</Text></Pressable>
        </View>}

        <Pressable accessibilityRole="button" accessibilityLabel="Chọn ảnh hồ sơ" disabled={cloud} onPress={choosePhoto} style={styles.photoPicker}>
          {photoUri ? <Image source={{ uri: photoUri }} style={styles.photo} /> : <View style={styles.photoPlaceholder}><Ionicons name="camera-outline" size={25} color={colors.leaf} /></View>}
          <View style={{ flex: 1 }}><Text style={styles.photoTitle}>{cloud ? 'Ảnh hồ sơ chưa đồng bộ' : photoUri ? 'Đổi ảnh chân dung' : 'Thêm ảnh chân dung'}</Text><Text style={styles.photoHint}>{cloud ? 'Sẽ bổ sung ảnh dùng chung sau' : 'Chọn ảnh từ thư viện điện thoại'}</Text></View>
          <Ionicons name="chevron-forward" size={17} color={colors.muted} />
        </Pressable>

        <Field label="HỌ VÀ TÊN *" value={name} onChangeText={setName} placeholder="Ví dụ: Nguyễn Văn An" autoCapitalize="words" />
        <Text style={styles.label}>GIỚI TÍNH</Text>
        <View style={styles.genderRow}>{([['male', 'Nam'], ['female', 'Nữ'], ['other', 'Khác']] as const).map(([value, label]) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: gender === value }} onPress={() => setGender(value)} style={[styles.genderChoice, gender === value && styles.genderActive]}><Text style={[styles.genderText, gender === value && styles.genderTextActive]}>{label}</Text></Pressable>)}</View>
        <View style={styles.twoColumns}><View style={{ flex: 1 }}><Field label="NĂM SINH" value={birthYear} onChangeText={setBirthYear} placeholder="Ví dụ: 1985" keyboardType="number-pad" /></View><View style={{ flex: 1 }}><Field label="NĂM MẤT" value={deathYear} onChangeText={setDeathYear} placeholder="Để trống nếu còn sống" keyboardType="number-pad" /></View></View>
        <Field label="QUÊ QUÁN" value={hometown} onChangeText={setHometown} placeholder="Tỉnh, thành phố" />
        <Text style={styles.label}>{inClan ? 'CHA TRONG DÒNG HỌ' : 'PHỐI NGẪU TRONG DÒNG HỌ *'}</Text>
        <Pressable accessibilityRole="button" onPress={() => { setPickerKind(inClan ? 'lineage' : 'spouse'); setPickerQuery(''); setPickerOpen(true); }} style={styles.selector}><Ionicons name="people-outline" size={19} color={colors.leaf} /><Text style={[styles.selectorText, !related && { color: colors.muted }]}>{related?.name ?? (inClan ? 'Chọn cha trong dòng họ (có thể để trống)' : 'Chọn người phối ngẫu')}</Text><Ionicons name="chevron-down" size={17} color={colors.muted} /></Pressable>
        <Text style={styles.help}>{inClan ? 'Để trống nếu đây là vị khởi đầu. Theo dòng cha, cây dừng ở con gái và chồng của cô ấy.' : 'Người phối ngẫu được hiển thị ngang hàng trên cây phả hệ.'}</Text>
        {inClan && lineageParentId && <><Text style={styles.label}>MẸ</Text><Pressable accessibilityRole="button" onPress={() => { setPickerKind('other'); setPickerQuery(''); setPickerOpen(true); }} style={styles.selector}><Ionicons name="person-outline" size={19} color={colors.leaf} /><Text style={[styles.selectorText, !otherParent && { color: colors.muted }]}>{otherParent?.name ?? 'Chọn vợ của cha ở trên'}</Text><Ionicons name="chevron-down" size={17} color={colors.muted} /></Pressable><Text style={styles.help}>Tùy chọn. Hãy thêm hồ sơ người vợ trước để chọn tại đây.</Text></>}
        <Text style={styles.label}>TIỂU SỬ / GHI CHÚ</Text>
        <TextInput value={biography} onChangeText={setBiography} placeholder="Ghi lại câu chuyện, kỷ niệm, nguồn tư liệu..." placeholderTextColor={colors.muted} style={[styles.input, styles.bio]} multiline textAlignVertical="top" accessibilityLabel="Tiểu sử và ghi chú" />
        <ActionButton label={saving ? 'Đang lưu...' : existing ? 'Lưu thay đổi' : 'Thêm vào phả hệ'} icon="checkmark" onPress={save} />
      </ScrollView>
    </KeyboardAvoidingView>
    <Modal visible={pickerOpen} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setPickerOpen(false)}>
      <SafeAreaView style={styles.modalSafe} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.modalHeader}><Text style={styles.modalTitle}>{pickerKind === 'lineage' ? 'Chọn cha trong họ' : pickerKind === 'other' ? 'Chọn mẹ' : 'Chọn người phối ngẫu'}</Text><Pressable accessibilityRole="button" onPress={() => setPickerOpen(false)}><Text style={styles.done}>Xong</Text></Pressable></View>
        <View style={styles.modalSearch}><Ionicons name="search-outline" size={18} color={colors.muted} /><TextInput value={pickerQuery} onChangeText={setPickerQuery} placeholder="Tìm theo tên..." placeholderTextColor={colors.muted} style={{ flex: 1, color: colors.ink }} /></View>
        {pickerKind !== 'spouse' && <Pressable accessibilityRole="button" onPress={() => { if (pickerKind === 'lineage') { setLineageParentId(null); setOtherParentId(null); } else setOtherParentId(null); setPickerOpen(false); }} style={styles.choice}><Text style={styles.choiceName}>{pickerKind === 'lineage' ? 'Không chọn · Vị khởi đầu' : 'Chưa ghi nhận'}</Text></Pressable>}
        <FlatList data={choices} keyExtractor={(item) => item.id} keyboardShouldPersistTaps="handled" renderItem={({ item }) => <Pressable accessibilityRole="button" onPress={() => { if (pickerKind === 'lineage') { setLineageParentId(item.id); setOtherParentId(null); } else if (pickerKind === 'other') setOtherParentId(item.id); else { setSpouseOfId(item.id); if (item.gender === 'male') setGender('female'); if (item.gender === 'female') setGender('male'); } setPickerOpen(false); }} style={styles.choice}><Avatar person={item} size={40} /><Text style={styles.choiceName}>{item.name}</Text>{(pickerKind === 'other' ? otherParentId : relatedId) === item.id && <Ionicons name="checkmark-circle" size={20} color={colors.leaf} />}</Pressable>} ListEmptyComponent={<Text style={styles.emptyChoice}>Không tìm thấy người phù hợp.</Text>} />
      </SafeAreaView>
    </Modal>
  </SafeAreaView>;
}

function Field({ label, ...props }: { label: string; value: string; onChangeText: (value: string) => void; placeholder: string; keyboardType?: 'number-pad'; autoCapitalize?: 'words' }) {
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput {...props} placeholderTextColor={colors.muted} style={styles.input} accessibilityLabel={label} /></View>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background }, header: { paddingHorizontal: spacing.page, paddingTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  close: { width: 40, height: 40, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' }, headerTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  content: { paddingHorizontal: spacing.page, paddingTop: 26, paddingBottom: 32 }, kicker: { color: colors.leaf, fontSize: 11, letterSpacing: 1.8, fontWeight: '800' },
  title: { color: colors.ink, fontSize: 27, fontWeight: '800', marginTop: 7 }, description: { color: colors.muted, fontSize: 13, marginTop: 7, marginBottom: 24 },
  modeRow: { flexDirection: 'row', gap: 9, marginBottom: 22 }, mode: { flex: 1, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, borderRadius: 13, paddingVertical: 11, alignItems: 'center' }, modeActive: { backgroundColor: colors.forest, borderColor: colors.forest },
  modeText: { color: colors.ink, fontSize: 12, fontWeight: '700' }, modeTextActive: { color: colors.white },
  photoPicker: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 15, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 },
  photoPlaceholder: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  photo: { width: 52, height: 52, borderRadius: 26 }, photoTitle: { color: colors.ink, fontSize: 13, fontWeight: '800' }, photoHint: { color: colors.muted, fontSize: 11, marginTop: 4 },
  field: { marginBottom: 18 }, label: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 8 },
  input: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 13, paddingHorizontal: 14, minHeight: 49, color: colors.ink, fontSize: 14 },
  bio: { minHeight: 120, paddingTop: 13, marginBottom: 23 },
  genderRow: { flexDirection: 'row', gap: 8, marginBottom: 19 }, genderChoice: { borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 9 }, genderActive: { borderColor: colors.forest, backgroundColor: colors.mint }, genderText: { color: colors.muted, fontSize: 12, fontWeight: '700' }, genderTextActive: { color: colors.forest },
  twoColumns: { flexDirection: 'row', gap: 10 }, selector: { backgroundColor: colors.paper, borderWidth: 1, borderColor: colors.line, borderRadius: 13, minHeight: 52, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10 }, selectorText: { color: colors.ink, fontSize: 13, flex: 1 }, help: { color: colors.muted, fontSize: 11, lineHeight: 17, marginTop: 6, marginBottom: 19 },
  modalSafe: { flex: 1, backgroundColor: colors.background }, modalHeader: { padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, modalTitle: { color: colors.ink, fontSize: 19, fontWeight: '800' }, done: { color: colors.leaf, fontWeight: '800' },
  modalSearch: { marginHorizontal: 20, marginBottom: 14, paddingHorizontal: 12, minHeight: 45, borderRadius: 12, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.paper, flexDirection: 'row', alignItems: 'center', gap: 8 },
  choice: { marginHorizontal: 20, minHeight: 59, borderBottomWidth: 1, borderColor: colors.line, flexDirection: 'row', alignItems: 'center', gap: 10 }, choiceName: { color: colors.ink, fontSize: 14, fontWeight: '700', flex: 1 }, emptyChoice: { color: colors.muted, padding: 24, textAlign: 'center' },
});
