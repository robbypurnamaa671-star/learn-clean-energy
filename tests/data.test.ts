import { beforeEach, describe, expect, it } from 'vitest';
import * as db from '../src/db/db';
import { evaluate, loadAll, track } from '../src/lib/engine';
import { createBackup, parseBackupText, restoreBackup, validateBackup } from '../src/lib/backup';
import { levelFor, streaks, totalXp, LEVELS, activeChallenges, completedPaths } from '../src/lib/progress';
import { LEARNING_PATHS } from '../src/content/lessons';
import { addDays, dayKey, weekKey } from '../src/lib/util';
import type { LearningActivity } from '../src/db/schema';

beforeEach(async () => {
  await db.clearAllUserData();
});

describe('levels & streaks', () => {
  it('levels', () => {
    expect(levelFor(0).level).toBe(1);
    expect(levelFor(99).level).toBe(1);
    expect(levelFor(100).level).toBe(2);
    expect(levelFor(99999).level).toBe(LEVELS.length);
    expect(levelFor(99999).next).toBeNull();
  });
  it('streaks tolerate today being empty, and compute best', () => {
    const today = dayKey();
    const mk = (d: string): LearningActivity => ({ id: d, type: 'lesson_open', refId: 'x', xp: 0, at: 0, day: d });
    const acts = [addDays(today, -1), addDays(today, -2), addDays(today, -5), addDays(today, -6), addDays(today, -7), addDays(today, -8)].map(mk);
    const s = streaks(acts, today);
    expect(s.current).toBe(2);
    expect(s.best).toBe(4);
    expect(s.activeToday).toBe(false);
  });
  it('week key', () => {
    expect(weekKey(new Date(2026, 11, 19))).toBe('2026-W51');
    expect(weekKey(new Date(2027, 0, 1))).toBe('2026-W53');
  });
  it('active challenges are deterministic and distinct', () => {
    const a = activeChallenges(new Date(2026, 5, 1).getTime());
    const b = activeChallenges(new Date(2026, 5, 1).getTime());
    expect(a.daily.map((c) => c.id)).toEqual(b.daily.map((c) => c.id));
    expect(new Set(a.daily.map((c) => c.id)).size).toBe(a.daily.length);
    expect(a.daily.length).toBeGreaterThanOrEqual(2);
  });
});

describe('database & rewards', () => {
  it('rewards cannot be earned twice', async () => {
    expect(await track('lesson_complete', 'what-is-energy', { xp: 20, dedupeKey: 'lesson:what-is-energy' })).toBe(true);
    expect(await track('lesson_complete', 'what-is-energy', { xp: 20, dedupeKey: 'lesson:what-is-energy' })).toBe(false);
    const all = await loadAll();
    expect(all.activity.filter((a) => a.type === 'lesson_complete').length).toBe(1);
  });
  it('lesson completion is idempotent and unlocks the first badge', async () => {
    expect(await db.completeLesson('what-is-energy', 2, 2)).toBe(true);
    expect(await db.completeLesson('what-is-energy', 1, 2)).toBe(false);
    const p = await db.getLessonProgress('what-is-energy');
    expect(p?.checkScore).toBe(2);
    await evaluate();
    const ach = await db.getAchievements();
    expect(ach.map((a) => a.id)).toContain('energy-beginner');
  });
  it('completing a path awards path XP and the scholar badge once', async () => {
    const path = LEARNING_PATHS[0];
    for (const id of path.lessonIds) await db.completeLesson(id, 2, 2);
    await evaluate();
    await evaluate();
    const all = await loadAll();
    expect(completedPaths(all.lessons)).toContain(path.id);
    expect(all.activity.filter((a) => a.type === 'path_complete').length).toBe(1);
    expect(all.achievements.map((a) => a.id)).toContain('clean-energy-scholar');
    expect(all.challenges.some((c) => c.challengeId === 'm-first-path')).toBe(true);
  });
  it('reading progress only increases', async () => {
    await db.updateLessonReading('how-solar-works', 50);
    await db.updateLessonReading('how-solar-works', 20);
    expect((await db.getLessonProgress('how-solar-works'))?.progress).toBe(50);
  });
  it('bookmarks toggle', async () => {
    expect(await db.toggleBookmark('source', 'solar')).toBe(true);
    expect(await db.isBookmarked('source', 'solar')).toBe(true);
    expect(await db.toggleBookmark('source', 'solar')).toBe(false);
  });
  it('notes are validated and trimmed', async () => {
    const { note } = await db.saveNote({ title: '  ', content: 'x', category: 'note', topic: '', tags: [' A ', 'a', ''], favorite: false });
    expect(note.title).toBe('Untitled note');
    expect(note.tags).toEqual(['a']);
  });
});

describe('backup', () => {
  it('round-trips and merges without duplicating rewards', async () => {
    await db.saveProfile('Sam');
    await db.completeLesson('what-is-energy', 2, 2);
    await track('lesson_complete', 'what-is-energy', { xp: 30, dedupeKey: 'lesson:what-is-energy' });
    await db.saveNote({ title: 'Hello', content: 'World', category: 'concept', topic: 'Energy', tags: ['t'], favorite: true });
    const backup = await createBackup();
    const text = JSON.stringify(backup);
    const xpBefore = totalXp((await loadAll()).activity);

    const parsed = parseBackupText(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    await restoreBackup(parsed.backup, 'merge', false);
    expect(totalXp((await loadAll()).activity)).toBe(xpBefore);

    await db.clearAllUserData();
    expect((await db.getNotes()).length).toBe(0);
    await restoreBackup(parsed.backup, 'replace', false);
    expect((await db.getNotes())[0].title).toBe('Hello');
    expect((await db.getProfile())?.displayName).toBe('Sam');
    expect(totalXp((await loadAll()).activity)).toBe(xpBefore);
  });
  it('rejects invalid files', () => {
    expect(parseBackupText('not json').ok).toBe(false);
    expect(validateBackup({ app: 'other' }).ok).toBe(false);
    expect(validateBackup({ app: 'learn-clean-energy', format: 99, data: {} }).ok).toBe(false);
    const bad = validateBackup({ app: 'learn-clean-energy', format: 1, data: { notes: [{ id: 1 }] } });
    expect(bad.ok).toBe(false);
    const xpHack = validateBackup({ app: 'learn-clean-energy', format: 1, data: { activity: [{ id: 'a', type: 'x', refId: 'y', xp: 1e9, at: 1, day: '2026-01-01' }] } });
    expect(xpHack.ok).toBe(false);
    expect(validateBackup({ app: 'learn-clean-energy', format: 1, data: {} }).ok).toBe(true);
  });
});
