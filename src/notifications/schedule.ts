import { solarToLunar } from '@tuquet/lunar';
import { eventsForDate } from '../data/calendarEvents';
import { clanDateFor } from '../data/clanDates';
import type { CalendarEvent, ReminderTime } from '../data/types';

export type Reminder = { date: Date; title: string; body: string; key: string };

// Keep the pending queue small and refresh it when the app opens.
const MAX_PENDING = 60;
const LOOKAHEAD_DAYS = 400;

export function upcomingReminders(now: Date, events: CalendarEvent[], time: ReminderTime): Reminder[] {
  const result: Reminder[] = [];
  for (let offset = 0; offset <= LOOKAHEAD_DAYS && result.length < MAX_PENDING; offset++) {
    const eventDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset);
    const reminderDate = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate() - 1, time.hour, time.minute);
    if (reminderDate.getTime() <= now.getTime()) continue;
    const lunar = solarToLunar({ day: eventDate.getDate(), month: eventDate.getMonth() + 1, year: eventDate.getFullYear() });
    const clanDate = clanDateFor(lunar);
    const matching = eventsForDate(eventDate, lunar, events);
    if (!clanDate && !matching.length) continue;
    const labels = [...(clanDate ? [clanDate.label] : []), ...matching.map((event) => event.title)];
    result.push({
      key: `${eventDate.getFullYear()}-${eventDate.getMonth() + 1}-${eventDate.getDate()}`,
      date: reminderDate,
      title: labels.length === 1 ? `Ngày mai: ${labels[0]}` : 'Ngày mai có các sự kiện của dòng họ',
      body: labels.length === 1 ? 'Mở Cội Nguồn để xem chi tiết trong lịch.' : labels.join(' · '),
    });
  }
  return result;
}
