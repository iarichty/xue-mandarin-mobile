import React, { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { AppButton } from '@/components/ui/AppButton';
import { useThemePalette } from '@/hooks/useThemePalette';
import { logoutMobile } from '@/lib/authApi';
import {
  registerPushDevice,
  unregisterPushDevice,
  updateReminderPreference,
} from '@/lib/notifications';
import { clearSession, setUser } from '@/store/authSlice';
import type { AppDispatch, RootState } from '@/store';

export default function ProfileScreen() {
  const { colors } = useThemePalette();
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((s: RootState) => s.auth.user);
  const [loading, setLoading] = useState(false);
  const [pushBusy, setPushBusy] = useState(false);

  async function handleToggleReminders(next: boolean) {
    if (!user || pushBusy) return;
    setPushBusy(true);
    try {
      if (next) {
        const result = await registerPushDevice();
        if (result !== 'ok') {
          const msg =
            result === 'not_device'
              ? 'Notifikasi push hanya berjalan di perangkat fisik Android.'
              : result === 'no_project_id'
              ? 'Build APK ini belum memiliki EAS Project ID untuk push notification.'
              : 'Aktifkan izin notifikasi di pengaturan Android untuk menerima pengingat.';
          Alert.alert('Notifikasi Belum Aktif', msg);
          return;
        }
      } else {
        await unregisterPushDevice();
      }
      await updateReminderPreference(next);
      dispatch(setUser({ ...user, remindersEnabled: next }));
    } catch {
      Alert.alert('Gagal', 'Tidak bisa memperbarui preferensi pengingat.');
    } finally {
      setPushBusy(false);
    }
  }

  async function handleLogout() {
    setLoading(true);
    try {
      await unregisterPushDevice().catch(() => {});
      await logoutMobile();
      dispatch(clearSession(null));
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.name, { color: colors.text }]}>{user?.name}</Text>
        <Text style={{ color: colors.textMuted }}>{user?.email}</Text>
        <Text style={[styles.meta, { color: colors.textMuted }]}>
          Provider: {user?.provider} • HSK Pref: {user?.prefLevel ?? 1}
        </Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.settingRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>Pengingat Belajar</Text>
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              Notifikasi harian streak & review SRS
            </Text>
          </View>
          <Switch
            value={Boolean(user?.remindersEnabled)}
            disabled={pushBusy}
            onValueChange={handleToggleReminders}
            trackColor={{ true: colors.primary, false: colors.surfaceMuted }}
          />
        </View>
      </View>

      <Pressable
        onPress={() => router.push('/subscription')}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <View style={styles.settingRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.settingTitle, { color: colors.text }]}>Langganan</Text>
            <Text style={{ color: colors.textMuted, fontSize: 13 }}>
              Kelola paket XueMandarin Plus
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
        </View>
      </Pressable>

      <AppButton label="Keluar" variant="secondary" onPress={handleLogout} loading={loading} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, gap: 16 },
  card: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 18, gap: 4 },
  name: { fontSize: 20, fontWeight: '700' },
  meta: { marginTop: 6, fontSize: 13 },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingTitle: { fontSize: 16, fontWeight: '600' },
});
