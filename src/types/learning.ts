export interface HskLevelItem {
  id: number;
  level: number;
  title: string;
  description: string | null;
  color: string | null;
  totalWords: number;
  totalLessons: number;
  completedLessons: number;
  progress: number;
  locked: boolean;
}

export interface ProgressSummary {
  perLevel: Array<{
    level: number;
    title: string;
    color: string | null;
    totalLessons: number;
    completedLessons: number;
    progress: number;
  }>;
  tests: {
    total: number;
    listening: { count: number; avg: number };
    speaking: { count: number; avg: number };
    writing: { count: number; avg: number };
  };
  srs: { total: number; due: number };
}

export interface DailyMission {
  id: number;
  code: string;
  title: string;
  target: number;
  progress: number;
  completed: boolean;
  xpReward: number;
  date: string;
}

export interface GamificationMe {
  xp: {
    total: number;
    level: number;
    xpInLevel: number;
    xpToNext: number;
    progress: number;
  };
  streak: {
    current: number;
    longest: number;
    lastActiveDate: string | null;
    freezeCount: number;
    maxFreezes: number;
    freezeCostXp: number;
  };
  missions: DailyMission[];
  badges: Array<{ id: number; code: string; name: string; icon: string | null; color: string | null }>;
}

export interface LessonListItem {
  id: number;
  order: number;
  title: string;
  titleZh: string | null;
  type: 'vocab' | 'dialog' | 'grammar';
  description: string | null;
  status: 'not_started' | 'in_progress' | 'completed';
  score: number;
  locked: boolean;
}

export interface WordItem {
  id: number;
  hanzi: string;
  pinyin: string;
  meaningId: string;
  meaningEn: string | null;
  partOfSpeech: string | null;
  exampleSentences?: Array<{ zh?: string; pinyin?: string; id?: string; en?: string }> | null;
  hskLevel?: { level: number } | null;
}

export interface LessonDetail {
  lesson: {
    id: number;
    order: number;
    title: string;
    titleZh: string | null;
    type: 'vocab' | 'dialog' | 'grammar';
    description: string | null;
    content: unknown;
  };
  words: WordItem[];
  status: 'not_started' | 'in_progress' | 'completed';
}

export interface SrsCardItem {
  id: number;
  wordId: number;
  easeFactor: number;
  interval: number;
  repetitions: number;
  lapses: number;
  dueAt: string;
  word: WordItem;
}

export interface SrsStats {
  total: number;
  due: number;
  learned: number;
}

export type SrsGrade = 'again' | 'hard' | 'good' | 'easy';
