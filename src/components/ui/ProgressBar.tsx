import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useThemePalette } from '@/hooks/useThemePalette';

interface ProgressBarProps {
  value: number; // 0..100
  color?: string;
  height?: number;
}

export function ProgressBar({ value, color, height = 8 }: ProgressBarProps) {
  const { colors } = useThemePalette();
  const clamped = Math.max(0, Math.min(100, value));

  return (
    <View style={[styles.track, { backgroundColor: colors.surfaceMuted, height, borderRadius: height / 2 }]}>
      <View
        style={{
          width: `${clamped}%`,
          height,
          borderRadius: height / 2,
          backgroundColor: color || colors.primary,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
});
