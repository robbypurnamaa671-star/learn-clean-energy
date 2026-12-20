// Recipes: bundled + user-created, favorites, cooked log and local popularity.
import { BUILTIN_RECIPES, BUILTIN_RECIPE_BY_ID } from '../content/recipes';
import type { Recipe } from '../content/types';
import { emitChange, onDataChange, getAll, getByIndex, getDB, getOne, put, remove, uid } from '../db/db';
import type { CookedLog, CustomRecipe, Favorite, FavoriteKind } from '../db/schema';
import { dayKey } from '../lib/dates';

let customCache: CustomRecipe[] | null = null;
onDataChange((stores) => {
  if (stores.includes('customRecipes')) customCache = null;
});

export async function loadCustomRecipes(): Promise<CustomRecipe[]> {
  if (!customCache) customCache = await getAll('customRecipes');
  return customCache;
}
export function invalidateRecipeCache() {
  customCache = null;
}

export async function getAllRecipes(): Promise<Recipe[]> {
  const custom = await loadCustomRecipes();
  return [...BUILTIN_RECIPES, ...custom];
}

export async function getRecipeMap(): Promise<Record<string, Recipe>> {
  const custom = await loadCustomRecipes();
  const map: Record<string, Recipe> = { ...BUILTIN_RECIPE_BY_ID };
  custom.forEach((r) => (map[r.id] = r));
  return map;
}

export async function getRecipe(id: string): Promise<Recipe | undefined> {
  if (BUILTIN_RECIPE_BY_ID[id]) return BUILTIN_RECIPE_BY_ID[id];
  return getOne('customRecipes', id);
}

export async function saveCustomRecipe(r: Omit<CustomRecipe, 'createdAt' | 'updatedAt' | 'custom' | 'id'> & { id?: string; createdAt?: number }) {
  const rec = { ...r, id: r.id ?? uid('r'), custom: true, createdAt: r.createdAt ?? 0, updatedAt: 0 } as CustomRecipe;
  const saved = await put('customRecipes', rec);
  invalidateRecipeCache();
  return saved;
}

export async function deleteCustomRecipe(id: string) {
  await remove('customRecipes', id);
  invalidateRecipeCache();
  // Favorites pointing to it are removed; planned meals keep showing "Recipe removed" so the user can replace them.
  await remove('favorites', `recipe:${id}`);
}

// ---------------- favorites ----------------
export async function isFavorite(kind: FavoriteKind, refId: string) {
  return !!(await getOne('favorites', `${kind}:${refId}`));
}
export async function toggleFavorite(kind: FavoriteKind, refId: string): Promise<boolean> {
  const key = `${kind}:${refId}`;
  if (await getOne('favorites', key)) {
    await remove('favorites', key);
    return false;
  }
  await put('favorites', { key, kind, refId, createdAt: Date.now() } satisfies Favorite);
  return true;
}
export async function listFavorites(kind: FavoriteKind): Promise<Favorite[]> {
  const list = await getByIndex('favorites', 'kind', kind);
  return list.sort((a, b) => b.createdAt - a.createdAt);
}

// ---------------- cooked log ----------------
export async function markCooked(recipeId: string, servings: number, date = dayKey()): Promise<CookedLog> {
  return put('cooked', { id: uid('c'), recipeId, servings, date, createdAt: Date.now() });
}
export async function cookedFor(recipeId: string) {
  const list = await getByIndex('cooked', 'recipeId', recipeId);
  return list.sort((a, b) => b.createdAt - a.createdAt);
}
export async function undoCooked(id: string) {
  await remove('cooked', id);
}

/**
 * Popularity within this device's own data: times cooked ×3 + times planned + favorite bonus.
 * No data leaves the device; with no activity, the collection's editorial order is used.
 */
export async function localPopularity(): Promise<Record<string, number>> {
  const db = await getDB();
  const [cooked, planned, favs] = await Promise.all([db.getAll('cooked'), db.getAll('plannedMeals'), db.getAllFromIndex('favorites', 'kind', 'recipe')]);
  const score: Record<string, number> = {};
  cooked.forEach((c) => (score[c.recipeId] = (score[c.recipeId] ?? 0) + 3));
  planned.forEach((p) => (score[p.recipeId] = (score[p.recipeId] ?? 0) + 1));
  favs.forEach((f) => (score[f.refId] = (score[f.refId] ?? 0) + 5));
  return score;
}

export { emitChange };
