import AsyncStorage from "@react-native-async-storage/async-storage";
import { PermissionResponse } from "expo-modules-core";
import * as Notifications from "expo-notifications";

const REMINDER_KEY = "music_reminder_enabled";
const REMINDER_IDS_KEY = "music_reminder_ids";
const INTERVAL_HOURS = 5;

// Dynamic reminder messages in Arabic
const REMINDER_MESSAGES = [
  {
    title: "🎵 مزاجك يحتاج موسيقى",
    body: "اضغط تشغيل ودع الألحان تضبط يومك 🎶",
  },
  {
    title: "🎧 استراحة على مزاجك",
    body: "خذ دقيقة لنفسك واستمتع بنغمة تحبها",
  },
  {
    title: "🎶 عالمك الموسيقي بانتظارك",
    body: "قوائمك جاهزة… فقط اضغط واستمتع",
  },
  {
    title: "🎼 لحظة صفاء",
    body: "دع الموسيقى تأخذك بعيدًا عن الضغوط",
  },
  {
    title: "🎸 جرعة طاقة!",
    body: "ارفع معنوياتك بأغنية تحبها الآن",
  },
  {
    title: "🎹 اكتشف شيئًا جديدًا",
    body: "ربما تجد اليوم أغنيتك المفضلة القادمة",
  },
  {
    title: "🎺 هدوء بنغمة",
    body: "استرخِ قليلًا… الموسيقى هنا من أجلك",
  },
  {
    title: "🎤 افتح واستمتع",
    body: "الموسيقى بانتظارك، لا تجعلها تنتظر طويلًا 😉",
  },
  {
    title: "🌙 موسيقى المساء",
    body: "اختم يومك بلحن هادئ ومريح",
  },
  {
    title: "☀️ بداية بنغمة",
    body: "ابدأ يومك بطاقة إيجابية وموسيقى رائعة",
  },
];
// Get a random message
const getRandomMessage = () => {
  const index = Math.floor(Math.random() * REMINDER_MESSAGES.length);
  return REMINDER_MESSAGES[index];
};

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  // Request permissions
  async requestPermissions(): Promise<boolean> {
    const { status } =
      (await Notifications.requestPermissionsAsync()) as PermissionResponse;
    return status === "granted";
  },

  // Schedule repeating reminder every 4 hours with dynamic messages
  async scheduleReminder(): Promise<void> {
    // Cancel existing reminders first
    await this.cancelReminder();

    const notificationIds: string[] = [];
    const now = new Date();

    // Schedule notifications for the next 7 days, every 4 hours
    for (let day = 0; day < 7; day++) {
      for (let hour = 0; hour < 24; hour += INTERVAL_HOURS) {
        const scheduledDate = new Date();
        scheduledDate.setDate(now.getDate() + day);
        scheduledDate.setHours(hour, 0, 0, 0);

        // Only schedule future notifications
        if (scheduledDate > now) {
          const message = getRandomMessage();

          const notificationId = await Notifications.scheduleNotificationAsync({
            content: {
              title: message.title,
              body: message.body,
              sound: true,
              data: { type: "music_reminder" },
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.DATE,
              date: scheduledDate,
            },
          });

          notificationIds.push(notificationId);
        }
      }
    }

    // Save notification IDs and enabled state
    await AsyncStorage.setItem(
      REMINDER_IDS_KEY,
      JSON.stringify(notificationIds),
    );
    await AsyncStorage.setItem(REMINDER_KEY, "true");

    // Removed debug log: scheduled reminders are now silent
    // console.log(`[NotificationService] Scheduled ${notificationIds.length} music reminders`);
  },

  // Cancel all scheduled reminders
  async cancelReminder(): Promise<void> {
    // Get and cancel all stored notification IDs
    const storedIds = await AsyncStorage.getItem(REMINDER_IDS_KEY);
    if (storedIds) {
      const notificationIds: string[] = JSON.parse(storedIds);
      for (const id of notificationIds) {
        await Notifications.cancelScheduledNotificationAsync(id);
      }
    }

    // Also cancel all scheduled notifications as a fallback
    await Notifications.cancelAllScheduledNotificationsAsync();

    // Clear storage
    await AsyncStorage.removeItem(REMINDER_IDS_KEY);
    await AsyncStorage.setItem(REMINDER_KEY, "false");

    // Removed debug log: cancelled reminders are now silent
    // console.log("[NotificationService] Cancelled all music reminders");
  },

  // Check if reminder is enabled
  async isReminderEnabled(): Promise<boolean> {
    const value = await AsyncStorage.getItem(REMINDER_KEY);
    // Default to enabled on first launch when preference is not stored yet.
    return value !== "false";
  },

  // Toggle reminder on/off
  async toggleReminder(): Promise<boolean> {
    const isEnabled = await this.isReminderEnabled();
    if (isEnabled) {
      await this.cancelReminder();
      return false;
    } else {
      await this.scheduleReminder();
      return true;
    }
  },

  // Check if reminders need to be rescheduled (call this periodically)
  async checkAndReschedule(): Promise<void> {
    const isEnabled = await this.isReminderEnabled();
    if (!isEnabled) return;

    const storedIds = await AsyncStorage.getItem(REMINDER_IDS_KEY);
    if (!storedIds) {
      // No stored IDs, reschedule
      await this.scheduleReminder();
      return;
    }

    const notificationIds: string[] = JSON.parse(storedIds);
    const scheduledNotifications =
      await Notifications.getAllScheduledNotificationsAsync();

    // Count how many of our notifications are still scheduled
    const activeReminders = scheduledNotifications.filter((notif) =>
      notificationIds.includes(notif.identifier),
    );

    // If less than 10 notifications remaining, reschedule
    if (activeReminders.length < 10) {
      // Removed debug log: automatic rescheduling is now silent
      // console.log(`[NotificationService] Only ${activeReminders.length} reminders left, rescheduling...`);
      await this.scheduleReminder();
    }
  },
};
