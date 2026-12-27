import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { AppButton } from '@/components/ui/AppButton';
import { ErrorState } from '@/components/ui/ErrorState';
import { useThemePalette } from '@/hooks/useThemePalette';
import { completeLesson, fetchLessonDetail } from '@/lib/learningApi';
import { speakMandarin } from '@/lib/speech';

export default function LessonDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const lessonId = Number(id);
  const { colors } = useThemePalette();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [done, setDone] = useState(false);

  const q = useQuery({
    queryKey: ['lesson', lessonId],
    queryFn: () => fetchLessonDetail(lessonId),
    enabled: Number.isInteger(lessonId),
  });

  const completeMut = useMutation({
    mutationFn: () => completeLesson(lessonId, 100),
    onSuccess: async (res) => {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setDone(true);
      queryClient.invalidateQueries({ queryKey: ['levels'] });
      queryClient.invalidateQueries({ queryKey: ['lessons'] });
      queryClient.invalidateQueries({ queryKey: ['progress-summary'] });
      queryClient.invalidateQueries({ queryKey: ['gamification-me'] });
      queryClient.invalidateQueries({ queryKey: ['srs-queue'] });
      Alert.alert(
        res?.xpGain ? 'Pelajaran Selesai!' : 'Sudah Selesai',
        res?.xpGain
          ? `Bagus! Kamu mendapat +${res.xpGain} XP. Kosakata sudah masuk ke antrian SRS.`
          : 'Pelajaran ini sudah pernah diselesaikan.',
        [{ text: 'Lanjut', onPress: () => router.back() }]
      );
    },
    onError: () => {
      Alert.alert('Gagal', 'Tidak bisa menyimpan progres pelajaran.');
    },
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

  const data = q.data;
  if (!data) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <Text style={{ color: colors.textMuted }}>Pelajaran tidak ditemukan.</Text>
      </View>
    );
  }

  const isCompleted = done || data.status === 'completed';

  return (
    <>
      <Stack.Screen options={{ title: data.lesson.title }} />
      <ScrollView style={{ flex: 1, backgroundColor: colors.bg }} contentContainerStyle={styles.container}>
        <View style={[styles.headerCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {data.lesson.titleZh ? (
            <Text style={[styles.titleZh, { color: colors.primary }]}>{data.lesson.titleZh}</Text>
          ) : null}
          <Text style={[styles.title, { color: colors.text }]}>{data.lesson.title}</Text>
          {data.lesson.description ? (
            <Text style={{ color: colors.textMuted, fontSize: 14 }}>{data.lesson.description}</Text>
          ) : null}
        </View>

        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Kosakata ({data.words.length})
        </Text>

        {data.words.map((w) => (
          <Pressable
            key={w.id}
            onPress={() =>
              router.push({
                pathname: '/word/[id]',
                params: { id: String(w.id), hanzi: w.hanzi, pinyin: w.pinyin, meaningId: w.meaningId },
              })
            }
            style={[styles.wordCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <View style={styles.wordTop}>
              <Text style={[styles.hanzi, { color: colors.text }]}>{w.hanzi}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Text style={[styles.pinyin, { color: colors.primary }]}>{w.pinyin}</Text>
                <Pressable
                  hitSlop={10}
                  onPress={(e) => {
                    e.stopPropagation();
                    speakMandarin(w.hanzi);
                  }}
                >
                  <Ionicons name="volume-high-outline" size={22} color={colors.primary} />
                </Pressable>
              </View>
            </View>
            <Text style={{ color: colors.text, fontSize: 15, fontWeight: '500' }}>{w.meaningId}</Text>
            {w.meaningEn ? <Text style={{ color: colors.textMuted, fontSize: 13 }}>{w.meaningEn}</Text> : null}
            <Text style={{ color: colors.textMuted, fontSize: 12, marginTop: 2 }}>
              Ketuk untuk latihan goresan
            </Text>
          </Pressable>
        ))}

        <AppButton
          label={isCompleted ? 'Selesai — Ulangi Simpan' : 'Tandai Selesai (+XP)'}
          loading={completeMut.isPending}
          onPress={() => completeMut.mutate()}
        />
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 12, paddingBottom: 32 },
  headerCard: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 4 },
  titleZh: { fontSize: 24, fontWeight: '700' },
  title: { fontSize: 20, fontWeight: '700' },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginTop: 4 },
  wordCard: { borderRadius: 14, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 4 },
  wordTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  hanzi: { fontSize: 28, fontWeight: '700' },
  pinyin: { fontSize: 16, fontWeight: '600' },
});
