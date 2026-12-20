// Profile, learning progress, collections, challenges, calculator history and prep sessions.
import { CHALLENGE_BY_ID } from '../content/challenges';
import { getIngredient } from '../content/ingredients';
import type { Recipe } from '../content/types';
import { getAll, getDB, getOne, put, remove, uid } from '../db/db';
import type { ArticleProgress, CalcHistory, CalcKind, ChallengeRun, CollectionItemKind, PrepSession, PrepTask, UserCollection, UserProfile } from '../db/schema';
import { addDays, dayKey } from '../lib/dates';
import { recipeFacts } from '../lib/nutrition';
import { getSettings } from '../lib/settings';

// ---------------- profile ----------------
export const EMPTY_PROFILE: Omit<UserProfile, 'createdAt' | 'updatedAt'> = {
  id: 'me',
  displayName: '',
  diets: ['balanced'],
  restrictions: [],
  otherRestrictions: '',
  favoriteIngredients: [],
  avoidIngredients: [],
  cuisines: [],
  mealTypes: [],
  skill: 'beginner',
  lifestyle: [],
};
export async function getProfile(): Promise<UserProfile> {
  const p = await getOne('kv', 'me');
  return p ?? { ...EMPTY_PROFILE, createdAt: 0, updatedAt: 0 };
}
export async function saveProfile(patch: Partial<UserProfile>) {
  const cur = await getProfile();
  return put('kv', { ...cur, ...patch, id: 'me' });
}

// ---------------- articles ----------------
export async function allArticleProgress(): Promise<Record<string, ArticleProgress>> {
  const list = await getAll('articleProgress');
  return Object.fromEntries(list.map((p) => [p.articleId, p]));
}
export async function saveArticleProgress(articleId: string, progress: number, completed?: boolean) {
  const cur = await getOne('articleProgress', articleId);
  const p = Math.max(cur?.progress ?? 0, Math.round(Math.max(0, Math.min(100, progress))));
  const done = completed ?? (cur?.completed || p >= 95);
  if (cur && cur.progress === p && cur.completed === done) return cur;
  return put('articleProgress', { articleId, progress: done ? 100 : p, completed: done, updatedAt: 0 });
}
export async function resetArticleProgress(articleId: string) {
  await remove('articleProgress', articleId);
}

// ---------------- collections ----------------
export async function listCollections(): Promise<UserCollection[]> {
  return (await getAll('collections')).sort((a, b) => a.name.localeCompare(b.name));
}
export async function saveCollection(c: { id?: string; name: string; description: string; items?: UserCollection['items']; createdAt?: number }) {
  const cur = c.id ? await getOne('collections', c.id) : undefined;
  const all = await getAll('collections');
  if (all.some((x) => x.id !== c.id && x.name.trim().toLowerCase() === c.name.trim().toLowerCase())) throw new Error('You already have a collection with that name.');
  return put('collections', { id: c.id ?? uid('col'), name: c.name.trim(), description: c.description.trim(), items: c.items ?? cur?.items ?? [], createdAt: cur?.createdAt ?? 0, updatedAt: 0 });
}
export async function deleteCollection(id: string) {
  await remove('collections', id);
}
export async function toggleInCollection(collectionId: string, kind: CollectionItemKind, refId: string): Promise<boolean> {
  const c = await getOne('collections', collectionId);
  if (!c) throw new Error('Collection not found.');
  const has = c.items.some((i) => i.kind === kind && i.refId === refId);
  const items = has ? c.items.filter((i) => !(i.kind === kind && i.refId === refId)) : [...c.items, { kind, refId }];
  await put('collections', { ...c, items });
  return !has;
}
/** Starter collections offered (not forced) on first visit. */
export const STARTER_COLLECTIONS = [
  { name: 'Quick Breakfasts', description: 'Fast morning favorites.' },
  { name: 'Healthy Lunch Ideas', description: 'Lunches to pack or make at home.' },
  { name: 'Budget Meals', description: 'Low-cost meals that still feel good.' },
  { name: 'Weekend Cooking', description: 'Recipes for when there is more time.' },
  { name: 'Plant-Based Favorites', description: 'Plant-powered dishes I love.' },
];

// ---------------- challenges ----------------
export async function listChallengeRuns(): Promise<ChallengeRun[]> {
  return (await getAll('challengeRuns')).sort((a, b) => b.createdAt - a.createdAt);
}
export async function startChallenge(challengeId: string) {
  const def = CHALLENGE_BY_ID[challengeId];
  if (!def) throw new Error('Unknown challenge.');
  const runs = await listChallengeRuns();
  if (runs.some((r) => r.challengeId === challengeId && r.status === 'active')) throw new Error('This challenge is already running.');
  const start = dayKey();
  return put('challengeRuns', { id: uid('ch'), challengeId, startDate: start, endDate: addDays(start, def.days - 1), status: 'active', checkIns: [], completedAt: null, createdAt: 0, updatedAt: 0 });
}
export async function stopChallenge(id: string) {
  const r = await getOne('challengeRuns', id);
  if (r) await put('challengeRuns', { ...r, status: 'stopped' });
}
export async function deleteChallengeRun(id: string) {
  await remove('challengeRuns', id);
}
export async function toggleCheckIn(id: string, date = dayKey()) {
  const r = await getOne('challengeRuns', id);
  if (!r) return;
  const checkIns = r.checkIns.includes(date) ? r.checkIns.filter((d) => d !== date) : [...r.checkIns, date].sort();
  await put('challengeRuns', { ...r, checkIns });
}

/** Counts progress for a run from the user's own records, then marks it complete if the target is reached. */
export async function challengeProgress(run: ChallengeRun, recipes: Record<string, Recipe>): Promise<number> {
  const def = CHALLENGE_BY_ID[run.challengeId];
  if (!def) return 0;
  const end = run.endDate < dayKey() ? run.endDate : dayKey();
  const range = IDBKeyRange.bound(run.startDate, run.endDate);
  const db = await getDB();
  let count = 0;
  switch (def.metric) {
    case 'plantMealsEaten': {
      const eaten = await db.getAllFromIndex('consumed', 'date', range);
      count = eaten.filter((e) => e.recipeId && recipes[e.recipeId] && recipeFacts(recipes[e.recipeId]).tags.has('plant-forward')).length;
      break;
    }
    case 'homeCooked':
      count = (await db.getAllFromIndex('cooked', 'date', range)).length;
      break;
    case 'budgetMeals':
      count = (await db.getAllFromIndex('cooked', 'date', range)).filter((c) => recipes[c.recipeId]?.collections.includes('budget')).length;
      break;
    case 'newRecipes': {
      const all = await db.getAll('cooked');
      const before = new Set(all.filter((c) => c.date < run.startDate).map((c) => c.recipeId));
      count = new Set(all.filter((c) => c.date >= run.startDate && c.date <= run.endDate && !before.has(c.recipeId)).map((c) => c.recipeId)).size;
      break;
    }
    case 'daysPlanned': {
      const meals = await db.getAllFromIndex('plannedMeals', 'date', range);
      count = new Set(meals.map((m) => m.date)).size;
      break;
    }
    case 'waterDays': {
      const goal = getSettings().waterGoalMl;
      if (!goal) return 0;
      const recs = await db.getAllFromIndex('water', 'date', range);
      const per: Record<string, number> = {};
      recs.forEach((w) => (per[w.date] = (per[w.date] ?? 0) + w.ml));
      count = Object.values(per).filter((v) => v >= goal).length;
      break;
    }
    default:
      count = run.checkIns.filter((d) => d >= run.startDate && d <= end).length;
  }
  if (run.status === 'active' && count >= def.target) {
    await put('challengeRuns', { ...run, status: 'completed', completedAt: Date.now() });
  }
  return count;
}

// ---------------- calculator history ----------------
export async function addCalcHistory(kind: CalcKind, title: string, summary: string) {
  const rec = await put('calcHistory', { id: uid('h'), kind, title, summary, createdAt: Date.now() });
  // keep history small
  const all = (await getAll('calcHistory')).sort((a, b) => b.createdAt - a.createdAt);
  for (const old of all.slice(60)) await remove('calcHistory', old.id);
  return rec;
}
export async function listCalcHistory(kind?: CalcKind): Promise<CalcHistory[]> {
  const all = await getAll('calcHistory');
  return all.filter((h) => !kind || h.kind === kind).sort((a, b) => b.createdAt - a.createdAt);
}
export async function deleteCalcHistory(id: string) {
  await remove('calcHistory', id);
}

// ---------------- prep sessions ----------------
export async function listPrepSessions(): Promise<PrepSession[]> {
  return (await getAll('prepSessions')).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}
export async function savePrepSession(s: Omit<PrepSession, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: number }) {
  return put('prepSessions', { ...s, id: s.id ?? uid('prep'), createdAt: s.createdAt ?? 0, updatedAt: 0 });
}
export async function deletePrepSession(id: string) {
  await remove('prepSessions', id);
}

/** Builds a practical checklist for cooking several recipes in one session. */
export function buildPrepTasks(entries: { recipe: Recipe; servings: number }[]): PrepTask[] {
  const tasks: PrepTask[] = [];
  const add = (group: string, text: string) => tasks.push({ id: uid('t'), group, text, done: false });
  const ings = (pred: (g: string) => boolean) => {
    const names = new Set<string>();
    entries.forEach(({ recipe }) => recipe.ingredients.forEach((l) => {
      const i = getIngredient(l.i);
      if (i && pred(i.group)) names.add(i.name.replace(/\s*\(.*\)$/, '').toLowerCase());
    }));
    return [...names];
  };
  add('Get ready', 'Clear and wipe the counter; wash your hands.');
  add('Get ready', 'Take out containers and labels for every portion.');
  const produce = ings((g) => g === 'vegetables' || g === 'fruits' || g === 'herbs-spices').filter((n) => !['salt', 'black pepper'].includes(n) && !n.startsWith('ground') && !n.startsWith('dried'));
  if (produce.length) add('Wash', `Rinse fresh produce under running water: ${produce.slice(0, 12).join(', ')}.`);
  const chop = ings((g) => g === 'vegetables').filter((n) => !n.includes('frozen') && !n.includes('canned'));
  if (chop.length) add('Cut', `Peel and chop vegetables, keeping them in separate bowls per recipe: ${chop.slice(0, 12).join(', ')}.`);
  const grains = ings((g) => g === 'grains').filter((n) => !/(bread|tortilla|pita|bun)/.test(n));
  if (grains.length) add('Grains', `Start the longest-cooking grains first: ${grains.join(', ')}. Spread cooked grains on a tray to cool quickly.`);
  const legumes = ings((g) => g === 'legumes');
  if (legumes.length) add('Proteins', `Drain and rinse canned legumes, or start cooking dried ones: ${legumes.join(', ')}.`);
  const proteins = ings((g) => g === 'plant-protein' || g === 'animal-protein' || g === 'dairy-eggs').filter((n) => !/(milk|drink|yogurt|cheese|butter|yeast)/.test(n));
  if (proteins.length) add('Proteins', `Prepare and cook proteins: ${proteins.join(', ')}. Keep raw meat and fish separate from ready-to-eat food.`);
  // cook in order of longest total time first
  [...entries]
    .sort((a, b) => b.recipe.cook - a.recipe.cook)
    .forEach(({ recipe, servings }) => add('Cook', `${recipe.name} (${servings} servings, about ${recipe.cook || recipe.prep} min). Follow the recipe steps.`));
  const portions = entries.reduce((s, e) => s + e.servings, 0);
  add('Portion', `Divide into about ${Math.round(portions)} portions in shallow containers so food cools fast.`);
  add('Store', 'Refrigerate within 1–2 hours of cooking. Label each container with the dish and date.');
  add('Store', 'Freeze anything you will not eat within 3–4 days (cooked rice: refrigerate and eat within 1 day, or freeze).');
  add('Finish', 'Wash up, wipe surfaces, and save vegetable scraps for broth or compost.');
  return tasks;
}
