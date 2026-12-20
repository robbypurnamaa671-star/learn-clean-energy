// Grocery lists: manual items, generation from recipes and plans, safe merging and staples.
import { getIngredient, INGREDIENTS, NO_SHOP } from '../content/ingredients';
import type { GroceryCategory, Recipe, Unit } from '../content/types';
import { getAll, getByIndex, getOne, put, putMany, remove, removeMany, uid } from '../db/db';
import type { GroceryItem, GroceryList, PlannedMeal, StapleItem } from '../db/schema';
import { addQuantities, compatible } from '../lib/units';

export async function listGroceryLists(): Promise<GroceryList[]> {
  return (await getAll('groceryLists')).sort((a, b) => b.updatedAt - a.updatedAt);
}
export async function createGroceryList(name: string) {
  return put('groceryLists', { id: uid('gl'), name: name.trim() || 'Shopping list', createdAt: 0, updatedAt: 0 });
}
export async function renameGroceryList(id: string, name: string) {
  const l = await getOne('groceryLists', id);
  if (l) await put('groceryLists', { ...l, name: name.trim() });
}
export async function touchList(id: string) {
  const l = await getOne('groceryLists', id);
  if (l) await put('groceryLists', l);
}
export async function deleteGroceryList(id: string) {
  const items = await itemsFor(id);
  await removeMany('groceryItems', items.map((i) => i.id));
  await remove('groceryLists', id);
  await remove('favorites', `grocery-list:${id}`);
}
export async function itemsFor(listId: string): Promise<GroceryItem[]> {
  return getByIndex('groceryItems', 'listId', listId);
}

export interface NewItem {
  name: string;
  ingredientId?: string;
  qty: number | null;
  unit: Unit;
  category: GroceryCategory;
  price?: number | null;
  notes?: string;
  sources?: string[];
}

/** Finds a library ingredient by exact name or alias (case-insensitive). */
export function matchIngredient(name: string) {
  const n = normalize(name);
  if (!n) return undefined;
  return INGREDIENTS.find((i) => normalize(i.name) === n || normalize(i.name.replace(/\s*\(.*\)$/, '')) === n || i.aliases?.some((a) => normalize(a) === n));
}
export function normalize(s: string) {
  return s.toLowerCase().replace(/\s*\(.*?\)\s*/g, ' ').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().replace(/(es|s)$/, '');
}

/**
 * Adds items to a list, merging with existing unpurchased items of the same ingredient
 * only when the units are compatible (e.g. g + kg, tbsp + cup). Otherwise items stay separate.
 */
export async function addItems(listId: string, items: NewItem[]) {
  const existing = (await itemsFor(listId)).filter((i) => !i.purchased);
  const toWrite = new Map<string, GroceryItem>();
  let created = 0;
  let merged = 0;
  for (const it of items) {
    const key = it.ingredientId ?? normalize(it.name);
    const target = existing.find((e) => (e.ingredientId ?? normalize(e.name)) === key && canMerge(e, it));
    if (target) {
      const sum = target.qty === null || it.qty === null ? null : addQuantities({ qty: target.qty, unit: target.unit }, { qty: it.qty, unit: it.unit });
      const next: GroceryItem = {
        ...target,
        ...(sum ? { qty: round(sum.qty), unit: sum.unit } : {}),
        price: target.price === null && it.price == null ? null : (target.price ?? 0) + (it.price ?? 0),
        sources: uniq([...(target.sources ?? []), ...(it.sources ?? [])]),
      };
      const idx = existing.indexOf(target);
      if (idx >= 0) existing[idx] = next;
      toWrite.set(next.id, next);
      merged++;
    } else {
      const rec: GroceryItem = {
        id: uid('gi'),
        listId,
        name: it.name.trim(),
        ...(it.ingredientId ? { ingredientId: it.ingredientId } : {}),
        qty: it.qty === null ? null : round(it.qty),
        unit: it.unit,
        category: it.category,
        price: it.price ?? null,
        purchased: false,
        notes: it.notes ?? '',
        ...(it.sources?.length ? { sources: uniq(it.sources) } : {}),
        createdAt: 0,
        updatedAt: 0,
      };
      existing.push(rec);
      toWrite.set(rec.id, rec);
      created++;
    }
  }
  await putMany('groceryItems', [...toWrite.values()]);
  await touchList(listId);
  return { created, merged };
}

function canMerge(a: { qty: number | null; unit: Unit }, b: { qty: number | null; unit: Unit }) {
  if (a.qty === null && b.qty === null) return true;
  if (a.qty === null || b.qty === null) return false;
  return compatible(a.unit, b.unit);
}
const round = (n: number) => Math.round(n * 100) / 100;
const uniq = <T,>(a: T[]) => [...new Set(a)];

/**
 * Turns recipes (with the number of servings wanted) into shopping items.
 * Optional ingredients and water are left out. Lines that cannot be combined stay separate.
 */
export function itemsFromRecipes(entries: { recipe: Recipe; servings: number; skip?: Set<string> }[]): NewItem[] {
  const out: NewItem[] = [];
  for (const { recipe, servings, skip } of entries) {
    const f = servings / Math.max(1, recipe.servings);
    for (const l of recipe.ingredients) {
      if (l.optional || NO_SHOP.has(l.i) || skip?.has(l.i)) continue;
      const ing = getIngredient(l.i);
      out.push({
        name: ing?.name ?? l.i,
        ingredientId: l.i,
        qty: l.qty * f,
        unit: l.unit,
        category: ing?.grocery ?? 'other',
        sources: [recipe.name],
      });
    }
  }
  // Pre-merge within the generated batch so the list stays tidy.
  const merged: NewItem[] = [];
  for (const it of out) {
    const t = merged.find((m) => m.ingredientId === it.ingredientId && m.qty !== null && it.qty !== null && compatible(m.unit, it.unit));
    if (t && t.qty !== null && it.qty !== null) {
      const s = addQuantities({ qty: t.qty, unit: t.unit }, { qty: it.qty, unit: it.unit });
      if (s) {
        t.qty = s.qty;
        t.unit = s.unit;
        t.sources = uniq([...(t.sources ?? []), ...(it.sources ?? [])]);
        continue;
      }
    }
    merged.push({ ...it, sources: [...(it.sources ?? [])] });
  }
  return merged;
}

export function itemsFromPlan(meals: PlannedMeal[], recipes: Record<string, Recipe>, skip?: Set<string>) {
  return itemsFromRecipes(meals.filter((m) => recipes[m.recipeId]).map((m) => ({ recipe: recipes[m.recipeId], servings: m.servings, skip })));
}

export async function updateItem(id: string, patch: Partial<GroceryItem>) {
  const cur = await getOne('groceryItems', id);
  if (!cur) return;
  await put('groceryItems', { ...cur, ...patch });
}
export async function removeItem(id: string) {
  await remove('groceryItems', id);
}
export async function clearPurchased(listId: string) {
  const items = (await itemsFor(listId)).filter((i) => i.purchased);
  await removeMany('groceryItems', items.map((i) => i.id));
  return items.length;
}
export async function setAllPurchased(listId: string, purchased: boolean) {
  const items = await itemsFor(listId);
  await putMany('groceryItems', items.map((i) => ({ ...i, purchased })));
}

// ---------------- staples (frequently purchased) ----------------
export async function listStaples(): Promise<StapleItem[]> {
  return (await getAll('staples')).sort((a, b) => b.uses - a.uses || a.name.localeCompare(b.name));
}
export async function saveStaple(item: Pick<StapleItem, 'name' | 'ingredientId' | 'qty' | 'unit' | 'category'>) {
  const all = await getAll('staples');
  const key = normalize(item.name);
  const hit = all.find((s) => normalize(s.name) === key);
  if (hit) return put('staples', { ...hit, qty: item.qty, unit: item.unit, category: item.category });
  return put('staples', { id: uid('st'), ...item, uses: 0, createdAt: 0, updatedAt: 0 });
}
export async function addStaplesToList(listId: string, ids: string[]) {
  const all = await getAll('staples');
  const chosen = all.filter((s) => ids.includes(s.id));
  const res = await addItems(
    listId,
    chosen.map((s) => ({ name: s.name, ingredientId: s.ingredientId, qty: s.qty, unit: s.unit, category: s.category })),
  );
  await putMany('staples', chosen.map((s) => ({ ...s, uses: s.uses + 1 })));
  return res;
}
export async function deleteStaple(id: string) {
  await remove('staples', id);
}
