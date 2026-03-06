import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';

// Configure how notifications appear when app is in foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * Request notification permissions. Must be called before scheduling.
 */
export async function requestPermissions(): Promise<boolean> {
  if (!Device.isDevice) {
    console.log('Notifications only work on physical devices');
    return false;
  }

  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === 'granted') return true;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/**
 * Schedule all daily meal notifications.
 * Cancels existing ones first to avoid duplicates.
 */
export async function scheduleDailyMealNotifications() {
  // Cancel all existing scheduled notifications
  await Notifications.cancelAllScheduledNotificationsAsync();

  // Breakfast — 7:00 AM daily
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Good morning! 🌅",
      body: "Time for breakfast — tap to see today's meal plan",
      data: { screen: '/(tabs)' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 7,
      minute: 0,
    },
  });

  // Lunch — 9:00 AM daily
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Lunch time! 🍽",
      body: "Check what's on the menu for lunch",
      data: { screen: '/(tabs)' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 9,
      minute: 0,
    },
  });

  // Dinner — 2:00 PM daily
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Dinner time! 🌙",
      body: "See tonight's dinner suggestion",
      data: { screen: '/(tabs)' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: 14,
      minute: 0,
    },
  });
}

/**
 * Schedule weekly Sunday pantry refresh reminder at 9 AM.
 */
export async function schedulePantryRefreshNotification() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "Weekly pantry check-in 🛒",
      body: "What's in your kitchen this week? Update your pantry for fresh meal ideas",
      data: { screen: '/pantry-refresh' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
      weekday: 1, // Sunday
      hour: 9,
      minute: 0,
    },
  });
}

/**
 * Schedule an allergen re-exposure reminder.
 * Fires 3 days from now to remind parent to re-expose.
 */
export async function scheduleAllergenReminder(allergenName: string) {
  const fireDate = new Date();
  fireDate.setDate(fireDate.getDate() + 3);
  fireDate.setHours(10, 0, 0, 0);

  await Notifications.scheduleNotificationAsync({
    content: {
      title: `${allergenName} re-exposure reminder`,
      body: `It's been 3 days — time to offer ${allergenName} again to maintain tolerance`,
      data: { screen: '/allergens' },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireDate,
    },
  });
}

/**
 * Set up all notifications after onboarding completes.
 */
export async function initializeNotifications() {
  const granted = await requestPermissions();
  if (!granted) return;

  await scheduleDailyMealNotifications();
  await schedulePantryRefreshNotification();
}

/**
 * Cancel all notifications (for settings toggle).
 */
export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

/**
 * Get count of scheduled notifications (for debugging/settings).
 */
export async function getScheduledCount(): Promise<number> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.length;
}
