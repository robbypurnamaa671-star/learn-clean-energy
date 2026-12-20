import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import {
  DB_NAME,
  DB_VERSION,
  type Bookmark,
  type BookmarkKind,
  type ChallengeProgress,
  type LearningActivity,
  type LearningNote,
  type LessonProgress,
  type QuizAttempt,
  type RecentItem,
  type UserAchievement,
  type UserProfile,
  type ActivityType,
} from './schema';
import { dayKey, uid } from '../lib/util';

interface LceDB extends DBSchema {
  kv: { key: string; value: UserProfile | { id: string; value: unknown } };
  lessonProgress: { key: string; value: LessonProgress };
  quizAttempts: { key: string; value: QuizAttempt; indexes: { byQuiz: string; byCompleted: number } };
  bookmarks: { key: string; value: Bookmark; indexes: { byKind: string } };
  notes: { key: string; value: LearningNote; indexes: { byUpdated: number } };
  achievements: { key: string; value: UserAchievement };
  challengeProgress: { key: string; value: ChallengeProgress };
  activity: { key: string; value: LearningActivity; indexes: { byType: string; byDay: string } };
  recent: { key: string; value: RecentItem; indexes: { byViewed: number } };
}

let dbPromise: Promise<IDBPDatabase<LceDB>> | null = null;

/**
 * Opens the database, running migrations in order. Each `case` handles the upgrade
 * from that version, so existing user data is preserved when the schema evolves.
 * To add a migration: bump DB_VERSION and add `case N:` below (no `break`).
 */
export function getDB(): Promise<IDBPDatabase<LceDB>> {
  if (!dbPromise) {
    dbPromise = openDB<LceDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        switch (oldVersion) {
          case 0: {
            db.createObjectStore('kv', { keyPath: 'id' });
            db.createObjectStore('lessonProgress', { keyPath: 'lessonId' });
            const qa = db.createObjectStore('quizAttempts', { keyPath: 'id' });
            qa.createIndex('byQuiz', 'quizId');
            qa.createIndex('byCompleted', 'completedAt');
            const bm = db.createObjectStore('bookmarks', { keyPath: 'key' });
            bm.createIndex('byKind', 'kind');
            const notes = db.createObjectStore('notes', { keyPath: 'id' });
            notes.createIndex('byUpdated', 'updatedAt');
            db.createObjectStore('achievements', { keyPath: 'id' });
            db.createObjectStore('challengeProgress', { keyPath: 'key' });
            const act = db.createObjectStore('activity', { keyPath: 'id' });
            act.createIndex('byType', 'type');
            act.createIndex('byDay', 'day');
            const rec = db.createObjectStore('recent', { keyPath: 'key' });
            rec.createIndex('byViewed', 'viewedAt');
          }
          // case 1: future migrations go here
        }
      },
      blocked() {
        console.warn('Database upgrade blocked by another open tab.');
      },
      terminated() {
        dbPromise = null;
      },
    });
  }
  return dbPromise;
}

/** For tests: close and forget the connection. */
export async function resetDBConnection() {
  if (dbPromise) (await dbPromise).close();
  dbPromise = null;
}

// ---------------- change notification ----------------
type Listener = () => void;
const listeners = new Set<Listener>();
export function onDataChange(fn: Listener) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
export function emitChange() {
  listeners.forEach((l) => l());
}

// ---------------- profile ----------------
export async function getProfile(): Promise<UserProfile | null> {
  const db = await getDB();
  const p = (await db.get('kv', 'me')) as UserProfile | undefined;
  return p ?? null;
}
export async function saveProfile(displayName: string) {
  const db = await getDB();
  const now = Date.now();
  const existing = await getProfile();
  const name = displayName.trim().slice(0, 40);
  await db.put('kv', { id: 'me', displayName: name, createdAt: existing?.createdAt ?? now, updatedAt: now });
  emitChange();
}

// ---------------- activity & XP ----------------
export async function logActivity(type: ActivityType, refId: string, opts: { xp?: number; dedupeKey?: string; meta?: LearningActivity['meta'] } = {}) {
  const db = await getDB();
  const id = opts.dedupeKey ?? uid();
  if (opts.dedupeKey) {
    const existing = await db.get('activity', id);
    if (existing) return false; // reward already earned: no fake progress
  }
  const now = Date.now();
  await db.put('activity', { id, type, refId, xp: opts.xp ?? 0, at: now, day: dayKey(now), meta: opts.meta });
  return true;
}
export async function getAllActivity() {
  return (await getDB()).getAll('activity');
}

// ---------------- lessons ----------------
export async function getLessonProgress(id: string) {
  return (await getDB()).get('lessonProgress', id);
}
export async function getAllLessonProgress() {
  return (await getDB()).getAll('lessonProgress');
}
export async function updateLessonReading(lessonId: string, progress: number) {
  const db = await getDB();
  const tx = db.transaction('lessonProgress', 'readwrite');
  const cur = await tx.store.get(lessonId);
  const now = Date.now();
  const p = Math.max(0, Math.min(100, Math.round(progress)));
  if (!cur) {
    await tx.store.put({ lessonId, status: 'in-progress', progress: p, startedAt: now, updatedAt: now });
  } else if (p > cur.progress) {
    await tx.store.put({ ...cur, progress: p, updatedAt: now });
  }
  await tx.done;
}
export async function completeLesson(lessonId: string, checkScore: number, checkTotal: number) {
  const db = await getDB();
  const now = Date.now();
  const cur = await db.get('lessonProgress', lessonId);
  const already = cur?.status === 'completed';
  await db.put('lessonProgress', {
    lessonId,
    status: 'completed',
    progress: 100,
    startedAt: cur?.startedAt ?? now,
    updatedAt: now,
    completedAt: cur?.completedAt ?? now,
    checkScore: Math.max(checkScore, cur?.checkScore ?? 0),
    checkTotal,
  });
  return !already;
}

// ---------------- quizzes ----------------
export async function saveQuizAttempt(a: Omit<QuizAttempt, 'id'>) {
  const db = await getDB();
  const rec = { ...a, id: uid() };
  await db.put('quizAttempts', rec);
  return rec;
}
export async function getAllQuizAttempts() {
  return (await getDB()).getAll('quizAttempts');
}

// ---------------- bookmarks ----------------
export async function isBookmarked(kind: BookmarkKind, refId: string) {
  return !!(await (await getDB()).get('bookmarks', `${kind}:${refId}`));
}
export async function toggleBookmark(kind: BookmarkKind, refId: string) {
  const db = await getDB();
  const key = `${kind}:${refId}`;
  const existing = await db.get('bookmarks', key);
  if (existing) await db.delete('bookmarks', key);
  else await db.put('bookmarks', { key, kind, refId, createdAt: Date.now() });
  emitChange();
  return !existing;
}
export async function getBookmarks() {
  const all = await (await getDB()).getAll('bookmarks');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}

// ---------------- recent ----------------
export async function markViewed(kind: BookmarkKind, refId: string) {
  const db = await getDB();
  await db.put('recent', { key: `${kind}:${refId}`, kind, refId, viewedAt: Date.now() });
  // keep the 30 most recent
  const all = await db.getAllFromIndex('recent', 'byViewed');
  if (all.length > 30) {
    const tx = db.transaction('recent', 'readwrite');
    for (const r of all.slice(0, all.length - 30)) await tx.store.delete(r.key);
    await tx.done;
  }
}
export async function getRecent(limit = 8) {
  const all = await (await getDB()).getAllFromIndex('recent', 'byViewed');
  return all.reverse().slice(0, limit);
}

// ---------------- notes ----------------
export async function getNotes() {
  const all = await (await getDB()).getAll('notes');
  return all.sort((a, b) => b.createdAt - a.createdAt);
}
export async function getNote(id: string) {
  return (await getDB()).get('notes', id);
}
export async function saveNote(n: Omit<LearningNote, 'id' | 'createdAt' | 'updatedAt'> & { id?: string }) {
  const db = await getDB();
  const now = Date.now();
  const existing = n.id ? await db.get('notes', n.id) : undefined;
  const rec: LearningNote = {
    id: existing?.id ?? uid(),
    title: n.title.trim().slice(0, 120) || 'Untitled note',
    content: n.content.slice(0, 20000),
    category: n.category,
    topic: n.topic.trim().slice(0, 60),
    tags: Array.from(new Set(n.tags.map((t) => t.trim().toLowerCase()).filter(Boolean))).slice(0, 10),
    favorite: n.favorite,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  };
  await db.put('notes', rec);
  emitChange();
  return { note: rec, created: !existing };
}
export async function deleteNote(id: string) {
  await (await getDB()).delete('notes', id);
  emitChange();
}

// ---------------- achievements / challenges ----------------
export async function getAchievements() {
  return (await getDB()).getAll('achievements');
}
export async function unlockAchievement(id: string) {
  const db = await getDB();
  if (await db.get('achievements', id)) return false;
  await db.put('achievements', { id, unlockedAt: Date.now() });
  return true;
}
export async function getChallengeProgress() {
  return (await getDB()).getAll('challengeProgress');
}
export async function recordChallenge(challengeId: string, periodKey: string, xp: number) {
  const db = await getDB();
  const key = `${challengeId}:${periodKey}`;
  if (await db.get('challengeProgress', key)) return false;
  await db.put('challengeProgress', { key, challengeId, periodKey, completedAt: Date.now(), xp });
  return true;
}

// ---------------- reset ----------------
export async function clearAllUserData() {
  const db = await getDB();
  const names = ['kv', 'lessonProgress', 'quizAttempts', 'bookmarks', 'notes', 'achievements', 'challengeProgress', 'activity', 'recent'] as const;
  const tx = db.transaction(names as unknown as (typeof names)[number][], 'readwrite');
  await Promise.all(names.map((n) => tx.objectStore(n).clear()));
  await tx.done;
  emitChange();
}
