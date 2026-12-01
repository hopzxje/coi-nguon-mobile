import { Ionicons } from '@expo/vector-icons';
import { getCanChiYear, solarToLunar } from '@tuquet/lunar';
import { useCallback, useMemo, useState } from 'react';
import { PanResponder, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useGenealogy } from '@/data/GenealogyContext';
import { eventDateLabel, eventsForDate } from '@/data/calendarEvents';
import { clanDateFor } from '@/data/clanDates';
import { CalendarEvent } from '@/data/types';
import { CalendarEventEditor } from '@/ui/CalendarEventEditor';
import { colors, spacing } from '@/ui/theme';
import { useReminders } from '@/notifications/ReminderContract';

const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const fullWeekDays = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

function sameDate(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function CalendarScreen() {
  const { data, canEdit, saveCalendarEvent, deleteCalendarEvent } = useGenealogy();
  const reminders = useReminders();
  const [selected, setSelected] = useState(() => new Date());
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<CalendarEvent | undefined>();
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const today = new Date();
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const lunarSelected = solarToLunar({ day: selected.getDate(), month: selected.getMonth() + 1, year: selected.getFullYear() });
  const selectedClanDate = clanDateFor(lunarSelected);
  const events = Array.isArray(data.events) ? data.events : [];
  const selectedEvents = eventsForDate(selected, lunarSelected, events);
  const yearName = getCanChiYear(lunarSelected.year).full;
  const days = useMemo(() => {
    const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7;
    const dayCount = new Date(year, month + 1, 0).getDate();
    const rows = Math.ceil((firstWeekday + dayCount) / 7);
    return Array.from({ length: rows * 7 }, (_, index) => {
      const day = index - firstWeekday + 1;
      if (day < 1 || day > dayCount) return null;
      return { day, lunar: solarToLunar({ day, month: month + 1, year }) };
    });
  }, [month, year]);

  const changeMonth = useCallback((offset: number) => {
    const next = new Date(year, month + offset, 1);
    setViewMonth(next);
    const day = Math.min(selected.getDate(), new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate());
    setSelected(new Date(next.getFullYear(), next.getMonth(), day));
  }, [month, selected, year]);

  const monthSwipe = useMemo(() => PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) =>
      gesture.numberActiveTouches === 1 && Math.abs(gesture.dx) > 18 && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.3,
    onPanResponderRelease: (_, gesture) => {
      if (Math.abs(gesture.dx) >= 55 || (Math.abs(gesture.dx) >= 30 && Math.abs(gesture.vx) > 0.35)) {
        changeMonth(gesture.dx < 0 ? 1 : -1);
      }
    },
  }), [changeMonth]);

  function openEditor(event?: CalendarEvent) {
    setEditing(event);
    setEditorOpen(true);
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.kicker}>CỘI NGUỒN · LỊCH VIỆT</Text>
      <View style={styles.titleRow}><Text style={styles.title}>Lịch âm dương</Text>{canEdit && <Pressable accessibilityRole="button" accessibilityLabel="Thêm sự kiện lịch" onPress={() => openEditor()} style={styles.addButton}><Ionicons name="add" size={22} color={colors.forest} /></Pressable>}</View>
      <Text style={styles.description}>Theo dõi ngày dương và ngày âm Việt Nam trên cùng một lịch. Vuốt ngang để đổi tháng.</Text>

      <View style={styles.calendarCard} {...monthSwipe.panHandlers}>
        <View style={styles.monthBar}>
          <Pressable accessibilityRole="button" accessibilityLabel="Tháng trước" onPress={() => changeMonth(-1)} style={styles.arrow}><Ionicons name="chevron-back" size={20} color={colors.forest} /></Pressable>
          <View style={styles.monthTitleWrap}><Text style={styles.monthTitle}>Tháng {month + 1}, {year}</Text><Text style={styles.monthSubtitle}>DƯƠNG LỊCH</Text></View>
          <Pressable accessibilityRole="button" accessibilityLabel="Tháng sau" onPress={() => changeMonth(1)} style={styles.arrow}><Ionicons name="chevron-forward" size={20} color={colors.forest} /></Pressable>
        </View>
        <View style={styles.weekRow}>{weekDays.map((day, index) => <Text key={day} style={[styles.weekLabel, index === 6 && styles.sunday]}>{day}</Text>)}</View>
        <View style={styles.grid}>{days.map((item, index) => {
          if (!item) return <View key={`blank-${index}`} style={styles.dayCell} />;
          const date = new Date(year, month, item.day);
          const active = sameDate(date, selected);
          const isToday = sameDate(date, today);
          const lunarMilestone = item.lunar.day === 1 || item.lunar.day === 15;
          const clanDate = clanDateFor(item.lunar);
          const dayEvents = eventsForDate(date, item.lunar, events);
          return <Pressable key={item.day} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`${item.day} tháng ${month + 1} dương lịch, ${item.lunar.day} tháng ${item.lunar.month} âm lịch${item.lunar.isLeap ? ' nhuận' : ''}${clanDate ? `, ${clanDate.label}` : ''}${dayEvents.length ? `, ${dayEvents.map((event) => event.title).join(', ')}` : ''}`} onPress={() => setSelected(date)} style={[styles.dayCell, clanDate && styles.clanDay, active && styles.daySelected, active && clanDate && styles.clanDaySelected, isToday && !active && styles.dayToday]}>
            {clanDate && <View style={[styles.clanMark, active && styles.clanMarkSelected]} />}
            <Text style={[styles.solarDay, index % 7 === 6 && styles.sunday, active && styles.selectedText]}>{item.day}</Text>
            <Text style={[styles.lunarDay, lunarMilestone && styles.lunarMilestone, clanDate && styles.clanLunarDay, active && styles.selectedSubtext]}>{lunarMilestone ? `${item.lunar.day}/${item.lunar.month}${item.lunar.isLeap ? 'N' : ''}` : item.lunar.day}</Text>
            {!!dayEvents.length && <View style={[styles.eventDot, active && styles.eventDotSelected]} />}
          </Pressable>;
        })}</View>
        <View style={styles.legend}><View style={styles.legendDot} /><Text style={styles.legendText}>Ngày dương</Text><View style={[styles.legendDot, styles.lunarDot]} /><Text style={styles.legendText}>Ngày âm</Text><View style={[styles.legendDot, styles.clanLegendDot]} /><Text style={styles.legendText}>Rằm họ</Text><View style={[styles.legendDot, styles.eventLegendDot]} /><Text style={styles.legendText}>Sự kiện</Text></View>
      </View>

      <View style={styles.detailCard}>
        <Text style={styles.selectedDate}>{fullWeekDays[selected.getDay()]}, {selected.getDate()} tháng {selected.getMonth() + 1} năm {selected.getFullYear()}</Text>
        {selectedClanDate && <View style={styles.clanDetailBanner}><Ionicons name="sparkles" size={18} color={colors.gold} /><Text style={styles.clanDetailText}>{selectedClanDate.label.toUpperCase()} · NGÀY RẰM HỌ</Text></View>}
        <View style={styles.dateDivider} />
        <View style={styles.lunarDetail}><View style={styles.moonIcon}><Ionicons name="moon-outline" size={22} color={colors.gold} /></View><View style={{ flex: 1 }}><Text style={styles.lunarLabel}>ÂM LỊCH VIỆT NAM</Text><Text style={styles.lunarValue}>Ngày {lunarSelected.day} tháng {lunarSelected.month}{lunarSelected.isLeap ? ' nhuận' : ''}</Text><Text style={styles.lunarYear}>Năm {yearName} ({lunarSelected.year})</Text></View></View>
      </View>
      {(selectedEvents.length > 0 || canEdit) && <View style={styles.eventsCard}>
        <View style={styles.eventsHeading}><Text style={styles.eventsTitle}>Sự kiện ngày này</Text>{canEdit && <Pressable accessibilityRole="button" onPress={() => openEditor()}><Text style={styles.addText}>Thêm sự kiện</Text></Pressable>}</View>
        {selectedEvents.length ? selectedEvents.map((event) => <Pressable key={event.id} accessibilityRole="button" disabled={!canEdit} onPress={() => openEditor(event)} style={styles.eventRow}>
          <View style={styles.eventIcon}><Ionicons name="calendar-outline" size={18} color={colors.leaf} /></View>
          <View style={{ flex: 1 }}><Text style={styles.eventTitle}>{event.title}</Text><Text style={styles.eventMeta}>{eventDateLabel(event)}</Text>{!!event.note && <Text style={styles.eventNote}>{event.note}</Text>}</View>
          {canEdit && <Ionicons name="create-outline" size={18} color={colors.muted} />}
        </Pressable>) : <Text style={styles.noEvents}>Chưa có sự kiện nào trong ngày này.</Text>}
      </View>}
      {canEdit && events.length > 0 && <View style={styles.eventsCard}>
        <Text style={styles.eventsTitle}>Quản lý sự kiện</Text>
        {events.map((event) => <Pressable key={event.id} accessibilityRole="button" accessibilityLabel={`Sửa ${event.title}`} onPress={() => openEditor(event)} style={styles.eventRow}>
          <View style={{ flex: 1 }}><Text style={styles.eventTitle}>{event.title}</Text><Text style={styles.eventMeta}>{eventDateLabel(event)}</Text></View>
          <Ionicons name="create-outline" size={18} color={colors.muted} />
        </Pressable>)}
      </View>}
      {reminders.supported && <View style={styles.reminderCard}>
        <Text style={styles.eventsTitle}>Nhắc lịch dòng họ</Text>
        <Text style={styles.reminderDescription}>Thông báo lúc 9 giờ sáng, trước rằm họ và sự kiện 1 ngày. Lịch nhắc được cập nhật khi bạn mở app hoặc khi admin sửa lịch trong lúc app đang mở.</Text>
        {reminders.permissionDenied && <Text style={styles.reminderWarning}>Điện thoại chưa cho phép thông báo. Hãy bật quyền trong cài đặt thiết bị rồi thử lại.</Text>}
        {!!reminders.error && <Text style={styles.reminderWarning}>{reminders.error}</Text>}
        <Pressable accessibilityRole="button" disabled={reminders.busy} onPress={() => void (reminders.enabled && !reminders.permissionDenied ? reminders.disable() : reminders.enable())} style={[styles.reminderButton, reminders.enabled && !reminders.permissionDenied && styles.reminderButtonActive]}>
          <Text style={[styles.reminderButtonText, reminders.enabled && !reminders.permissionDenied && styles.reminderButtonTextActive]}>{reminders.busy ? 'Đang cập nhật...' : reminders.permissionDenied ? 'Kiểm tra lại quyền' : reminders.enabled ? 'Tắt nhắc lịch' : 'Bật nhắc lịch'}</Text>
        </Pressable>
      </View>}
      <Text style={styles.note}>Lịch âm được tính theo múi giờ Việt Nam (UTC+7).</Text>
    </ScrollView>
    {editorOpen && <CalendarEventEditor key={editing?.id ?? selected.toDateString()} selected={selected} lunar={lunarSelected} event={editing} onClose={() => setEditorOpen(false)} onSave={saveCalendarEvent} onDelete={deleteCalendarEvent} />}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.page, paddingTop: 18, paddingBottom: 32 },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: colors.ink, fontSize: 29, fontWeight: '800', letterSpacing: -.7, marginTop: 6 },
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  addButton: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mint },
  description: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 9, marginBottom: 20 },
  calendarCard: { backgroundColor: colors.paper, borderRadius: 20, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 10, paddingTop: 12, paddingBottom: 13 },
  monthBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13, paddingHorizontal: 4 },
  arrow: { width: 38, height: 38, borderRadius: 12, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  monthTitleWrap: { alignItems: 'center' }, monthTitle: { color: colors.ink, fontSize: 18, fontWeight: '800' },
  monthSubtitle: { color: colors.leaf, fontSize: 9, fontWeight: '800', letterSpacing: 1.3, marginTop: 3 },
  weekRow: { flexDirection: 'row', paddingBottom: 8, borderBottomWidth: 1, borderBottomColor: colors.line },
  weekLabel: { flex: 1, textAlign: 'center', color: colors.muted, fontSize: 11, fontWeight: '800' }, sunday: { color: colors.danger },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingTop: 5 },
  dayCell: { width: '14.2857%', height: 54, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  daySelected: { backgroundColor: colors.forest }, dayToday: { borderWidth: 1, borderColor: colors.leaf },
  clanDay: { backgroundColor: colors.goldLight, borderWidth: 1, borderColor: colors.gold },
  clanDaySelected: { backgroundColor: colors.gold },
  clanMark: { position: 'absolute', top: 5, right: 6, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.gold },
  clanMarkSelected: { backgroundColor: colors.white },
  eventDot: { position: 'absolute', bottom: 3, width: 5, height: 5, borderRadius: 3, backgroundColor: colors.leaf }, eventDotSelected: { backgroundColor: colors.white },
  solarDay: { color: colors.ink, fontSize: 16, fontWeight: '800' }, selectedText: { color: colors.white },
  lunarDay: { color: colors.muted, fontSize: 10, marginTop: 2 }, lunarMilestone: { color: colors.gold, fontWeight: '800' }, clanLunarDay: { color: colors.gold, fontWeight: '800' }, selectedSubtext: { color: '#DFE9D7' },
  legend: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 11 },
  legendDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.forest, marginLeft: 5 }, lunarDot: { backgroundColor: colors.muted }, clanLegendDot: { backgroundColor: colors.gold }, eventLegendDot: { backgroundColor: colors.leaf },
  legendText: { color: colors.muted, fontSize: 10 },
  detailCard: { backgroundColor: colors.paper, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 18, marginTop: 16 },
  selectedDate: { color: colors.ink, fontSize: 18, fontWeight: '800', lineHeight: 25 },
  clanDetailBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.goldLight, borderRadius: 11, paddingHorizontal: 11, paddingVertical: 10, marginTop: 13 },
  clanDetailText: { color: colors.gold, fontSize: 11, fontWeight: '800', flex: 1 },
  dateDivider: { height: 1, backgroundColor: colors.line, marginVertical: 16 },
  lunarDetail: { flexDirection: 'row', alignItems: 'center', gap: 12 }, moonIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.goldLight, alignItems: 'center', justifyContent: 'center' },
  lunarLabel: { color: colors.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.1 }, lunarValue: { color: colors.ink, fontSize: 17, fontWeight: '800', marginTop: 4 }, lunarYear: { color: colors.muted, fontSize: 12, marginTop: 3 },
  eventsCard: { backgroundColor: colors.paper, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 18, marginTop: 16 },
  eventsHeading: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, eventsTitle: { color: colors.ink, fontWeight: '800', fontSize: 17 }, addText: { color: colors.leaf, fontWeight: '700', fontSize: 13 },
  eventRow: { flexDirection: 'row', alignItems: 'center', gap: 11, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 13, marginTop: 13 }, eventIcon: { width: 37, height: 37, borderRadius: 11, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center' },
  eventTitle: { color: colors.ink, fontWeight: '800', fontSize: 14 }, eventMeta: { color: colors.leaf, fontSize: 12, marginTop: 3 }, eventNote: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 5 }, noEvents: { color: colors.muted, fontSize: 13, marginTop: 14 },
  note: { color: colors.muted, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 14 },
  reminderCard: { backgroundColor: colors.paper, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 18, marginTop: 16 },
  reminderDescription: { color: colors.muted, fontSize: 12, lineHeight: 19, marginTop: 8 },
  reminderWarning: { color: colors.danger, fontSize: 12, lineHeight: 18, marginTop: 8 },
  reminderButton: { minHeight: 46, borderRadius: 12, backgroundColor: colors.forest, justifyContent: 'center', alignItems: 'center', marginTop: 14 },
  reminderButtonActive: { backgroundColor: colors.mint },
  reminderButtonText: { color: colors.white, fontSize: 13, fontWeight: '800' },
  reminderButtonTextActive: { color: colors.forest },
});
