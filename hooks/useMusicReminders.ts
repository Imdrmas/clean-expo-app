// src/hooks/useMusicReminders.ts
import { useState, useEffect, useCallback } from "react";
import { NotificationService } from "../services/notificationService";

interface UseMusicRemindersReturn {
  enabled: boolean;
  loading: boolean;
  toggleReminders: () => Promise<void>;
  refreshStatus: () => Promise<void>;
}

/**
 * Hook to manage music listening reminders
 *
 * @example
 * ```tsx
 * function SettingsScreen() {
 *   const { enabled, loading, toggleReminders } = useMusicReminders();
 *
 *   return (
 *     <View>
 *       <Switch value={enabled} onValueChange={toggleReminders} disabled={loading} />
 *       <Text>Remind me every 4 hours</Text>
 *     </View>
 *   );
 * }
 * ```
 */
export function useMusicReminders(): UseMusicRemindersReturn {
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check initial reminder status
  const refreshStatus = useCallback(async () => {
    try {
      setLoading(true);
      const isEnabled = await NotificationService.isReminderEnabled();
      setEnabled(isEnabled);
    } catch (error) {
      console.error(
        "[useMusicReminders] Failed to check reminder status:",
        error,
      );
      setEnabled(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();
  }, [refreshStatus]);

  // Toggle reminders on/off
  const toggleReminders = useCallback(async () => {
    try {
      setLoading(true);
      const newState = await NotificationService.toggleReminder();
      setEnabled(newState);
    } catch (error) {
      console.error("[useMusicReminders] Error toggling reminders:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    enabled,
    loading,
    toggleReminders,
    refreshStatus,
  };
}
