import React, { useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';
import { Ionicons } from '@expo/vector-icons';
import { ErrorState } from '@/components/ui/ErrorState';
import { useThemePalette } from '@/hooks/useThemePalette';
import { fetchSrsQueue, submitSrsReview } from '@/lib/learningApi';
import { speakMandarin } from '@/lib/speech';
import type { SrsGrade } from '@/types/learning';

const GRADES: Array<{ grade: SrsGrade; label: string; color: string }> = [
  { grade: 'again', label: 'Lupa', color: '#DC2626' },
  { grade: 'hard', label: 'Sulit', color: '#EA580C' },
  { grade: 'good', label: 'Baik', color: '#16A34A' },
  { grade: 'easy', label: 'Mudah', color: '#2563EB' },
];

export default function ReviewScreen() {
  const { colors } = useThemePalette();
  const queryClient = useQueryClient();
  const [revealed, setRevealed] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);

  const q = useQuery({
    queryKey: ['srs-queue'],
    queryFn: () => fetchSrsQueue(20),
  });

  const reviewMut = useMutation({
    mutationFn: ({ wordId, grade }: { wordId: number; grade: SrsGrade }) =>
      submitSrsReview(wordId, grade),
    onSuccess: async () => {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      setRevealed(false);
      setReviewedCount((c) => c + 1);
      queryClient.invalidateQueries({ queryKey: ['srs-queue'] });
      queryClient.invalidateQueries({ queryKey: ['progress-summary'] });
      queryClient.invalidateQueries({ queryKey: ['gamification-me'] });
    },
    onError: () => {
      Alert.alert('Gagal', 'Tidak dapat menyimpan hasil review. Periksa koneksi Anda.');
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

  const cards = q.data || [];
  const current = cards[0];

  if (!current) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg, gap: 8, padding: 24 }]}>
        <Text style={{ fontSize: 44 }}>🎉</Text>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>Review Selesai!</Text>
        <Text style={{ color: colors.textMuted, textAlign: 'center' }}>
          {reviewedCount > 0
            ? `Kamu sudah mereview ${reviewedCount} kartu sesi ini.`
            : 'Belum ada kartu jatuh tempo. Buka pelajaran untuk menambah kosakata.'}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <Text style={{ color: colors.textMuted, fontSize: 13, textAlign: 'center' }}>
        Tersisa {cards.length} kartu • Ketuk kartu untuk melihat arti
      </Text>

      <Pressable
        onPress={() => {
          Haptics.selectionAsync();
          setRevealed((r) => !r);
        }}
        style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
      >
        <Text style={[styles.hanzi, { color: colors.text }]}>{current.word.hanzi}</Text>
        <Pressable
          hitSlop={10}
          onPress={(e) => {
            e.stopPropagation();
            speakMandarin(current.word.hanzi);
          }}
        >
          <Ionicons name="volume-high-outline" size={26} color={colors.primary} />
        </Pressable>
        {revealed ? (
          <View style={styles.answer}>
            <Text style={[styles.pinyin, { color: colors.primary }]}>{current.word.pinyin}</Text>
            <Text style={[styles.meaning, { color: colors.text }]}>{current.word.meaningId}</Text>
            {current.word.meaningEn ? (
              <Text style={{ color: colors.textMuted, fontSize: 14 }}>{current.word.meaningEn}</Text>
            ) : null}
          </View>
        ) : (
          <Text style={{ color: colors.textMuted, fontSize: 15, marginTop: 18 }}>
            Ketuk untuk buka jawaban
          </Text>
        )}
      </Pressable>

      {revealed && (
        <View style={styles.gradeRow}>
          {GRADES.map((g) => (
            <Pressable
              key={g.grade}
              disabled={reviewMut.isPending}
              onPress={() => reviewMut.mutate({ wordId: current.wordId, grade: g.grade })}
              style={[styles.gradeBtn, { backgroundColor: g.color, opacity: reviewMut.isPending ? 0.6 : 1 }]}
            >
              <Text style={styles.gradeLabel}>{g.label}</Text>
            </Pressable>
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 22, fontWeight: '700' },
  container: { flex: 1, padding: 16, justifyContent: 'center', gap: 18 },
  card: {
    minHeight: 300,
    borderRadius: 24,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 24,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  hanzi: { fontSize: 64, fontWeight: '700' },
  answer: { alignItems: 'center', gap: 6, marginTop: 8 },
  pinyin: { fontSize: 22, fontWeight: '600' },
  meaning: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  gradeRow: { flexDirection: 'row', gap: 8 },
  gradeBtn: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gradeLabel: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
});
