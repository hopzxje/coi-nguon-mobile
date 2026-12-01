import type { Genealogy, ReminderTime } from './types';

// Existing clans keep their previous reminder time until an admin changes it.
export const DEFAULT_REMINDER_TIME: ReminderTime = { hour: 9, minute: 0 };

export function reminderTimeOf(data: Genealogy): ReminderTime {
  const time = data.reminderTime;
  return time && Number.isInteger(time.hour) && time.hour >= 0 && time.hour <= 23
    && Number.isInteger(time.minute) && time.minute >= 0 && time.minute <= 59
    ? time : DEFAULT_REMINDER_TIME;
}

export function formatReminderTime(time: ReminderTime) {
  return `${String(time.hour).padStart(2, '0')}:${String(time.minute).padStart(2, '0')}`;
}
