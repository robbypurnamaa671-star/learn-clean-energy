// CSV exports for grocery lists, nutrition logs, expenses, meal plans and food waste.
import { GROCERY_CATEGORIES, type Recipe } from '../content/types';
import { getAll } from '../db/db';
import { EXPENSE_CATEGORY_LABEL, SLOT_LABEL, WASTE_REASON_LABEL, type GroceryItem } from '../db/schema';
import { roundG, roundKcal } from './nutrition';
import { toCsv } from './csv';
import { sortMeals, plannedMacros } from '../services/planner';

const catLabel = Object.fromEntries(GROCERY_CATEGORIES.map((c) => [c.id, c.label]));

export function groceryCsv(listName: string, items: GroceryItem[], currency: string) {
  return toCsv(
    ['List', 'Item', 'Quantity', 'Unit', 'Category', `Estimated price (${currency})`, 'Purchased', 'Notes', 'From recipes'],
    items.map((i) => [listName, i.name, i.qty, i.qty === null ? '' : i.unit, catLabel[i.category], i.price, i.purchased ? 'yes' : 'no', i.notes, (i.sources ?? []).join('; ')]),
  );
}

export async function nutritionCsv() {
  const list = (await getAll('consumed')).sort((a, b) => a.date.localeCompare(b.date) || a.createdAt - b.createdAt);
  return toCsv(
    ['Date', 'Meal', 'Food', 'Amount', 'Calories (kcal, est.)', 'Protein (g)', 'Carbohydrates (g)', 'Fat (g)', 'Fiber (g)', 'Notes'],
    list.map((e) => [e.date, SLOT_LABEL[e.slot], e.name, e.servingLabel, roundKcal(e.macros.kcal), roundG(e.macros.protein), roundG(e.macros.carbs), roundG(e.macros.fat), roundG(e.macros.fiber), e.notes]),
  );
}

export async function expensesCsv(currency: string) {
  const list = (await getAll('expenses')).sort((a, b) => a.date.localeCompare(b.date));
  return toCsv(
    ['Date', 'Store', 'Items', `Amount (${currency})`, 'Category', 'Notes'],
    list.map((e) => [e.date, e.store, e.items, e.amount, EXPENSE_CATEGORY_LABEL[e.category], e.notes]),
  );
}

export async function mealPlanCsv(recipes: Record<string, Recipe>) {
  const list = sortMeals(await getAll('plannedMeals'));
  return toCsv(
    ['Date', 'Meal', 'Recipe', 'Servings prepared', 'Calories per serving (est.)', 'Prep + cook time (min)', 'Note'],
    list.map((m) => {
      const r = recipes[m.recipeId];
      return [m.date, SLOT_LABEL[m.slot], r?.name ?? '(recipe removed)', m.servings, r ? roundKcal(plannedMacros(m, recipes).kcal) : '', r ? r.prep + r.cook : '', m.note];
    }),
  );
}

export async function wasteCsv(currency: string) {
  const list = (await getAll('waste')).sort((a, b) => a.date.localeCompare(b.date));
  return toCsv(
    ['Date', 'Item', 'Quantity', 'Unit', 'Reason', `Estimated cost (${currency})`, 'Notes'],
    list.map((w) => [w.date, w.item, w.qty, w.qty === null ? '' : w.unit, WASTE_REASON_LABEL[w.reason], w.cost, w.notes]),
  );
}
