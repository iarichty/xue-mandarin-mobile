import React from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useThemePalette } from '@/hooks/useThemePalette';
import { ErrorState } from '@/components/ui/ErrorState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { fetchLevels } from '@/lib/learningApi';

export default function LearnScreen() {
  const { colors } = useThemePalette();
  const router = useRouter();
  const q = useQuery({ queryKey: ['levels'], queryFn: fetchLevels });

  if (q.isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (q.isError) {
    return <ErrorState onRetry={() => { q.refetch(); }} />;
  }

  return (
    <FlatList
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
      data={q.data || []}
      keyExtractor={(item) => String(item.id)}
      refreshControl={<RefreshControl refreshing={q.isRefetching} onRefresh={() => { q.refetch(); }} tintColor={colors.primary} />}
      renderItem={({ item }) => (
        <Pressable
          onPress={() => router.push(`/level/${item.level}`)}
          style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
        >
          <View style={styles.headerRow}>
            <View style={[styles.badge, { backgroundColor: item.color || colors.primary }]}>
              <Text style={styles.badgeText}>HSK {item.level}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
              <Text style={{ color: colors.textMuted, fontSize: 13 }}>
                {item.totalWords} kata • {item.completedLessons}/{item.totalLessons} pelajaran
              </Text>
            </View>
            <Ionicons
              name={item.locked ? 'lock-closed' : 'chevron-forward'}
              size={20}
              color={colors.textMuted}
            />
          </View>
          {item.description ? (
            <Text style={{ color: colors.textMuted, fontSize: 13 }} numberOfLines={2}>
              {item.description}
            </Text>
          ) : null}
          <ProgressBar value={item.progress} color={item.color || colors.primary} height={6} />
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 12 },
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 10,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  badgeText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
  title: { fontSize: 17, fontWeight: '700' },
});
