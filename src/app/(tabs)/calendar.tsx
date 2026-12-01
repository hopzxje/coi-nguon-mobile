import { Ionicons } from '@expo/vector-icons';
import { getCanChiYear, lunarToSolar, solarToLunar } from '@tuquet/lunar';
import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { clanDateFor, clanDates } from '@/data/clanDates';
import { colors, spacing } from '@/ui/theme';

const weekDays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const fullWeekDays = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy'];

function sameDate(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export default function CalendarScreen() {
  const [selected, setSelected] = useState(() => new Date());
  const [viewMonth, setViewMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const today = new Date();
  const year = viewMonth.getFullYear();
  const month = viewMonth.getMonth();
  const lunarSelected = solarToLunar({ day: selected.getDate(), month: selected.getMonth() + 1, year: selected.getFullYear() });
  const selectedClanDate = clanDateFor(lunarSelected);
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

  function changeMonth(offset: number) {
    const next = new Date(year, month + offset, 1);
    setViewMonth(next);
    const day = Math.min(selected.getDate(), new Date(next.getFullYear(), next.getMonth() + 1, 0).getDate());
    setSelected(new Date(next.getFullYear(), next.getMonth(), day));
  }

  function goToday() {
    const now = new Date();
    setSelected(now);
    setViewMonth(new Date(now.getFullYear(), now.getMonth(), 1));
  }

  function goToClanDate(day: number, lunarMonth: number) {
    const solar = lunarToSolar({ day, month: lunarMonth, year: lunarSelected.year });
    const date = new Date(solar.year, solar.month - 1, solar.day);
    setSelected(date);
    setViewMonth(new Date(solar.year, solar.month - 1, 1));
  }

  return <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.kicker}>CỘI NGUỒN · LỊCH VIỆT</Text>
      <Text style={styles.title}>Lịch âm dương</Text>
      <Text style={styles.description}>Theo dõi ngày dương và ngày âm Việt Nam trên cùng một lịch.</Text>

      <View style={styles.calendarCard}>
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
          const lunarNewMonth = item.lunar.day === 1;
          const clanDate = clanDateFor(item.lunar);
          return <Pressable key={item.day} accessibilityRole="button" accessibilityState={{ selected: active }} accessibilityLabel={`${item.day} tháng ${month + 1} dương lịch, ${item.lunar.day} tháng ${item.lunar.month} âm lịch${item.lunar.isLeap ? ' nhuận' : ''}${clanDate ? `, ${clanDate.label}` : ''}`} onPress={() => setSelected(date)} style={[styles.dayCell, clanDate && styles.clanDay, active && styles.daySelected, active && clanDate && styles.clanDaySelected, isToday && !active && styles.dayToday]}>
            {clanDate && <View style={[styles.clanMark, active && styles.clanMarkSelected]} />}
            <Text style={[styles.solarDay, index % 7 === 6 && styles.sunday, active && styles.selectedText]}>{item.day}</Text>
            <Text style={[styles.lunarDay, lunarNewMonth && styles.lunarFirst, clanDate && styles.clanLunarDay, active && styles.selectedSubtext]}>{lunarNewMonth ? `1/${item.lunar.month}${item.lunar.isLeap ? 'N' : ''}` : item.lunar.day}</Text>
          </Pressable>;
        })}</View>
        <View style={styles.legend}><View style={styles.legendDot} /><Text style={styles.legendText}>Ngày dương</Text><View style={[styles.legendDot, styles.lunarDot]} /><Text style={styles.legendText}>Ngày âm</Text><View style={[styles.legendDot, styles.clanLegendDot]} /><Text style={styles.legendText}>Rằm họ</Text></View>
      </View>

      <View style={styles.clanDatesCard}>
        <View style={styles.clanDatesHeading}><Ionicons name="sparkles-outline" size={18} color={colors.gold} /><Text style={styles.clanDatesTitle}>Ngày rằm họ</Text><Text style={styles.clanDatesYear}>Năm âm {lunarSelected.year}</Text></View>
        {clanDates.map((date) => {
          const solar = lunarToSolar({ day: date.day, month: date.month, year: lunarSelected.year });
          return <Pressable key={`${date.day}-${date.month}`} accessibilityRole="button" accessibilityLabel={`Xem ${date.label}, ngày ${date.day} tháng ${date.month} âm lịch`} onPress={() => goToClanDate(date.day, date.month)} style={styles.clanDateRow}>
            <View style={styles.clanDateBadge}><Text style={styles.clanDateBadgeText}>{date.day}/{date.month}</Text></View>
            <View style={{ flex: 1 }}><Text style={styles.clanDateName}>{date.label}</Text><Text style={styles.clanDateSolar}>Dương lịch: {solar.day}/{solar.month}/{solar.year}</Text></View>
            <Ionicons name="chevron-forward" size={17} color={colors.gold} />
          </Pressable>;
        })}
      </View>

      <View style={styles.detailCard}>
        <View style={styles.detailHeading}><Ionicons name="sunny-outline" size={20} color={colors.gold} /><Text style={styles.detailEyebrow}>NGÀY ĐÃ CHỌN</Text><Pressable accessibilityRole="button" onPress={goToday} style={styles.todayButton}><Text style={styles.todayText}>Hôm nay</Text></Pressable></View>
        <Text style={styles.selectedDate}>{fullWeekDays[selected.getDay()]}, {selected.getDate()} tháng {selected.getMonth() + 1} năm {selected.getFullYear()}</Text>
        {selectedClanDate && <View style={styles.clanDetailBanner}><Ionicons name="sparkles" size={18} color={colors.gold} /><Text style={styles.clanDetailText}>{selectedClanDate.label.toUpperCase()} · NGÀY RẰM HỌ</Text></View>}
        <View style={styles.dateDivider} />
        <View style={styles.lunarDetail}><View style={styles.moonIcon}><Ionicons name="moon-outline" size={22} color={colors.gold} /></View><View style={{ flex: 1 }}><Text style={styles.lunarLabel}>ÂM LỊCH VIỆT NAM</Text><Text style={styles.lunarValue}>Ngày {lunarSelected.day} tháng {lunarSelected.month}{lunarSelected.isLeap ? ' nhuận' : ''}</Text><Text style={styles.lunarYear}>Năm {yearName} ({lunarSelected.year})</Text></View></View>
      </View>
      <Text style={styles.note}>Lịch âm được tính theo múi giờ Việt Nam (UTC+7).</Text>
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: spacing.page, paddingTop: 18, paddingBottom: 32 },
  kicker: { color: colors.leaf, fontSize: 11, fontWeight: '800', letterSpacing: 1.8 },
  title: { color: colors.ink, fontSize: 29, fontWeight: '800', letterSpacing: -.7, marginTop: 6 },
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
  solarDay: { color: colors.ink, fontSize: 16, fontWeight: '800' }, selectedText: { color: colors.white },
  lunarDay: { color: colors.muted, fontSize: 10, marginTop: 2 }, lunarFirst: { color: colors.gold, fontWeight: '800' }, clanLunarDay: { color: colors.gold, fontWeight: '800' }, selectedSubtext: { color: '#DFE9D7' },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5, marginTop: 11 },
  legendDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.forest, marginLeft: 5 }, lunarDot: { backgroundColor: colors.muted }, clanLegendDot: { backgroundColor: colors.gold },
  legendText: { color: colors.muted, fontSize: 10 },
  clanDatesCard: { backgroundColor: colors.paper, borderRadius: 20, borderWidth: 1, borderColor: colors.line, paddingHorizontal: 16, paddingTop: 16, paddingBottom: 5, marginTop: 16 },
  clanDatesHeading: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  clanDatesTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', flex: 1 }, clanDatesYear: { color: colors.muted, fontSize: 11 },
  clanDateRow: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 67, borderTopWidth: 1, borderTopColor: colors.line },
  clanDateBadge: { width: 43, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.goldLight },
  clanDateBadgeText: { color: colors.gold, fontSize: 12, fontWeight: '800' },
  clanDateName: { color: colors.ink, fontSize: 13, fontWeight: '800' }, clanDateSolar: { color: colors.muted, fontSize: 11, marginTop: 3 },
  detailCard: { backgroundColor: colors.paper, borderRadius: 20, borderWidth: 1, borderColor: colors.line, padding: 18, marginTop: 16 },
  detailHeading: { flexDirection: 'row', alignItems: 'center', gap: 8 }, detailEyebrow: { color: colors.leaf, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, flex: 1 },
  todayButton: { backgroundColor: colors.mint, paddingHorizontal: 11, paddingVertical: 7, borderRadius: 10 }, todayText: { color: colors.forest, fontSize: 11, fontWeight: '800' },
  selectedDate: { color: colors.ink, fontSize: 18, fontWeight: '800', lineHeight: 25, marginTop: 11 },
  clanDetailBanner: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.goldLight, borderRadius: 11, paddingHorizontal: 11, paddingVertical: 10, marginTop: 13 },
  clanDetailText: { color: colors.gold, fontSize: 11, fontWeight: '800', flex: 1 },
  dateDivider: { height: 1, backgroundColor: colors.line, marginVertical: 16 },
  lunarDetail: { flexDirection: 'row', alignItems: 'center', gap: 12 }, moonIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: colors.goldLight, alignItems: 'center', justifyContent: 'center' },
  lunarLabel: { color: colors.gold, fontSize: 10, fontWeight: '800', letterSpacing: 1.1 }, lunarValue: { color: colors.ink, fontSize: 17, fontWeight: '800', marginTop: 4 }, lunarYear: { color: colors.muted, fontSize: 12, marginTop: 3 },
  note: { color: colors.muted, fontSize: 11, lineHeight: 16, textAlign: 'center', marginTop: 14 },
});
