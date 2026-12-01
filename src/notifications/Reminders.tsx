import { ReminderContext } from './ReminderContract';

export function ReminderProvider({ children }: { children: React.ReactNode }) {
  return <ReminderContext.Provider value={{
    supported: false, enabled: false, permissionDenied: false, busy: false, error: '',
    enable: async () => {}, disable: async () => {},
  }}>{children}</ReminderContext.Provider>;
}
