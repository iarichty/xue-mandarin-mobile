import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useThemePalette } from '@/hooks/useThemePalette';
import { AppButton } from './AppButton';

interface ErrorStateProps {
  message?: string;
  onRetry: () => void;
}

export function ErrorState({
  message = 'Gagal memuat data. Periksa koneksi internet Anda.',
  onRetry,
}: ErrorStateProps) {
  const { colors } = useThemePalette();

  return (
    <View style={[styles.center, { backgroundColor: colors.bg }]}>
      <Ionicons name="cloud-offline-outline" size={38} color={colors.textMuted} />
      <Text style={[styles.title, { color: colors.text }]}>Terjadi Kendala</Text>
      <Text style={[styles.msg, { color: colors.textMuted }]}>{message}</Text>
      <AppButton label="Coba Lagi" onPress={onRetry} style={styles.btn} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  title: { fontSize: 18, fontWeight: '700' },
  msg: { fontSize: 14, textAlign: 'center', maxWidth: 300 },
  btn: { marginTop: 6, minWidth: 140 },
});
