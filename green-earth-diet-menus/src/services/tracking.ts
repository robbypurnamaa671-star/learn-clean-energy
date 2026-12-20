// Day-to-day tracking: meals eaten, custom foods, water, kitchen inventory, food waste and expenses.
import type { Recipe, Unit } from '../content/types';
import { getAll, getByDateRange, getByIndex, getOne, put, remove, uid } from '../db/db';
import type { ConsumedMeal, CustomFood, Expense, InventoryItem, Slot, WasteRecord, WaterRecord } from '../db/schema';
import { addDays, dayKey, diffDays } from '../lib/dates';
import { recipeNutrition, scaleMacros, type Macros } from '../lib/nutrition';
import { convert } from '../lib/units';

// ---------------- meals actually eaten ----------------
export async function consumedOn(date: string): Promise<ConsumedMeal[]> {
  return (await getByIndex('consumed', 'date', date)).sort((a, b) => a.createdAt - b.createdAt);
}
export async function consumedBetween(from: string, to: string) {
  return getByDateRange('consumed', from, to);
}
export async function logRecipeEaten(input: { recipe: Recipe; servings: number; date: string; slot: Slot; plannedMealId?: string; notes?: string }) {
  const per = recipeNutrition(input.recipe).perServing;
  return put('consumed', {
    id: uid('e'),
    date: input.date,
    slot: input.slot,
    name: input.recipe.name,
    recipeId: input.recipe.id,
    ...(input.plannedMealId ? { plannedMealId: input.plannedMealId } : {}),
    servings: input.servings,
    servingLabel: input.servings === 1 ? '1 serving' : `${input.servings} servings`,
    macros: scaleMacros(per, input.servings),
    notes: input.notes ?? '',
    createdAt: 0,
    updatedAt: 0,
  });
}
export async function logCustomEaten(input: { name: string; servings: number; servingLabel: string; macros: Macros; date: string; slot: Slot; notes: string; customFoodId?: string }) {
  return put('consumed', {
    id: uid('e'),
    date: input.date,
    slot: input.slot,
    name: input.name.trim(),
    ...(input.customFoodId ? { customFoodId: input.customFoodId } : {}),
    servings: input.servings,
    servingLabel: input.servingLabel,
    macros: scaleMacros(input.macros, input.servings),
    notes: input.notes,
    createdAt: 0,
    updatedAt: 0,
  });
}
export async function updateConsumed(id: string, patch: Partial<ConsumedMeal>) {
  const cur = await getOne('consumed', id);
  if (!cur) return;
  await put('consumed', { ...cur, ...patch });
}
export async function removeConsumed(id: string) {
  await remove('consumed', id);
}

export async function listCustomFoods(): Promise<CustomFood[]> {
  return (await getAll('customFoods')).sort((a, b) => a.name.localeCompare(b.name));
}
export async function saveCustomFood(f: Omit<CustomFood, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: number }) {
  return put('customFoods', { ...f, id: f.id ?? uid('f'), createdAt: f.createdAt ?? 0, updatedAt: 0 });
}
export async function deleteCustomFood(id: string) {
  await remove('customFoods', id);
}

// ---------------- water ----------------
export async function waterOn(date: string): Promise<WaterRecord[]> {
  return (await getByIndex('water', 'date', date)).sort((a, b) => a.at - b.at);
}
export async function waterBetween(from: string, to: string) {
  return getByDateRange('water', from, to);
}
export async function addWater(ml: number, date = dayKey()) {
  if (!(ml >= 1 && ml <= 5000)) throw new Error('Enter an amount between 1 and 5000 ml.');
  return put('water', { id: uid('w'), date, ml: Math.round(ml), at: Date.now() });
}
export async function removeWater(id: string) {
  await remove('water', id);
}

// ---------------- inventory ----------------
export async function listInventory(): Promise<InventoryItem[]> {
  return (await getAll('inventory')).sort((a, b) => (a.expiryDate ?? '9999').localeCompare(b.expiryDate ?? '9999') || a.name.localeCompare(b.name));
}
export async function saveInventoryItem(item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: number }) {
  return put('inventory', { ...item, id: item.id ?? uid('inv'), createdAt: item.createdAt ?? 0, updatedAt: 0 });
}
export async function deleteInventoryItem(id: string) {
  await remove('inventory', id);
}
/** Reduces the quantity; removes the item when it reaches zero. Returns the remaining quantity. */
export async function useInventory(id: string, amount: number, unit?: Unit): Promise<number> {
  const cur = await getOne('inventory', id);
  if (!cur) return 0;
  const used = unit && unit !== cur.unit ? convert(amount, unit, cur.unit) : amount;
  if (used === null) throw new Error(`Cannot subtract ${unit} from ${cur.unit}. Use the same kind of unit.`);
  const left = Math.max(0, Math.round((cur.qty - used) * 100) / 100);
  if (left <= 0) await remove('inventory', id);
  else await put('inventory', { ...cur, qty: left });
  return left;
}

export type ExpiryState = 'none' | 'ok' | 'soon' | 'today' | 'passed';
export function expiryState(item: Pick<InventoryItem, 'expiryDate'>, warnDays = 3, today = dayKey()): { state: ExpiryState; days: number | null } {
  if (!item.expiryDate) return { state: 'none', days: null };
  const d = diffDays(today, item.expiryDate);
  if (d < 0) return { state: 'passed', days: d };
  if (d === 0) return { state: 'today', days: 0 };
  if (d <= warnDays) return { state: 'soon', days: d };
  return { state: 'ok', days: d };
}

// ---------------- food waste ----------------
export async function listWaste(): Promise<WasteRecord[]> {
  return (await getAll('waste')).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}
export async function saveWaste(w: Omit<WasteRecord, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: number }) {
  return put('waste', { ...w, id: w.id ?? uid('ws'), createdAt: w.createdAt ?? 0, updatedAt: 0 });
}
export async function deleteWaste(id: string) {
  await remove('waste', id);
}

// ---------------- expenses ----------------
export async function listExpenses(): Promise<Expense[]> {
  return (await getAll('expenses')).sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt);
}
export async function saveExpense(e: Omit<Expense, 'id' | 'createdAt' | 'updatedAt'> & { id?: string; createdAt?: number }) {
  return put('expenses', { ...e, id: e.id ?? uid('x'), createdAt: e.createdAt ?? 0, updatedAt: 0 });
}
export async function deleteExpense(id: string) {
  await remove('expenses', id);
}
export function sumAmount(list: { amount: number }[]) {
  return list.reduce((s, x) => s + x.amount, 0);
}
export function inRange<T extends { date: string }>(list: T[], from: string, to: string) {
  return list.filter((x) => x.date >= from && x.date <= to);
}
export function lastNDays(n: number, today = dayKey()) {
  return Array.from({ length: n }, (_, i) => addDays(today, i - n + 1));
}
