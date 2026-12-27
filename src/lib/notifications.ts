import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { api } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function getExpoPushToken(): Promise<string | null> {
  if (!Device.isDevice) return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'XueMandarin Reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: '#D92D20',
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  let finalStatus = existing.status;
  if (existing.status !== 'granted') {
    const requested = await Notifications.requestPermissionsAsync();
    finalStatus = requested.status;
  }
  if (finalStatus !== 'granted') return null;

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) {
    // Standalone prebuild APK without EAS projectId configured would throw inside getExpoPushTokenAsync.
    return null;
  }
  const tokenRes = await Notifications.getExpoPushTokenAsync({ projectId });
  return tokenRes.data || null;
}

export async function registerPushDevice(): Promise<boolean> {
  const token = await getExpoPushToken();
  if (!token) return false;
  await api.post('/push/device', {
    token,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
  });
  return true;
}

export async function unregisterPushDevice(): Promise<void> {
  const token = await getExpoPushToken().catch(() => null);
  if (token) {
    await api.delete('/push/device', { data: { token } }).catch(() => {});
  }
}

export async function updateReminderPreference(enabled: boolean): Promise<void> {
  await api.patch('/reminders/preferences', { enabled });
}
