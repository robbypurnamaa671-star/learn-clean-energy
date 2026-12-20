// Export / import of all personal learning data as JSON.
import { getDB, emitChange } from '../db/db';
import { DB_VERSION, type Bookmark, type ChallengeProgress, type LearningActivity, type LearningNote, type LessonProgress, type QuizAttempt, type RecentItem, type UserAchievement, type UserProfile } from '../db/schema';
import { getSettings, sanitizeSettings, setSettings, type AppSettings } from './settings';

export const BACKUP_APP_ID = 'learn-clean-energy';
export const BACKUP_FORMAT = 1;

export interface BackupData {
  profile: UserProfile | null;
  lessonProgress: LessonProgress[];
  quizAttempts: QuizAttempt[];
  bookmarks: Bookmark[];
  notes: LearningNote[];
  achievements: UserAchievement[];
  challengeProgress: ChallengeProgress[];
  activity: LearningActivity[];
  recent: RecentItem[];
}
export interface BackupFile {
  app: typeof BACKUP_APP_ID;
  format: number;
  schemaVersion: number;
  exportedAt: string;
  settings: AppSettings;
  /** Saved tool inputs (home appliance list, calculator values, chosen actions) */
  inputs?: Record<string, string>;
  data: BackupData;
}

const INPUT_PREFIX = 'lce.inputs.';
function readInputs(): Record<string, string> {
  const out: Record<string, string> = {};
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(INPUT_PREFIX)) out[k.slice(INPUT_PREFIX.length)] = localStorage.getItem(k) ?? '';
    }
  } catch {
    /* ignore */
  }
  return out;
}
function sanitizeInputs(v: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const [k, val] of Object.entries(v as Record<string, unknown>).slice(0, 100)) {
    if (/^[a-z0-9-]{1,60}$/.test(k) && typeof val === 'string' && val.length < 50000) {
      try {
        JSON.parse(val);
        out[k] = val;
      } catch {
        /* skip invalid */
      }
    }
  }
  return out;
}

export async function createBackup(): Promise<BackupFile> {
  const db = await getDB();
  const [profile, lessonProgress, quizAttempts, bookmarks, notes, achievements, challengeProgress, activity, recent] = await Promise.all([
    db.get('kv', 'me'),
    db.getAll('lessonProgress'),
    db.getAll('quizAttempts'),
    db.getAll('bookmarks'),
    db.getAll('notes'),
    db.getAll('achievements'),
    db.getAll('challengeProgress'),
    db.getAll('activity'),
    db.getAll('recent'),
  ]);
  const { onboarded: _o, ...prefs } = getSettings();
  void _o;
  return {
    app: BACKUP_APP_ID,
    format: BACKUP_FORMAT,
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    settings: { ...prefs, onboarded: true },
    inputs: readInputs(),
    data: { profile: (profile as UserProfile) ?? null, lessonProgress, quizAttempts, bookmarks, notes, achievements, challengeProgress, activity, recent },
  };
}

// ---------------- validation ----------------
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, max = 500): v is string => typeof v === 'string' && v.length <= max;
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const bool = (v: unknown): v is boolean => typeof v === 'boolean';
const arr = <T>(v: unknown, check: (x: unknown) => x is T, max = 100000): T[] | null => {
  if (!Array.isArray(v) || v.length > max) return null;
  return v.every(check) ? (v as T[]) : null;
};

const BOOKMARK_KINDS = ['source', 'tech', 'lesson', 'glossary', 'fact', 'career', 'env'];
const NOTE_CATS = ['note', 'concept', 'observation', 'question', 'fact'];

const checkLesson = (v: unknown): v is LessonProgress => isObj(v) && str(v.lessonId, 100) && (v.status === 'in-progress' || v.status === 'completed') && num(v.progress) && num(v.startedAt) && num(v.updatedAt);
const checkAttempt = (v: unknown): v is QuizAttempt =>
  isObj(v) && str(v.id, 100) && str(v.quizId, 100) && str(v.difficulty, 40) && num(v.score) && num(v.total) && num(v.startedAt) && num(v.completedAt) && Array.isArray(v.answers) && v.answers.every((a) => isObj(a) && str(a.questionId, 100) && bool(a.correct));
const checkBookmark = (v: unknown): v is Bookmark => isObj(v) && str(v.key, 200) && BOOKMARK_KINDS.includes(v.kind as string) && str(v.refId, 100) && num(v.createdAt) && v.key === `${v.kind}:${v.refId}`;
const checkNote = (v: unknown): v is LearningNote =>
  isObj(v) && str(v.id, 100) && str(v.title, 200) && str(v.content, 20000) && NOTE_CATS.includes(v.category as string) && str(v.topic, 100) && Array.isArray(v.tags) && v.tags.every((t) => str(t, 60)) && bool(v.favorite) && num(v.createdAt) && num(v.updatedAt);
const checkAch = (v: unknown): v is UserAchievement => isObj(v) && str(v.id, 100) && num(v.unlockedAt);
const checkChal = (v: unknown): v is ChallengeProgress => isObj(v) && str(v.key, 200) && str(v.challengeId, 100) && str(v.periodKey, 40) && num(v.completedAt) && num(v.xp) && v.xp >= 0 && v.xp <= 100;
const checkAct = (v: unknown): v is LearningActivity => isObj(v) && str(v.id, 200) && str(v.type, 40) && str(v.refId, 100) && num(v.xp) && v.xp >= 0 && v.xp <= 100 && num(v.at) && str(v.day, 10);
const checkRecent = (v: unknown): v is RecentItem => isObj(v) && str(v.key, 200) && BOOKMARK_KINDS.includes(v.kind as string) && str(v.refId, 100) && num(v.viewedAt);

export type ValidationResult = { ok: true; backup: BackupFile; summary: Record<string, number> } | { ok: false; error: string };

export function validateBackup(raw: unknown): ValidationResult {
  if (!isObj(raw)) return { ok: false, error: 'This file is not a valid backup (expected a JSON object).' };
  if (raw.app !== BACKUP_APP_ID) return { ok: false, error: 'This file was not created by Learn Clean Energy.' };
  if (!num(raw.format) || raw.format > BACKUP_FORMAT) return { ok: false, error: 'This backup was made by a newer version of the app. Please update the app first.' };
  if (!isObj(raw.data)) return { ok: false, error: 'The backup has no data section.' };
  const d = raw.data;
  const profileOk = d.profile === null || d.profile === undefined || (isObj(d.profile) && d.profile.id === 'me' && str(d.profile.displayName, 60));
  if (!profileOk) return { ok: false, error: 'The profile in this backup is invalid.' };
  const parts = {
    lessonProgress: arr(d.lessonProgress ?? [], checkLesson),
    quizAttempts: arr(d.quizAttempts ?? [], checkAttempt),
    bookmarks: arr(d.bookmarks ?? [], checkBookmark),
    notes: arr(d.notes ?? [], checkNote, 10000),
    achievements: arr(d.achievements ?? [], checkAch),
    challengeProgress: arr(d.challengeProgress ?? [], checkChal),
    activity: arr(d.activity ?? [], checkAct, 200000),
    recent: arr(d.recent ?? [], checkRecent, 1000),
  };
  for (const [k, v] of Object.entries(parts)) if (v === null) return { ok: false, error: `The “${k}” section of this backup is damaged or invalid.` };
  const backup: BackupFile = {
    app: BACKUP_APP_ID,
    format: raw.format,
    schemaVersion: num(raw.schemaVersion) ? raw.schemaVersion : 1,
    exportedAt: str(raw.exportedAt, 40) ? raw.exportedAt : '',
    settings: sanitizeSettings(raw.settings),
    inputs: sanitizeInputs(raw.inputs),
    data: { profile: (d.profile as UserProfile) ?? null, ...(parts as Omit<BackupData, 'profile'>) },
  };
  return {
    ok: true,
    backup,
    summary: {
      lessons: backup.data.lessonProgress.filter((l) => l.status === 'completed').length,
      quizzes: backup.data.quizAttempts.length,
      notes: backup.data.notes.length,
      bookmarks: backup.data.bookmarks.length,
      badges: backup.data.achievements.length,
    },
  };
}

export function parseBackupText(text: string): ValidationResult {
  if (text.length > 25 * 1024 * 1024) return { ok: false, error: 'This file is too large to be a Learn Clean Energy backup.' };
  try {
    return validateBackup(JSON.parse(text));
  } catch {
    return { ok: false, error: 'This file could not be read. Make sure it is a JSON backup exported from this app.' };
  }
}

/**
 * Restore a validated backup.
 * - merge: keeps existing data; for records with the same id the most recently updated wins.
 * - replace: wipes current data first (the UI asks for explicit confirmation).
 * Runs in a single transaction so a failure leaves the database unchanged.
 */
export async function restoreBackup(b: BackupFile, mode: 'merge' | 'replace', includeSettings = true) {
  const db = await getDB();
  const stores = ['kv', 'lessonProgress', 'quizAttempts', 'bookmarks', 'notes', 'achievements', 'challengeProgress', 'activity', 'recent'] as const;
  const tx = db.transaction(stores as unknown as (typeof stores)[number][], 'readwrite');
  if (mode === 'replace') for (const s of stores) await tx.objectStore(s).clear();

  const d = b.data;
  if (d.profile) {
    const cur = (await tx.objectStore('kv').get('me')) as UserProfile | undefined;
    if (!cur || mode === 'replace' || (d.profile.updatedAt ?? 0) > (cur.updatedAt ?? 0)) await tx.objectStore('kv').put({ ...d.profile, id: 'me', displayName: String(d.profile.displayName).slice(0, 40) });
  }
  const putNewer = async <T>(store: (typeof stores)[number], items: T[], key: (x: T) => string, ts: (x: T) => number) => {
    const os = tx.objectStore(store);
    for (const it of items) {
      const cur = (await os.get(key(it))) as T | undefined;
      if (!cur || ts(it) >= ts(cur)) await os.put(it as never);
    }
  };
  await putNewer('lessonProgress', d.lessonProgress, (x) => x.lessonId, (x) => (x.status === 'completed' ? 1e15 : 0) + x.updatedAt);
  await putNewer('quizAttempts', d.quizAttempts, (x) => x.id, (x) => x.completedAt);
  await putNewer('bookmarks', d.bookmarks, (x) => x.key, (x) => x.createdAt);
  await putNewer('notes', d.notes, (x) => x.id, (x) => x.updatedAt);
  await putNewer('achievements', d.achievements, (x) => x.id, (x) => -x.unlockedAt);
  await putNewer('challengeProgress', d.challengeProgress, (x) => x.key, (x) => -x.completedAt);
  // Activity ids are dedupe keys: never insert a second copy of an existing reward.
  const act = tx.objectStore('activity');
  for (const a of d.activity) if (!(await act.get(a.id))) await act.put(a);
  await putNewer('recent', d.recent, (x) => x.key, (x) => x.viewedAt);
  await tx.done;

  if (includeSettings) {
    setSettings({ ...b.settings, onboarded: true });
    for (const [k, v] of Object.entries(b.inputs ?? {})) {
      try {
        if (mode === 'replace' || localStorage.getItem(INPUT_PREFIX + k) === null) localStorage.setItem(INPUT_PREFIX + k, v);
      } catch {
        /* ignore */
      }
    }
  }
  emitChange();
}

export function notesToMarkdown(notes: LearningNote[]) {
  const lines = ['# My Learn Clean Energy Journal', '', `Exported ${new Date().toLocaleString()}`, ''];
  for (const n of notes) {
    lines.push(`## ${n.favorite ? '★ ' : ''}${n.title}`, '');
    const meta = [`Category: ${n.category}`, n.topic && `Topic: ${n.topic}`, n.tags.length ? `Tags: ${n.tags.map((t) => '#' + t).join(' ')}` : '', `Created: ${new Date(n.createdAt).toLocaleString()}`].filter(Boolean);
    lines.push(`_${meta.join(' · ')}_`, '', n.content, '', '---', '');
  }
  return lines.join('\n');
}
