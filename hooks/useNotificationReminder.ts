import { NotificationService } from "../services/notificationService";
import { useState, useEffect, useRef } from "react";
import { ToastAndroid } from "react-native";

export function useNotificationReminder() {
  const [isEnabled, setIsEnabled] = useState(true);
  const [loading, setLoading] = useState(true);
  const isTogglingRef = useRef(false); // Prevent simultaneous toggle calls

  useEffect(() => {
    loadStatus();
  }, []);

  const loadStatus = async () => {
    const enabled = await NotificationService.isReminderEnabled();
    setIsEnabled(enabled);
    setLoading(false);
  };

  const toggle = async () => {
    // Prevent simultaneous toggle calls
    if (isTogglingRef.current) {
      return;
    }

    isTogglingRef.current = true;
    try {
      const hasPermission = await NotificationService.requestPermissions();
      if (!hasPermission) {
        ToastAndroid.show(
          "يرجى تفعيل الإشعارات من الإعدادات",
          ToastAndroid.LONG,
        );
        return;
      }
      const newStatus = await NotificationService.toggleReminder();
      setIsEnabled(newStatus);
    } finally {
      isTogglingRef.current = false;
    }
  };

  return { isEnabled, toggle, loading };
}
