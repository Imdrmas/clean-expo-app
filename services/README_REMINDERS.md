# Music Reminder System

The notification service now includes a music reminder feature that prompts users to listen to music at regular intervals.

## Features

- 🔔 Schedule recurring reminders every X hours
- 🎵 Random motivational messages
- 🔕 Easy enable/disable toggle
- 📱 Opens the player when tapped
- ⏰ Automatically schedules for the next 7 days

## Usage

### Initialize the Service

Call this once when your app starts (e.g., in App.tsx or AudioContext):

```typescript
import { notificationService } from "./services/notificationService";

// Initialize notifications
await notificationService.initialize();
```

### Enable Music Reminders

```typescript
// Schedule reminders every 3 hours (default)
await notificationService.scheduleMusicReminders(3);

// Or schedule every 2 hours
await notificationService.scheduleMusicReminders(2);

// Or schedule every 4 hours
await notificationService.scheduleMusicReminders(4);
```

### Disable Music Reminders

```typescript
await notificationService.cancelMusicReminders();
```

### Toggle Reminders

```typescript
// Turn on reminders (every 3 hours)
await notificationService.toggleMusicReminders(true, 3);

// Turn off reminders
await notificationService.toggleMusicReminders(false);
```

### Check if Reminders are Enabled

```typescript
const enabled = await notificationService.areRemindersEnabled();
```

## Integration Example

### Add to Settings Screen

```typescript
import React, { useState, useEffect } from 'react';
import { View, Text, Switch } from 'react-native';
import { notificationService } from '../services/notificationService';

export function SettingsScreen() {
  const [remindersEnabled, setRemindersEnabled] = useState(false);
  const [reminderInterval, setReminderInterval] = useState(3); // 3 hours

  useEffect(() => {
    // Check initial state
    notificationService.areRemindersEnabled().then(setRemindersEnabled);
  }, []);

  const handleToggle = async (enabled: boolean) => {
    const success = await notificationService.toggleMusicReminders(
      enabled,
      reminderInterval
    );

    if (success) {
      setRemindersEnabled(enabled);
    }
  };

  return (
    <View>
      <Text>Music Reminders</Text>
      <Switch
        value={remindersEnabled}
        onValueChange={handleToggle}
      />
      <Text>Remind me every {reminderInterval} hours</Text>
    </View>
  );
}
```

### Add to AudioContext Initialization

```typescript
// In AudioContext.tsx, during initialization:

useEffect(() => {
  const initializeApp = async () => {
    // Initialize notifications
    await notificationService.initialize();

    // Check if user has reminders enabled and schedule them
    const remindersEnabled = await notificationService.areRemindersEnabled();
    if (remindersEnabled) {
      await notificationService.scheduleMusicReminders(3);
    }
  };

  initializeApp();
}, []);
```

## Reminder Messages

The service randomly selects from these messages:

- "Time to enjoy some music! 🎵"
- "Take a break and listen to your favorite tunes! 🎧"
- "Your playlist is waiting for you! 🎶"
- "How about some music right now? 🎼"
- "Let's make your day better with music! ✨"
- "Time for a musical moment! 🎸"
- "Your ears deserve a treat! 🎺"
- "Music time! Hit play and relax 🎵"

## Technical Details

- **Storage**: Uses AsyncStorage to store notification IDs
- **Scheduling**: Schedules notifications for the next 7 days
- **Platform**: Works on both iOS and Android
- **Channel**: Android uses a dedicated "Music Reminders" notification channel
- **Deep Linking**: Tapping a reminder opens the player via `elhoot://player`

## Permissions

The service automatically requests notification permissions when initialized. If permissions are denied:

- Reminders won't be shown
- The `initialize()` method returns `false`
- You should inform users and provide a way to enable permissions in settings

## Best Practices

1. **Ask users first**: Add a setting/preference before enabling reminders
2. **Configurable intervals**: Let users choose their preferred reminder frequency
3. **Respect quiet hours**: Consider adding logic to skip notifications during night hours
4. **Re-schedule periodically**: Call `scheduleMusicReminders()` weekly to maintain continuity
5. **Clear on logout**: Cancel reminders when users log out or delete the app
