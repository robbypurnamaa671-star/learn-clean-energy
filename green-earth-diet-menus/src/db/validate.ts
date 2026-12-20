// Record validators. Used before every write and when restoring a backup, so bad data never reaches the database.
import { GROCERY_CATEGORIES, type Recipe } from '../content/types';
import { isDayKey } from '../lib/dates';
import { isUnit } from '../lib/units';
import { SLOTS, type StoreName } from './schema';

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const str = (v: unknown, max = 500) => typeof v === 'string' && v.length <= max;
const nonEmpty = (v: unknown, max = 200) => typeof v === 'string' && v.trim().length > 0 && v.length <= max;
const num = (v: unknown, min = -Infinity, max = Infinity) => typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max;
const numOrNull = (v: unknown, min = 0, max = 1e9) => v === null || num(v, min, max);
const bool = (v: unknown) => typeof v === 'boolean';
const ts = (v: unknown) => num(v, 0, 8.64e15);
const strArr = (v: unknown, maxItems = 200, maxLen = 200) => Array.isArray(v) && v.length <= maxItems && v.every((x) => str(x, maxLen));
const oneOf = (v: unknown, list: readonly string[]) => typeof v === 'string' && list.includes(v);
const optStr = (v: unknown, max = 200) => v === undefined || str(v, max);

const SLOT_IDS = SLOTS.map((s) => s.id);
const GROCERY_IDS = GROCERY_CATEGORIES.map((c) => c.id);
const macros = (v: unknown) => isObj(v) && ['kcal', 'protein', 'carbs', 'fat', 'fiber'].every((k) => num(v[k], 0, 100000));
const stamps = (v: Record<string, unknown>) => ts(v.createdAt) && ts(v.updatedAt);

function validRecipe(v: Record<string, unknown>): boolean {
  const r = v as unknown as Recipe;
  return (
    nonEmpty(r.id, 100) && nonEmpty(r.name, 120) && str(r.description, 2000) && oneOf(r.category, ['breakfast', 'lunch', 'dinner', 'snack']) &&
    Array.isArray(r.collections) && str(r.cuisine, 60) && num(r.prep, 0, 1440) && num(r.cook, 0, 1440) && oneOf(r.difficulty, ['easy', 'medium', 'involved']) &&
    num(r.servings, 1, 100) && Array.isArray(r.ingredients) && r.ingredients.length <= 60 &&
    r.ingredients.every((l) => isObj(l) && str(l.i, 100) && num(l.qty, 0, 100000) && isUnit(l.unit) && num(l.g, 0, 100000)) &&
    strArr(r.steps, 60, 2000) && str(r.storage, 2000) && strArr(r.substitutions, 30, 1000) && str(r.sustainability, 2000) && str(r.art, 20)
  );
}

export const VALIDATORS: Record<StoreName, (v: unknown) => boolean> = {
  kv: (v) =>
    isObj(v) && v.id === 'me' && str(v.displayName, 60) && strArr(v.diets, 20, 40) && strArr(v.restrictions, 20, 40) && str(v.otherRestrictions, 500) &&
    strArr(v.favoriteIngredients, 100, 100) && strArr(v.avoidIngredients, 100, 100) && strArr(v.cuisines, 40, 60) && strArr(v.mealTypes, 10, 20) &&
    oneOf(v.skill, ['beginner', 'intermediate', 'confident']) && strArr(v.lifestyle, 10, 40) && stamps(v),
  customRecipes: (v) => isObj(v) && v.custom === true && validRecipe(v) && stamps(v),
  favorites: (v) => isObj(v) && oneOf(v.kind, ['recipe', 'ingredient', 'article', 'template', 'grocery-list']) && nonEmpty(v.refId, 100) && v.key === `${v.kind}:${v.refId}` && ts(v.createdAt),
  cooked: (v) => isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.recipeId, 100) && isDayKey(v.date) && num(v.servings, 0.25, 100) && ts(v.createdAt),
  plannedMeals: (v) => isObj(v) && nonEmpty(v.id, 100) && isDayKey(v.date) && oneOf(v.slot, SLOT_IDS) && nonEmpty(v.recipeId, 100) && num(v.servings, 0.25, 50) && str(v.note, 500) && stamps(v),
  templates: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.name, 80) && num(v.days, 1, 31) && Array.isArray(v.meals) && v.meals.length <= 400 &&
    v.meals.every((m) => isObj(m) && num(m.dayOffset, 0, 30) && oneOf(m.slot, SLOT_IDS) && nonEmpty(m.recipeId, 100) && num(m.servings, 0.25, 50)) && stamps(v),
  consumed: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && isDayKey(v.date) && oneOf(v.slot, SLOT_IDS) && nonEmpty(v.name, 120) && optStr(v.recipeId, 100) && optStr(v.plannedMealId, 100) &&
    optStr(v.customFoodId, 100) && num(v.servings, 0.01, 100) && str(v.servingLabel, 80) && macros(v.macros) && str(v.notes, 1000) && stamps(v),
  customFoods: (v) => isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.name, 120) && str(v.servingLabel, 80) && macros(v.macros) && stamps(v),
  groceryLists: (v) => isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.name, 80) && stamps(v),
  groceryItems: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.listId, 100) && nonEmpty(v.name, 120) && optStr(v.ingredientId, 100) && numOrNull(v.qty, 0, 1e6) && isUnit(v.unit) &&
    oneOf(v.category, GROCERY_IDS) && numOrNull(v.price) && bool(v.purchased) && str(v.notes, 500) && (v.sources === undefined || strArr(v.sources, 50, 120)) && stamps(v),
  staples: (v) => isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.name, 120) && optStr(v.ingredientId, 100) && numOrNull(v.qty, 0, 1e6) && isUnit(v.unit) && oneOf(v.category, GROCERY_IDS) && num(v.uses, 0, 1e7) && stamps(v),
  inventory: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.name, 120) && optStr(v.ingredientId, 100) && num(v.qty, 0, 1e6) && isUnit(v.unit) &&
    (v.purchaseDate === null || isDayKey(v.purchaseDate)) && (v.expiryDate === null || isDayKey(v.expiryDate)) && oneOf(v.location, ['fridge', 'freezer', 'pantry', 'other']) && str(v.notes, 500) && stamps(v),
  waste: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.item, 120) && optStr(v.ingredientId, 100) && numOrNull(v.qty, 0, 1e6) && isUnit(v.unit) && isDayKey(v.date) &&
    oneOf(v.reason, ['expired', 'spoiled', 'overcooked', 'too-much', 'forgotten', 'other']) && numOrNull(v.cost) && str(v.notes, 500) && stamps(v),
  water: (v) => isObj(v) && nonEmpty(v.id, 100) && isDayKey(v.date) && num(v.ml, 1, 5000) && ts(v.at),
  expenses: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && isDayKey(v.date) && str(v.store, 120) && str(v.items, 2000) && num(v.amount, 0, 1e9) &&
    oneOf(v.category, ['groceries', 'produce', 'bulk', 'market', 'eating-out', 'other']) && str(v.notes, 500) && stamps(v),
  articleProgress: (v) => isObj(v) && nonEmpty(v.articleId, 100) && num(v.progress, 0, 100) && bool(v.completed) && ts(v.updatedAt),
  collections: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.name, 80) && str(v.description, 500) && Array.isArray(v.items) && v.items.length <= 1000 &&
    v.items.every((i) => isObj(i) && oneOf(i.kind, ['recipe', 'article', 'ingredient']) && nonEmpty(i.refId, 100)) && stamps(v),
  challengeRuns: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.challengeId, 100) && isDayKey(v.startDate) && isDayKey(v.endDate) && oneOf(v.status, ['active', 'completed', 'stopped']) &&
    Array.isArray(v.checkIns) && v.checkIns.length <= 400 && v.checkIns.every(isDayKey) && (v.completedAt === null || ts(v.completedAt)) && stamps(v),
  calcHistory: (v) => isObj(v) && nonEmpty(v.id, 100) && oneOf(v.kind, ['energy', 'recipe-nutrition', 'portion', 'grocery-budget', 'meal-cost', 'water']) && str(v.title, 200) && str(v.summary, 2000) && ts(v.createdAt),
  prepSessions: (v) =>
    isObj(v) && nonEmpty(v.id, 100) && nonEmpty(v.name, 80) && isDayKey(v.date) && Array.isArray(v.recipes) && v.recipes.length <= 30 &&
    v.recipes.every((r) => isObj(r) && nonEmpty(r.recipeId, 100) && num(r.servings, 0.25, 100)) && Array.isArray(v.tasks) && v.tasks.length <= 500 &&
    v.tasks.every((t) => isObj(t) && nonEmpty(t.id, 100) && str(t.group, 60) && str(t.text, 500) && bool(t.done)) && str(v.notes, 2000) && stamps(v),
};

export class ValidationError extends Error {
  constructor(store: string) {
    super(`Invalid ${store} record`);
    this.name = 'ValidationError';
  }
}
