import { useState } from 'react';
import { lunarToSolar, solarToLunar } from '@tuquet/lunar';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CalendarEvent } from '@/data/types';
import { colors, spacing } from './theme';

type Props = {
  selected: Date;
  lunar: { day: number; month: number; year: number; isLeap: boolean };
  event?: CalendarEvent;
  onClose: () => void;
  onSave: (event: CalendarEvent) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
};

export function CalendarEventEditor({ selected, lunar, event, onClose, onSave, onDelete }: Props) {
  const [title, setTitle] = useState(event?.title ?? '');
  const [note, setNote] = useState(event?.note ?? '');
  const [calendar, setCalendar] = useState<'solar' | 'lunar'>(event?.calendar ?? 'solar');
  const [day, setDay] = useState(String(event?.day ?? selected.getDate()));
  const [month, setMonth] = useState(String(event?.month ?? selected.getMonth() + 1));
  const [year, setYear] = useState(String(event?.year ?? (event?.calendar === 'lunar' ? lunar.year : selected.getFullYear())));
  const [annual, setAnnual] = useState(event ? event.year === null : true);
  const [isLeap, setIsLeap] = useState(event?.year === null ? false : event?.isLeap ?? false);
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [error, setError] = useState('');

  function chooseCalendar(value: 'solar' | 'lunar') {
    setCalendar(value);
    setDay(String(value === 'solar' ? selected.getDate() : lunar.day));
    setMonth(String(value === 'solar' ? selected.getMonth() + 1 : lunar.month));
    setYear(String(value === 'solar' ? selected.getFullYear() : lunar.year));
    setIsLeap(value === 'lunar' && !annual && lunar.isLeap);
    setError('');
  }

  async function submit() {
    const nextDay = Number(day);
    const nextMonth = Number(month);
    const nextYear = Number(year);
    if (!title.trim()) { setError('Hãy nhập tên sự kiện.'); return; }
    if (!/^\d{1,2}$/.test(day) || !/^\d{1,2}$/.test(month) || nextMonth < 1 || nextMonth > 12 || nextDay < 1 || nextDay > (calendar === 'lunar' ? 30 : 31)) {
      setError('Ngày hoặc tháng không hợp lệ.'); return;
    }
    if (!annual && (!/^\d{4}$/.test(year) || nextYear < 1900 || nextYear > 2100)) { setError('Hãy nhập năm gồm 4 chữ số.'); return; }
    if (calendar === 'solar') {
      const checkYear = annual ? 2000 : nextYear;
      const date = new Date(checkYear, nextMonth - 1, nextDay);
      if (date.getMonth() !== nextMonth - 1 || date.getDate() !== nextDay) { setError('Ngày dương lịch không tồn tại.'); return; }
    } else if (!annual) {
      try {
        const solar = lunarToSolar({ day: nextDay, month: nextMonth, year: nextYear, isLeap });
        const check = solarToLunar(solar);
        if (check.day !== nextDay || check.month !== nextMonth || check.year !== nextYear || check.isLeap !== isLeap) {
          setError('Ngày âm lịch không tồn tại trong năm này.'); return;
        }
      } catch { setError('Ngày âm lịch không tồn tại trong năm này.'); return; }
    }
    setBusy(true);
    try {
      await onSave({ id: event?.id ?? `event-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, title: title.trim(), note: note.trim(), calendar, day: nextDay, month: nextMonth, year: annual ? null : nextYear, isLeap: calendar === 'lunar' && !annual && isLeap });
      onClose();
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Không lưu được sự kiện.'); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (!event) return;
    setBusy(true);
    try { await onDelete(event.id); onClose(); }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Không xóa được sự kiện.'); }
    finally { setBusy(false); }
  }

  return <Modal visible animationType="slide" onRequestClose={onClose}>
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.header}><Text style={styles.heading}>{event ? 'Sửa sự kiện' : 'Thêm sự kiện'}</Text><Pressable accessibilityRole="button" onPress={onClose} style={styles.close}><Text style={styles.closeText}>Đóng</Text></Pressable></View>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          <Text style={styles.label}>TÊN SỰ KIỆN</Text>
          <TextInput value={title} onChangeText={setTitle} placeholder="Ví dụ: Giỗ tổ" placeholderTextColor={colors.muted} style={styles.input} maxLength={100} accessibilityLabel="Tên sự kiện" />
          <Text style={styles.label}>LOẠI LỊCH</Text>
          <View style={styles.choices}>{(['solar', 'lunar'] as const).map((value) => <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: calendar === value }} onPress={() => chooseCalendar(value)} style={[styles.choice, calendar === value && styles.choiceSelected]}><Text style={[styles.choiceText, calendar === value && styles.choiceTextSelected]}>{value === 'solar' ? 'Dương lịch' : 'Âm lịch'}</Text></Pressable>)}</View>
          <Text style={styles.label}>NGÀY · THÁNG · NĂM</Text>
          <View style={styles.dateFields}><TextInput value={day} onChangeText={setDay} placeholder="Ngày" keyboardType="number-pad" maxLength={2} style={styles.dateInput} accessibilityLabel="Ngày" /><TextInput value={month} onChangeText={setMonth} placeholder="Tháng" keyboardType="number-pad" maxLength={2} style={styles.dateInput} accessibilityLabel="Tháng" /><TextInput value={annual ? '' : year} onChangeText={setYear} placeholder={annual ? 'Hằng năm' : 'Năm'} keyboardType="number-pad" maxLength={4} editable={!annual} style={[styles.dateInput, annual && styles.disabledInput]} accessibilityLabel="Năm" /></View>
          <Pressable accessibilityRole="button" accessibilityState={{ checked: annual }} onPress={() => { setAnnual(!annual); setIsLeap(false); }} style={styles.option}><Text style={styles.optionText}>Lặp lại hằng năm</Text><Text style={styles.optionValue}>{annual ? 'Có' : 'Không'}</Text></Pressable>
          {calendar === 'lunar' && (annual
            ? <Text style={styles.helpText}>Ngày âm cố định chỉ hiện một lần mỗi năm ở tháng thường. Tháng nhuận cùng số không tạo thêm sự kiện.</Text>
            : <><Pressable accessibilityRole="button" accessibilityState={{ checked: isLeap }} onPress={() => setIsLeap(!isLeap)} style={styles.option}><Text style={styles.optionText}>Tháng nhuận</Text><Text style={styles.optionValue}>{isLeap ? 'Có' : 'Không'}</Text></Pressable><Text style={styles.helpText}>Chọn Có chỉ khi sự kiện này thuộc tháng nhuận của năm đã nhập.</Text></>)}
          <Text style={styles.label}>GHI CHÚ</Text>
          <TextInput value={note} onChangeText={setNote} placeholder="Nội dung thêm (không bắt buộc)" placeholderTextColor={colors.muted} style={[styles.input, styles.noteInput]} multiline textAlignVertical="top" maxLength={500} accessibilityLabel="Ghi chú sự kiện" />
          {!!error && <Text style={styles.error}>{error}</Text>}
          <Pressable accessibilityRole="button" disabled={busy} onPress={submit} style={[styles.save, busy && styles.disabledInput]}><Text style={styles.saveText}>{busy ? 'Đang lưu...' : 'Lưu sự kiện'}</Text></Pressable>
          {!!event && <Pressable accessibilityRole="button" disabled={busy} onPress={() => confirmDelete ? remove() : setConfirmDelete(true)} style={styles.delete}><Text style={styles.deleteText}>{confirmDelete ? 'Chạm lần nữa để xóa' : 'Xóa sự kiện'}</Text></Pressable>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  </Modal>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.page, paddingVertical: 16 },
  heading: { color: colors.ink, fontSize: 24, fontWeight: '800' }, close: { padding: 8 }, closeText: { color: colors.forest, fontWeight: '700' },
  content: { paddingHorizontal: spacing.page, paddingBottom: 32 },
  label: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.2, marginTop: 18, marginBottom: 8 },
  input: { minHeight: 50, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.paper, paddingHorizontal: 14, color: colors.ink, fontSize: 15 },
  noteInput: { minHeight: 100, paddingTop: 13 }, choices: { flexDirection: 'row', gap: 9 },
  choice: { flex: 1, alignItems: 'center', paddingVertical: 13, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.paper },
  choiceSelected: { backgroundColor: colors.mint, borderColor: colors.leaf }, choiceText: { color: colors.muted, fontWeight: '700' }, choiceTextSelected: { color: colors.forest },
  dateFields: { flexDirection: 'row', gap: 9 }, dateInput: { flex: 1, minWidth: 0, height: 50, borderWidth: 1, borderColor: colors.line, borderRadius: 12, backgroundColor: colors.paper, paddingHorizontal: 12, color: colors.ink, fontSize: 15 },
  disabledInput: { opacity: .55 }, option: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 48 }, optionText: { color: colors.ink, fontSize: 14 }, optionValue: { color: colors.leaf, fontWeight: '700' },
  helpText: { color: colors.muted, fontSize: 12, lineHeight: 18, marginBottom: 3 },
  error: { color: colors.danger, fontSize: 13, marginTop: 12 }, save: { minHeight: 50, borderRadius: 14, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center', marginTop: 22 }, saveText: { color: colors.white, fontWeight: '800', fontSize: 15 },
  delete: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 10 }, deleteText: { color: colors.danger, fontWeight: '700' },
});
