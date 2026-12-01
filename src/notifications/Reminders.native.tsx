import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Platform } from 'react-native';
import { useAuth } from '@/auth/AuthContext';
import { useGenealogy } from '@/data/GenealogyContext';
import { reminderTimeOf } from '@/data/reminderTime';
import type { ReminderTime } from '@/data/types';
import { ReminderContext } from './ReminderContract';
import { upcomingReminders } from './schedule';

const PREF_KEY = 'coi-nguon-calendar-reminders-enabled';
const PREFIX = 'coi-nguon-calendar-';
const CHANNEL = 'clan-calendar-reminders';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

function permissionGranted(status: Notifications.NotificationPermissionsStatus) {
  // eslint-disable-next-line import/namespace -- Expo re-exports this enum through export *.
  return status.granted || status.ios?.status === Notifications.IosAuthorizationStatus.PROVISIONAL;
}

async function cancelReminders(userId?: string) {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  const ownedPrefix = `${PREFIX}${userId ? `${userId}-` : ''}`;
  await Promise.all(pending.filter((item) => item.identifier.startsWith(ownedPrefix))
    .map((item) => Notifications.cancelScheduledNotificationAsync(item.identifier)));
}

async function scheduleReminders(events: ReturnType<typeof useGenealogy>['data']['events'], userId: string, time: ReminderTime) {
  await cancelReminders();
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Lịch dòng họ',
      // eslint-disable-next-line import/namespace -- Expo re-exports this enum through export *.
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  for (const reminder of upcomingReminders(new Date(), Array.isArray(events) ? events : [], time)) {
    await Notifications.scheduleNotificationAsync({
      identifier: `${PREFIX}${userId}-${reminder.key}`,
      content: { title: reminder.title, body: reminder.body, sound: 'default' },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminder.date,
        ...(Platform.OS === 'android' ? { channelId: CHANNEL } : {}),
      },
    });
  }
}

export function ReminderProvider({ children }: { children: React.ReactNode }) {
  const { session } = useAuth();
  const { account, ready, storageError, data } = useGenealogy();
  const reminderTime = reminderTimeOf(data);
  const [enabled, setEnabled] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [resumeCount, setResumeCount] = useState(0);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const generation = useRef(0);

  useEffect(() => {
    AsyncStorage.getItem(PREF_KEY).then((value) => setEnabled(value === 'true'))
      .catch(() => setError('Không đọc được cài đặt nhắc lịch.'))
      .finally(() => setLoaded(true));
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') setResumeCount((count) => count + 1);
    });
    return () => { listener.remove(); };
  }, []);

  const enqueue = useCallback((task: () => Promise<void>) => {
    const next = queue.current.then(task);
    queue.current = next.catch(() => {});
    return next;
  }, []);

  useEffect(() => () => {
    generation.current += 1;
    void enqueue(() => cancelReminders(session?.user.id));
  }, [enqueue, session?.user.id]);

  useEffect(() => {
    if (!loaded) return;
    const currentGeneration = ++generation.current;
    void enqueue(async () => {
      if (currentGeneration !== generation.current) return;
      if (!session || !enabled) {
        await cancelReminders();
        return;
      }
      if (!ready || storageError) return; // Keep existing reminders when temporarily offline.
      if (!account || account.must_change_password) {
        await cancelReminders();
        return;
      }
      const permission = await Notifications.getPermissionsAsync();
      if (!permissionGranted(permission)) {
        setPermissionDenied(true);
        await cancelReminders();
        return;
      }
      setPermissionDenied(false);
      try { await scheduleReminders(data.events, session.user.id, reminderTime); setError(''); }
      catch { setError('Không cập nhật được lịch nhắc. Hãy mở lại app để thử lại.'); }
    });
  }, [account, data.events, enabled, enqueue, loaded, ready, reminderTime, resumeCount, session, storageError]);

  const enable = useCallback(async () => {
    setBusy(true); setError('');
    try {
      if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Lịch dòng họ',
        // eslint-disable-next-line import/namespace -- Expo re-exports this enum through export *.
        importance: Notifications.AndroidImportance.DEFAULT,
      });
      let permission = await Notifications.getPermissionsAsync();
      if (!permissionGranted(permission)) permission = await Notifications.requestPermissionsAsync();
      if (!permissionGranted(permission)) { setPermissionDenied(true); return; }
      setPermissionDenied(false);
      await AsyncStorage.setItem(PREF_KEY, 'true');
      setEnabled(true);
    } catch { setError('Không bật được nhắc lịch. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  }, []);

  const disable = useCallback(async () => {
    setBusy(true); setError('');
    try {
      await enqueue(cancelReminders);
      await AsyncStorage.setItem(PREF_KEY, 'false');
      setEnabled(false);
    } catch { setError('Không tắt được nhắc lịch. Vui lòng thử lại.'); }
    finally { setBusy(false); }
  }, [enqueue]);

  return <ReminderContext.Provider value={{ supported: true, enabled, permissionDenied, busy, error, enable, disable }}>
    {children}
  </ReminderContext.Provider>;
}
