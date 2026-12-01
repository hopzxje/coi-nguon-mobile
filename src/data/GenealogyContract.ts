import { createContext } from 'react';
import { CalendarEvent, Genealogy, PersonInput, ReminderTime } from './types';

export type Account = { user_id: string; clan_id: string; username: string; person_id: string | null; role: 'admin' | 'member'; must_change_password: boolean };
export type AddedPerson = { id: string; username?: string; temporaryPassword?: string };

export type GenealogyContextValue = {
  data: Genealogy;
  ready: boolean;
  storageError: string | null;
  cloud: boolean;
  account: Account | null;
  canEdit: boolean;
  refresh: () => Promise<void>;
  addPerson: (input: PersonInput) => Promise<AddedPerson>;
  updatePerson: (id: string, input: PersonInput) => Promise<void>;
  updateClan: (clanName: string, origin: string) => Promise<void>;
  updateReminderTime: (time: ReminderTime) => Promise<void>;
  saveCalendarEvent: (event: CalendarEvent) => Promise<void>;
  deleteCalendarEvent: (id: string) => Promise<void>;
};

export const GenealogyContext = createContext<GenealogyContextValue | null>(null);
