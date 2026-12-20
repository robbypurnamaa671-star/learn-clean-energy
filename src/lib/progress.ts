// Gamification logic: levels, streaks, challenges, achievements.
// Everything is derived from real learning records, so progress cannot be faked by
// repeatedly tapping buttons: rewards use deterministic dedupe keys.

import type { ChallengeProgress, LearningActivity, LessonProgress, QuizAttempt, UserAchievement } from '../db/schema';
import { LEARNING_PATHS, LESSONS } from '../content/lessons';
import { addDays, dayKey, hashString, weekKey } from './util';

// ---------------- XP & levels ----------------
export const XP = {
  lesson: 20,
  checkCorrect: 5,
  quizQuestion: 5,
  daily: 10,
  weekly: 30,
  milestone: 25,
  path: 50,
} as const;

export const LEVELS = [
  { level: 1, name: 'Curious Beginner', xp: 0 },
  { level: 2, name: 'Energy Explorer', xp: 100 },
  { level: 3, name: 'Spark Learner', xp: 250 },
  { level: 4, name: 'Power Apprentice', xp: 450 },
  { level: 5, name: 'Grid Navigator', xp: 700 },
  { level: 6, name: 'Renewable Pro', xp: 1000 },
  { level: 7, name: 'Energy Expert', xp: 1400 },
];
export const MAX_LEVEL = LEVELS[LEVELS.length - 1].level;

export function levelFor(xp: number) {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (xp >= l.xp) cur = l;
  const next = LEVELS.find((l) => l.level === cur.level + 1) ?? null;
  const pct = next ? ((xp - cur.xp) / (next.xp - cur.xp)) * 100 : 100;
  return { ...cur, next, pct: Math.max(0, Math.min(100, pct)), toNext: next ? next.xp - xp : 0 };
}

export function totalXp(activity: LearningActivity[]) {
  return activity.reduce((s, a) => s + (a.xp || 0), 0);
}

// ---------------- streaks ----------------
const LEARNING_TYPES = new Set(['lesson_complete', 'quiz_complete', 'quiz_answer', 'lesson_open', 'tool_use', 'glossary_view', 'source_view', 'tech_view', 'note_create']);

export function streaks(activity: LearningActivity[], today = dayKey()) {
  const days = new Set(activity.filter((a) => LEARNING_TYPES.has(a.type)).map((a) => a.day));
  // Current streak counts today, or continues from yesterday if today has no activity yet.
  let cursor = days.has(today) ? today : addDays(today, -1);
  let current = 0;
  while (days.has(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }
  // Best streak
  const sorted = Array.from(days).sort();
  let best = 0;
  let run = 0;
  let prev: string | null = null;
  for (const d of sorted) {
    run = prev && addDays(prev, 1) === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return { current, best, activeToday: days.has(today), activeDays: days.size };
}

// ---------------- challenges ----------------
export type ChallengeKind = 'daily' | 'weekly' | 'milestone';
export interface ChallengeDef {
  id: string;
  kind: ChallengeKind;
  title: string;
  description: string;
  target: number;
  icon: string;
  /** link to where the user can do it */
  to: string;
  progress: (acts: LearningActivity[], all: AllData) => number;
}

export interface AllData {
  activity: LearningActivity[];
  lessons: LessonProgress[];
  attempts: QuizAttempt[];
  achievements: UserAchievement[];
  challenges: ChallengeProgress[];
  notesCount: number;
}

const count = (acts: LearningActivity[], type: string, pred: (a: LearningActivity) => boolean = () => true) => acts.filter((a) => a.type === type && pred(a)).length;
const distinct = (acts: LearningActivity[], type: string, pred: (a: LearningActivity) => boolean = () => true) => new Set(acts.filter((a) => a.type === type && pred(a)).map((a) => a.refId)).size;
const topicOf = (lessonId: string) => LESSONS.find((l) => l.id === lessonId)?.topic;

export const CHALLENGES: ChallengeDef[] = [
  // daily pool
  { id: 'd-concept', kind: 'daily', title: 'Learn one new energy concept', description: 'Complete a lesson or read 2 glossary terms.', target: 1, icon: 'BookOpen', to: '/learn', progress: (a) => (count(a, 'lesson_complete') >= 1 || distinct(a, 'glossary_view') >= 2 ? 1 : 0) },
  { id: 'd-quiz5', kind: 'daily', title: 'Answer 5 quiz questions', description: 'Any quiz, any difficulty.', target: 5, icon: 'HelpCircle', to: '/learn/quizzes', progress: (a) => count(a, 'quiz_answer') },
  { id: 'd-explore3', kind: 'daily', title: 'Explore 3 energy sources', description: 'Open three different energy source pages.', target: 3, icon: 'Compass', to: '/explore/sources', progress: (a) => distinct(a, 'source_view') },
  { id: 'd-tech2', kind: 'daily', title: 'Discover 2 technologies', description: 'Open two clean technology pages.', target: 2, icon: 'Cpu', to: '/explore/tech', progress: (a) => distinct(a, 'tech_view') },
  { id: 'd-save3', kind: 'daily', title: 'Identify 3 ways to save electricity', description: 'Pick 3 actions in Small Actions, Big Impact.', target: 3, icon: 'Lightbulb', to: '/explore/environment/actions', progress: (a) => distinct(a, 'action_pick') },
  { id: 'd-sim', kind: 'daily', title: 'Run an energy simulation', description: 'Try any simulator in Tools.', target: 1, icon: 'SlidersHorizontal', to: '/tools', progress: (a) => (count(a, 'tool_use', (x) => String(x.refId).startsWith('sim-')) > 0 ? 1 : 0) },
  { id: 'd-note', kind: 'daily', title: 'Write a learning note', description: 'Capture something you learned in your journal.', target: 1, icon: 'NotebookPen', to: '/profile/journal/new', progress: (a) => Math.min(1, count(a, 'note_create')) },
  // weekly pool
  { id: 'w-lessons3', kind: 'weekly', title: 'Complete 3 lessons', description: 'Any learning path counts.', target: 3, icon: 'GraduationCap', to: '/learn', progress: (a) => count(a, 'lesson_complete') },
  { id: 'w-quizzes3', kind: 'weekly', title: 'Finish 3 quizzes', description: 'Complete three full quizzes.', target: 3, icon: 'Trophy', to: '/learn/quizzes', progress: (a) => count(a, 'quiz_complete') },
  { id: 'w-tools3', kind: 'weekly', title: 'Use 3 different tools', description: 'Try three simulators or calculators.', target: 3, icon: 'Calculator', to: '/tools', progress: (a) => distinct(a, 'tool_use') },
  { id: 'w-glossary8', kind: 'weekly', title: 'Learn 8 glossary terms', description: 'Open eight different glossary terms.', target: 8, icon: 'BookA', to: '/learn/glossary', progress: (a) => distinct(a, 'glossary_view') },
  // milestones (one-time)
  { id: 'm-first-solar', kind: 'milestone', title: 'Complete your first solar lesson', description: 'Finish a lesson about solar energy.', target: 1, icon: 'Sun', to: '/learn/lesson/how-solar-works', progress: (_a, all) => (all.lessons.some((l) => l.status === 'completed' && topicOf(l.lessonId) === 'solar') ? 1 : 0) },
  { id: 'm-home-usage', kind: 'milestone', title: 'Calculate your home electricity usage', description: 'Use the Home Energy Simulator or Consumption Calculator.', target: 1, icon: 'Home', to: '/tools/sim/home', progress: (_a, all) => (all.activity.some((x) => x.type === 'tool_use' && (x.refId === 'sim-home' || x.refId === 'calc-consumption')) ? 1 : 0) },
  { id: 'm-battery', kind: 'milestone', title: 'Complete a battery technology lesson', description: 'Learn how batteries store electricity.', target: 1, icon: 'BatteryCharging', to: '/learn/lesson/how-batteries-work', progress: (_a, all) => (all.lessons.some((l) => l.status === 'completed' && topicOf(l.lessonId) === 'batteries') ? 1 : 0) },
  { id: 'm-first-path', kind: 'milestone', title: 'Finish your first learning path', description: 'Complete every lesson in one path.', target: 1, icon: 'Flag', to: '/learn', progress: (_a, all) => (completedPaths(all.lessons).length > 0 ? 1 : 0) },
];

export const challengeById = (id: string) => CHALLENGES.find((c) => c.id === id);

export function periodKeyFor(kind: ChallengeKind, now = Date.now()) {
  if (kind === 'daily') return dayKey(now);
  if (kind === 'weekly') return weekKey(now);
  return 'once';
}

/** Pick today’s 3 daily challenges and this week’s 2 weekly challenges deterministically. */
export function activeChallenges(now = Date.now()) {
  const daily = CHALLENGES.filter((c) => c.kind === 'daily');
  const weekly = CHALLENGES.filter((c) => c.kind === 'weekly');
  const pick = (pool: ChallengeDef[], n: number, seed: string) => {
    const start = hashString(seed) % pool.length;
    return Array.from({ length: n }, (_, i) => pool[(start + i * 2) % pool.length]).filter((c, i, arr) => arr.indexOf(c) === i);
  };
  return {
    daily: pick(daily, 3, 'd' + dayKey(now)),
    weekly: pick(weekly, 2, 'w' + weekKey(now)),
    milestones: CHALLENGES.filter((c) => c.kind === 'milestone'),
  };
}

export function activitiesInPeriod(activity: LearningActivity[], kind: ChallengeKind, now = Date.now()) {
  if (kind === 'milestone') return activity;
  const pk = periodKeyFor(kind, now);
  return activity.filter((a) => (kind === 'daily' ? a.day === pk : weekKey(a.at) === pk));
}

export function challengeStatus(c: ChallengeDef, all: AllData, now = Date.now()) {
  const pk = periodKeyFor(c.kind, now);
  const done = all.challenges.some((p) => p.challengeId === c.id && p.periodKey === pk);
  const value = Math.min(c.target, c.progress(activitiesInPeriod(all.activity, c.kind, now), all));
  return { done, value, ready: !done && value >= c.target, periodKey: pk };
}

export const challengeXp = (kind: ChallengeKind) => (kind === 'daily' ? XP.daily : kind === 'weekly' ? XP.weekly : XP.milestone);

// ---------------- paths ----------------
export function completedLessonIds(lessons: LessonProgress[]) {
  return new Set(lessons.filter((l) => l.status === 'completed').map((l) => l.lessonId));
}
export function completedPaths(lessons: LessonProgress[]) {
  const done = completedLessonIds(lessons);
  return LEARNING_PATHS.filter((p) => p.lessonIds.every((id) => done.has(id))).map((p) => p.id);
}
export function pathProgress(pathId: string, lessons: LessonProgress[]) {
  const p = LEARNING_PATHS.find((x) => x.id === pathId);
  if (!p) return { done: 0, total: 0, pct: 0 };
  const done = completedLessonIds(lessons);
  const n = p.lessonIds.filter((id) => done.has(id)).length;
  return { done: n, total: p.lessonIds.length, pct: (n / p.lessonIds.length) * 100 };
}

// ---------------- achievements ----------------
export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  earned: (all: AllData, xp: number) => boolean;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: 'energy-beginner', name: 'Energy Beginner', description: 'Completed your first lesson.', icon: 'Sprout', earned: (a) => a.lessons.some((l) => l.status === 'completed') },
  { id: 'solar-explorer', name: 'Solar Explorer', description: 'Completed all solar lessons.', icon: 'Sun', earned: (a) => { const done = completedLessonIds(a.lessons); return LESSONS.filter((l) => l.topic === 'solar').every((l) => done.has(l.id)); } },
  { id: 'wind-enthusiast', name: 'Wind Enthusiast', description: 'Completed the wind lesson and explored wind energy.', icon: 'Wind', earned: (a) => completedLessonIds(a.lessons).has('how-wind-works') && a.activity.some((x) => x.type === 'source_view' && x.refId === 'wind') },
  { id: 'quiz-starter', name: 'Quiz Starter', description: 'Completed your first quiz.', icon: 'HelpCircle', earned: (a) => a.attempts.length >= 1 },
  { id: 'perfect-score', name: 'Perfect Score', description: 'Answered every question correctly in a quiz.', icon: 'Star', earned: (a) => a.attempts.some((t) => t.total >= 5 && t.score === t.total) },
  { id: 'energy-analyst', name: 'Energy Analyst', description: 'Completed 10 energy quizzes.', icon: 'BarChart3', earned: (a) => a.attempts.length >= 10 },
  { id: 'tool-tinkerer', name: 'Tool Tinkerer', description: 'Used 5 different simulators or calculators.', icon: 'Wrench', earned: (a) => new Set(a.activity.filter((x) => x.type === 'tool_use').map((x) => x.refId)).size >= 5 },
  { id: 'world-explorer', name: 'Source Explorer', description: 'Explored all 11 energy sources.', icon: 'Globe', earned: (a) => new Set(a.activity.filter((x) => x.type === 'source_view').map((x) => x.refId)).size >= 11 },
  { id: 'reflective-learner', name: 'Reflective Learner', description: 'Wrote 3 journal notes.', icon: 'NotebookPen', earned: (a) => a.notesCount >= 3 },
  { id: 'sustainability-advocate', name: 'Sustainability Advocate', description: 'Completed 10 sustainability challenges.', icon: 'Leaf', earned: (a) => a.challenges.length >= 10 },
  { id: 'clean-energy-scholar', name: 'Clean Energy Scholar', description: 'Completed an entire learning path.', icon: 'GraduationCap', earned: (a) => completedPaths(a.lessons).length >= 1 },
  { id: 'energy-expert', name: 'Energy Expert', description: `Reached the highest learning level.`, icon: 'Crown', earned: (_a, xp) => levelFor(xp).level >= MAX_LEVEL },
];

export const achievementById = (id: string) => ACHIEVEMENTS.find((a) => a.id === id);
