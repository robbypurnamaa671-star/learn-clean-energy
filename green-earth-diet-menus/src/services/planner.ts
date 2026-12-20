// Meal planning: planned meals, copying days, reusable templates and nutrition overviews.
import type { Recipe } from '../content/types';
import { getAll, getByDateRange, getByIndex, getOne, put, putMany, remove, removeMany, uid } from '../db/db';
import { SLOTS, type MealTemplate, type PlannedMeal, type Slot } from '../db/schema';
import { addDays, diffDays } from '../lib/dates';
import { recipeNutrition, sumMacros, ZERO, type Macros } from '../lib/nutrition';

export async function mealsOn(date: string): Promise<PlannedMeal[]> {
  const list = await getByIndex('plannedMeals', 'date', date);
  return sortMeals(list);
}
export async function mealsBetween(from: string, to: string): Promise<PlannedMeal[]> {
  return sortMeals(await getByDateRange('plannedMeals', from, to));
}
const slotOrder = Object.fromEntries(SLOTS.map((s, i) => [s.id, i]));
export function sortMeals(list: PlannedMeal[]) {
  return [...list].sort((a, b) => a.date.localeCompare(b.date) || slotOrder[a.slot] - slotOrder[b.slot] || a.createdAt - b.createdAt);
}

export async function addPlannedMeal(input: { date: string; slot: Slot; recipeId: string; servings: number; note?: string }) {
  return put('plannedMeals', { id: uid('pm'), note: '', ...input, createdAt: 0, updatedAt: 0 });
}
export async function updatePlannedMeal(id: string, patch: Partial<Pick<PlannedMeal, 'date' | 'slot' | 'recipeId' | 'servings' | 'note'>>) {
  const cur = await getOne('plannedMeals', id);
  if (!cur) throw new Error('This planned meal no longer exists.');
  return put('plannedMeals', { ...cur, ...patch });
}
export async function removePlannedMeal(id: string) {
  await remove('plannedMeals', id);
}
export async function duplicatePlannedMeal(id: string, toDate: string, toSlot?: Slot) {
  const cur = await getOne('plannedMeals', id);
  if (!cur) throw new Error('This planned meal no longer exists.');
  return addPlannedMeal({ date: toDate, slot: toSlot ?? cur.slot, recipeId: cur.recipeId, servings: cur.servings, note: cur.note });
}

/** Copies all meals from one day to another. mode 'add' keeps the target's meals; 'replace' clears them first. */
export async function copyDay(from: string, to: string, mode: 'add' | 'replace' = 'add') {
  const src = await mealsOn(from);
  if (!src.length) return 0;
  if (mode === 'replace') await clearDay(to);
  await putMany(
    'plannedMeals',
    src.map((m) => ({ ...m, id: uid('pm'), date: to, createdAt: 0, updatedAt: 0 })),
  );
  return src.length;
}
export async function clearDay(date: string) {
  const list = await mealsOn(date);
  await removeMany('plannedMeals', list.map((m) => m.id));
  return list.length;
}

// ---------------- templates ----------------
export async function listTemplates(): Promise<MealTemplate[]> {
  return (await getAll('templates')).sort((a, b) => b.updatedAt - a.updatedAt);
}
export async function saveTemplateFromRange(name: string, from: string, days: number) {
  const to = addDays(from, days - 1);
  const meals = await mealsBetween(from, to);
  if (!meals.length) throw new Error('There are no meals planned in that period to save.');
  return put('templates', {
    id: uid('t'),
    name: name.trim(),
    days,
    meals: meals.map((m) => ({ dayOffset: diffDays(from, m.date), slot: m.slot, recipeId: m.recipeId, servings: m.servings })),
    createdAt: 0,
    updatedAt: 0,
  });
}
export async function applyTemplate(templateId: string, startDate: string, mode: 'add' | 'replace' = 'add') {
  const t = await getOne('templates', templateId);
  if (!t) throw new Error('Template not found.');
  if (mode === 'replace') for (let d = 0; d < t.days; d++) await clearDay(addDays(startDate, d));
  await putMany(
    'plannedMeals',
    t.meals.map((m) => ({ id: uid('pm'), date: addDays(startDate, m.dayOffset), slot: m.slot, recipeId: m.recipeId, servings: m.servings, note: '', createdAt: 0, updatedAt: 0 })),
  );
  return t.meals.length;
}
export async function renameTemplate(id: string, name: string) {
  const t = await getOne('templates', id);
  if (!t) return;
  await put('templates', { ...t, name: name.trim() });
}
export async function deleteTemplate(id: string) {
  await remove('templates', id);
  await remove('favorites', `template:${id}`);
}

// ---------------- nutrition from plans ----------------
/**
 * Estimated nutrition for ONE person eating one serving of a planned meal.
 * A planned meal's `servings` is how many portions are prepared (e.g. for a family), which
 * drives grocery quantities, not how much one person eats.
 */
export function plannedMacros(m: Pick<PlannedMeal, 'recipeId'>, recipes: Record<string, Recipe>): Macros {
  const r = recipes[m.recipeId];
  if (!r) return { ...ZERO };
  return recipeNutrition(r).perServing;
}
export function dayTotals(meals: PlannedMeal[], recipes: Record<string, Recipe>): Macros {
  return sumMacros(meals.map((m) => plannedMacros(m, recipes)));
}
