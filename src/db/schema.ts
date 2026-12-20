// User-generated data model, stored in IndexedDB.
// Bundled educational content is never written to the database: records only
// reference content by its stable string id, so content updates never touch user data.

export type BookmarkKind = 'source' | 'tech' | 'lesson' | 'glossary' | 'fact' | 'career' | 'env';

export interface UserProfile {
  id: 'me';
  displayName: string;
  createdAt: number;
  updatedAt: number;
}

export interface LessonProgress {
  lessonId: string;
  status: 'in-progress' | 'completed';
  /** Furthest scroll position reached, 0–100 */
  progress: number;
  startedAt: number;
  updatedAt: number;
  completedAt?: number;
  checkScore?: number;
  checkTotal?: number;
}

export interface QuizAttempt {
  id: string;
  quizId: string; // category id
  difficulty: string; // beginner | intermediate | advanced | mixed
  score: number;
  total: number;
  answers: { questionId: string; correct: boolean }[];
  startedAt: number;
  completedAt: number;
}

export interface Bookmark {
  key: string; // `${kind}:${refId}`
  kind: BookmarkKind;
  refId: string;
  createdAt: number;
}

export interface LearningNote {
  id: string;
  title: string;
  content: string;
  category: 'note' | 'concept' | 'observation' | 'question' | 'fact';
  topic: string;
  tags: string[];
  favorite: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface UserAchievement {
  id: string;
  unlockedAt: number;
}

export interface ChallengeProgress {
  key: string; // `${challengeId}:${periodKey}`
  challengeId: string;
  periodKey: string;
  completedAt: number;
  xp: number;
}

export type ActivityType =
  | 'lesson_open'
  | 'lesson_complete'
  | 'quiz_answer'
  | 'quiz_complete'
  | 'source_view'
  | 'tech_view'
  | 'glossary_view'
  | 'tool_use'
  | 'note_create'
  | 'action_pick'
  | 'challenge_complete'
  | 'path_complete'
  | 'question_xp';

export interface LearningActivity {
  /** For reward events the id is a deterministic dedupe key, so XP can only be earned once. */
  id: string;
  type: ActivityType;
  refId: string;
  xp: number;
  at: number;
  day: string; // local YYYY-MM-DD
  meta?: Record<string, string | number | boolean>;
}

export interface RecentItem {
  key: string; // `${kind}:${refId}`
  kind: BookmarkKind;
  refId: string;
  viewedAt: number;
}

export const STORE_NAMES = ['kv', 'lessonProgress', 'quizAttempts', 'bookmarks', 'notes', 'achievements', 'challengeProgress', 'activity', 'recent'] as const;
export type StoreName = (typeof STORE_NAMES)[number];

export const DB_NAME = 'learn-clean-energy';
export const DB_VERSION = 1;
