export type Person = {
  id: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  birthYear: string;
  deathYear: string;
  hometown: string;
  biography: string;
  photoUri?: string;
  lineageParentId: string | null;
  otherParentId?: string | null;
  spouseOfId: string | null;
  inClan: boolean;
};

export type Genealogy = {
  clanName: string;
  origin: string;
  people: Person[];
  events?: CalendarEvent[];
  reminderTime?: ReminderTime;
};

export type ReminderTime = { hour: number; minute: number };

export type PersonInput = Omit<Person, 'id'>;

export type CalendarEvent = {
  id: string;
  title: string;
  note: string;
  calendar: 'solar' | 'lunar';
  day: number;
  month: number;
  year: number | null;
  isLeap: boolean;
};
