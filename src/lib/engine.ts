// Central place where learning events are recorded and rewards evaluated.
import * as db from '../db/db';
import type { ActivityType } from '../db/schema';
import { ACHIEVEMENTS, XP, activeChallenges, challengeStatus, challengeXp, completedPaths, levelFor, totalXp, type AllData } from './progress';
import { pathById } from '../content/lessons';

export interface RewardEvent {
  kind: 'challenge' | 'achievement' | 'level' | 'path' | 'xp';
  title: string;
  xp?: number;
}

type RewardListener = (e: RewardEvent[]) => void;
const rewardListeners = new Set<RewardListener>();
export function onReward(fn: RewardListener) {
  rewardListeners.add(fn);
  return () => rewardListeners.delete(fn);
}

export async function loadAll(): Promise<AllData> {
  const [activity, lessons, attempts, achievements, challenges, notes] = await Promise.all([
    db.getAllActivity(),
    db.getAllLessonProgress(),
    db.getAllQuizAttempts(),
    db.getAchievements(),
    db.getChallengeProgress(),
    db.getNotes(),
  ]);
  return { activity, lessons, attempts, achievements, challenges, notesCount: notes.length };
}

let evaluating: Promise<RewardEvent[]> | null = null;

/** Check challenges, paths, achievements and level-ups. Safe to call often. */
export function evaluate(): Promise<RewardEvent[]> {
  // serialise evaluations so that concurrent calls can't double-award
  const run = async () => {
    const events: RewardEvent[] = [];
    let all = await loadAll();
    const xpBefore = totalXp(all.activity);

    for (const pid of completedPaths(all.lessons)) {
      const added = await db.logActivity('path_complete', pid, { xp: XP.path, dedupeKey: `path:${pid}` });
      if (added) events.push({ kind: 'path', title: `Path complete: ${pathById(pid)?.name ?? pid}`, xp: XP.path });
    }

    all = await loadAll();
    const act = activeChallenges();
    for (const c of [...act.daily, ...act.weekly, ...act.milestones]) {
      const st = challengeStatus(c, all);
      if (st.ready) {
        const xp = challengeXp(c.kind);
        const recorded = await db.recordChallenge(c.id, st.periodKey, xp);
        if (recorded) {
          await db.logActivity('challenge_complete', c.id, { xp, dedupeKey: `challenge:${c.id}:${st.periodKey}` });
          events.push({ kind: 'challenge', title: `Challenge complete: ${c.title}`, xp });
        }
      }
    }

    all = await loadAll();
    const xpAfter = totalXp(all.activity);
    const owned = new Set(all.achievements.map((a) => a.id));
    for (const a of ACHIEVEMENTS) {
      if (!owned.has(a.id) && a.earned(all, xpAfter)) {
        if (await db.unlockAchievement(a.id)) events.push({ kind: 'achievement', title: `Badge unlocked: ${a.name}` });
      }
    }
    const lb = levelFor(xpBefore);
    const la = levelFor(xpAfter);
    if (la.level > lb.level) events.push({ kind: 'level', title: `Level ${la.level}: ${la.name}` });
    return events;
  };
  const p = (evaluating ?? Promise.resolve([] as RewardEvent[])).then(run, run);
  evaluating = p;
  p.then((events) => {
    db.emitChange();
    if (events.length) rewardListeners.forEach((l) => l(events));
  }).catch((e) => console.error(e));
  return p;
}

/** Record a learning activity, then evaluate rewards. */
export async function track(type: ActivityType, refId: string, opts: { xp?: number; dedupeKey?: string; meta?: Record<string, string | number | boolean> } = {}) {
  try {
    const added = await db.logActivity(type, refId, opts);
    if (added && opts.xp) rewardListeners.forEach((l) => l([{ kind: 'xp', title: `+${opts.xp} XP`, xp: opts.xp }]));
    await evaluate();
    return added;
  } catch (e) {
    console.error('track failed', e);
    return false;
  }
}

/** Track a tool use at most once per tool per day (keeps the activity log small). */
export function trackToolUse(toolId: string) {
  const day = new Date();
  const key = `tool:${toolId}:${day.getFullYear()}-${day.getMonth()}-${day.getDate()}`;
  return track('tool_use', toolId, { dedupeKey: key });
}

/** Track a page view at most once per item per day. */
export function trackView(type: 'source_view' | 'tech_view' | 'glossary_view' | 'lesson_open', refId: string) {
  const day = new Date();
  return track(type, refId, { dedupeKey: `${type}:${refId}:${day.getFullYear()}-${day.getMonth()}-${day.getDate()}` });
}
