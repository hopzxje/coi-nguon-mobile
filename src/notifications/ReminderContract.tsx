import { createContext, useContext } from 'react';

export type ReminderState = {
  supported: boolean;
  enabled: boolean;
  permissionDenied: boolean;
  busy: boolean;
  error: string;
  enable: () => Promise<void>;
  disable: () => Promise<void>;
};

export const ReminderContext = createContext<ReminderState | null>(null);

export function useReminders() {
  const context = useContext(ReminderContext);
  if (!context) throw new Error('ReminderProvider is missing');
  return context;
}
