export const clanDates = [
  { day: 15, month: 1, label: 'Rằm họ tháng Giêng' },
  { day: 14, month: 7, label: 'Rằm họ tháng Bảy' },
] as const;

export function clanDateFor(lunar: { day: number; month: number; isLeap: boolean }) {
  if (lunar.isLeap) return undefined;
  return clanDates.find((date) => date.day === lunar.day && date.month === lunar.month);
}
