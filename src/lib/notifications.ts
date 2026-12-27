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

export type PushRegisterResult = 'ok' | 'not_device' | 'permission_denied' | 'no_project_id';

export async function getExpoPushTokenWithReason(): Promise<{ token: string | null; reason: PushRegisterResult }> {
  if (!Device.isDevice) return { token: null, reason: 'not_device' };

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
  if (finalStatus !== 'granted') return { token: null, reason: 'permission_denied' };

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) {
    // Standalone prebuild APK without EAS projectId configured would throw inside getExpoPushTokenAsync.
    return { token: null, reason: 'no_project_id' };
  }
  const tokenRes = await Notifications.getExpoPushTokenAsync({ projectId });
  return { token: tokenRes.data || null, reason: tokenRes.data ? 'ok' : 'no_project_id' };
}

export async function registerPushDevice(): Promise<PushRegisterResult> {
  const { token, reason } = await getExpoPushTokenWithReason();
  if (!token) return reason;
  await api.post('/push/device', {
    token,
    platform: Platform.OS === 'ios' ? 'ios' : 'android',
  });
  return 'ok';
}

export async function unregisterPushDevice(): Promise<void> {
  const { token } = await getExpoPushTokenWithReason().catch(() => ({ token: null }));
  if (token) {
    await api.delete('/push/device', { data: { token } }).catch(() => {});
  }
}

export async function updateReminderPreference(enabled: boolean): Promise<void> {
  await api.patch('/reminders/preferences', { enabled });
}
