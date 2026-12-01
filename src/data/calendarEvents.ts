import type { CalendarEvent } from './types';

export function eventsForDate(
  solar: Date,
  lunar: { day: number; month: number; year: number; isLeap: boolean },
  events: CalendarEvent[],
) {
  return events.filter((event) => {
    const date = event.calendar === 'solar'
      ? { day: solar.getDate(), month: solar.getMonth() + 1, year: solar.getFullYear(), isLeap: false }
      : lunar;
    return event.day === date.day && event.month === date.month
      && (event.year === null || event.year === date.year)
      && (event.calendar === 'solar' || (event.year === null ? !date.isLeap : event.isLeap === date.isLeap));
  });
}

export function eventDateLabel(event: CalendarEvent) {
  const date = `${event.day}/${event.month}${event.year === null ? '' : `/${event.year}`}`;
  const calendar = event.calendar === 'lunar' ? `âm lịch${event.year !== null && event.isLeap ? ' (tháng nhuận)' : ''}` : 'dương lịch';
  return `${date} ${calendar}${event.year === null ? ' · hằng năm' : ''}`;
}
