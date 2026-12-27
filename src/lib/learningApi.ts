import type { ApiEnvelope } from '@/types/auth';
import type {
  GamificationMe,
  HskLevelItem,
  LessonDetail,
  LessonListItem,
  ProgressSummary,
  SrsCardItem,
  SrsGrade,
  SrsStats,
} from '@/types/learning';
import { api } from './api';

export async function fetchProgressSummary(): Promise<ProgressSummary> {
  const res = await api.get<ApiEnvelope<ProgressSummary>>('/progress/summary');
  return res.data.data;
}

export async function fetchGamificationMe(): Promise<GamificationMe> {
  const res = await api.get<ApiEnvelope<GamificationMe>>('/gamification/me');
  return res.data.data;
}

export async function fetchLevels(): Promise<HskLevelItem[]> {
  const res = await api.get<ApiEnvelope<HskLevelItem[]>>('/levels');
  return res.data.data;
}

export async function fetchLessonsByLevel(level: number): Promise<LessonListItem[]> {
  const res = await api.get<ApiEnvelope<LessonListItem[]>>('/lessons', { params: { level } });
  return res.data.data;
}

export async function fetchLessonDetail(id: number): Promise<LessonDetail> {
  const res = await api.get<ApiEnvelope<LessonDetail>>(`/lessons/${id}`);
  return res.data.data;
}

export async function completeLesson(id: number, score = 100) {
  const res = await api.post<ApiEnvelope<{ xpGain?: number; leveledUp?: boolean }>>(`/lessons/${id}/complete`, { score });
  return res.data.data;
}

export async function fetchSrsQueue(limit = 20): Promise<SrsCardItem[]> {
  const res = await api.get<ApiEnvelope<SrsCardItem[]>>('/srs/queue', { params: { limit } });
  return res.data.data;
}

export async function fetchSrsStats(): Promise<SrsStats> {
  const res = await api.get<ApiEnvelope<SrsStats>>('/srs/stats');
  return res.data.data;
}

export async function submitSrsReview(wordId: number, grade: SrsGrade) {
  const res = await api.post<ApiEnvelope<{ xpGain: number; leveledUp: boolean }>>('/srs/review', {
    wordId,
    grade,
  });
  return res.data.data;
}
