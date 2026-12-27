import React from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useThemePalette } from '@/hooks/useThemePalette';
import { ErrorState } from '@/components/ui/ErrorState';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { fetchGamificationMe, fetchProgressSummary } from '@/lib/learningApi';
import type { RootState } from '@/store';

export default function DashboardScreen() {
  const { colors } = useThemePalette();
  const router = useRouter();
  const user = useSelector((s: RootState) => s.auth.user);

  const summaryQ = useQuery({ queryKey: ['progress-summary'], queryFn: fetchProgressSummary });
  const gamQ = useQuery({ queryKey: ['gamification-me'], queryFn: fetchGamificationMe });

  const refreshing = summaryQ.isRefetching || gamQ.isRefetching;
  const onRefresh = () => {
    summaryQ.refetch();
    gamQ.refetch();
  };

  if (summaryQ.isLoading || gamQ.isLoading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (summaryQ.isError || gamQ.isError) {
    return <ErrorState onRetry={onRefresh} />;
  }

  const gam = gamQ.data;
  const summary = summaryQ.data;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.bg }}
      contentContainerStyle={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
    >
      <View style={styles.greetingWrap}>
        <Text style={[styles.greeting, { color: colors.text }]}>你好, {user?.name || 'Learner'}</Text>
        <Text style={{ color: colors.textMuted, fontSize: 14 }}>
          Level {gam?.xp.level ?? 1} • {gam?.xp.total ?? 0} XP total
        </Text>
      </View>

      {/* XP & Streak Row */}
      <View style={styles.statsRow}>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="flame" size={22} color="#F97316" />
          <Text style={[styles.statValue, { color: colors.text }]}>{gam?.streak.current ?? 0} hari</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Streak</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Ionicons name="layers" size={22} color={colors.primary} />
          <Text style={[styles.statValue, { color: colors.text }]}>{summary?.srs.due ?? 0}</Text>
          <Text style={[styles.statLabel, { color: colors.textMuted }]}>Kartu Jatuh Tempo</Text>
        </View>
      </View>

      {/* XP Progress */}
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.rowBetween}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Progres Level {gam?.xp.level ?? 1}</Text>
          <Text style={{ color: colors.textMuted, fontSize: 13 }}>{gam?.xp.xpToNext ?? 0} XP lagi</Text>
        </View>
        <ProgressBar value={gam?.xp.progress ?? 0} />
      </View>

      {/* Quick Review CTA */}
      <Pressable
        onPress={() => router.push('/(tabs)/review')}
        style={[styles.ctaCard, { backgroundColor: colors.primary }]}
      >
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={styles.ctaTitle}>Mulai Review SRS</Text>
          <Text style={styles.ctaSub}>
            {summary?.srs.due
              ? `${summary.srs.due} kartu siap direview sekarang`
              : 'Semua kartu sudah aman hari ini'}
          </Text>
        </View>
        <Ionicons name="arrow-forward-circle" size={28} color="#FFFFFF" />
      </Pressable>

      {/* Daily Missions */}
      {gam?.missions && gam.missions.length > 0 && (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Misi Harian</Text>
          {gam.missions.map((m) => (
            <View key={m.id} style={styles.missionRow}>
              <Ionicons
                name={m.completed ? 'checkmark-circle' : 'ellipse-outline'}
                size={20}
                color={m.completed ? colors.success : colors.textMuted}
              />
              <View style={{ flex: 1, gap: 4 }}>
                <View style={styles.rowBetween}>
                  <Text style={{ color: colors.text, fontSize: 14, fontWeight: '500' }}>{m.title}</Text>
                  <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                    {Math.min(m.progress, m.target)}/{m.target}
                  </Text>
                </View>
                <ProgressBar value={m.target ? (m.progress / m.target) * 100 : 0} height={6} color={m.completed ? colors.success : colors.primary} />
              </View>
            </View>
          ))}
        </View>
      )}

      {/* HSK Progress */}
      {summary?.perLevel && (
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.cardTitle, { color: colors.text }]}>Progres HSK</Text>
          {summary.perLevel.map((lv) => (
            <Pressable
              key={lv.level}
              onPress={() => router.push(`/level/${lv.level}`)}
              style={styles.levelRow}
            >
              <View style={styles.rowBetween}>
                <Text style={{ color: colors.text, fontSize: 14, fontWeight: '600' }}>
                  HSK {lv.level} — {lv.title}
                </Text>
                <Text style={{ color: colors.textMuted, fontSize: 12 }}>
                  {lv.completedLessons}/{lv.totalLessons}
                </Text>
              </View>
              <ProgressBar value={lv.progress} height={6} color={lv.color || colors.primary} />
            </Pressable>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: { padding: 16, gap: 14, paddingBottom: 28 },
  greetingWrap: { gap: 2 },
  greeting: { fontSize: 24, fontWeight: '700' },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 14,
    gap: 4,
    alignItems: 'flex-start',
  },
  statValue: { fontSize: 20, fontWeight: '700' },
  statLabel: { fontSize: 12 },
  card: {
    borderRadius: 16,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  ctaCard: {
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  ctaTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  ctaSub: { color: 'rgba(255,255,255,0.9)', fontSize: 13 },
  missionRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  levelRow: { gap: 6 },
});
