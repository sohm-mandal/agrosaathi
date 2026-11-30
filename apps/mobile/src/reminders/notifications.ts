import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

const CHANNEL_ID = 'reminders';

/** Local notifications are not available in a browser. */
export const remindersSupported = Platform.OS !== 'web';

export interface PlannedReminder {
  title: string;
  body: string;
  date: Date;
}

async function prepare(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Farm reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}

/** Asks for permission if needed. Returns true when reminders may be shown. */
export async function ensureReminderPermission(): Promise<boolean> {
  if (!remindersSupported) return false;
  try {
    await prepare();
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  } catch {
    return false;
  }
}

/** Replaces every scheduled reminder with the given ones. An empty list clears them all. */
export async function replaceReminders(reminders: readonly PlannedReminder[]): Promise<void> {
  if (!remindersSupported) return;
  try {
    await prepare();
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const reminder of reminders) {
      await Notifications.scheduleNotificationAsync({
        content: { title: reminder.title, body: reminder.body },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: reminder.date,
          channelId: CHANNEL_ID,
        },
      });
    }
  } catch {
    // Scheduling is best effort: the calendar screen still shows every task.
  }
}
