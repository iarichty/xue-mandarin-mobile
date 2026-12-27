import React from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Ionicons } from '@expo/vector-icons';
import { useThemePalette } from '@/hooks/useThemePalette';
import { ErrorState } from '@/components/ui/ErrorState';
import { fetchLessonsByLevel } from '@/lib/learningApi';

const TYPE_LABEL: Record<string, string> = {
  vocab: 'Kosakata',
  dialog: 'Dialog',
  grammar: 'Tata Bahasa',
};

export default function LevelLessonsScreen() {
  const { level } = useLocalSearchParams<{ level: string }>();
  const hskLevel = Number(level) || 1;
  const { colors } = useThemePalette();
  const router = useRouter();

  const q = useQuery({
    queryKey: ['lessons', hskLevel],
    queryFn: () => fetchLessonsByLevel(hskLevel),
  });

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
    <>
      <Stack.Screen options={{ title: `HSK ${hskLevel}` }} />
      <FlatList
        style={{ flex: 1, backgroundColor: colors.bg }}
        contentContainerStyle={styles.container}
        data={q.data || []}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <Pressable
            disabled={item.locked}
            onPress={() => router.push(`/lesson/${item.id}`)}
            style={[
              styles.card,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: item.locked ? 0.6 : 1,
              },
            ]}
          >
            <View style={styles.row}>
              <View style={[styles.numBadge, { backgroundColor: colors.surfaceMuted }]}>
                <Text style={{ color: colors.text, fontWeight: '700' }}>{item.order}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[styles.title, { color: colors.text }]}>{item.title}</Text>
                <Text style={{ color: colors.textMuted, fontSize: 13 }}>
                  {item.titleZh ? `${item.titleZh} • ` : ''}
                  {TYPE_LABEL[item.type] || item.type}
                </Text>
              </View>
              {item.locked ? (
                <Ionicons name="lock-closed" size={20} color={colors.textMuted} />
              ) : item.status === 'completed' ? (
                <Ionicons name="checkmark-circle" size={22} color={colors.success} />
              ) : (
                <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />
              )}
            </View>
          </Pressable>
        )}
      />
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 10 },
  card: {
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  numBadge: { width: 34, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 16, fontWeight: '600' },
});
