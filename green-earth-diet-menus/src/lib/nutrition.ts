// Nutrition estimates, diet tags and allergens, all derived from the ingredient library.
import { getIngredient } from '../content/ingredients';
import type { Allergen, Per100, Recipe, RecipeLine } from '../content/types';

export interface Macros {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}
export const ZERO: Macros = { kcal: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };

export function addMacros(a: Macros, b: Macros): Macros {
  return { kcal: a.kcal + b.kcal, protein: a.protein + b.protein, carbs: a.carbs + b.carbs, fat: a.fat + b.fat, fiber: a.fiber + b.fiber };
}
export function scaleMacros(a: Macros, f: number): Macros {
  return { kcal: a.kcal * f, protein: a.protein * f, carbs: a.carbs * f, fat: a.fat * f, fiber: a.fiber * f };
}
export function sumMacros(list: Macros[]): Macros {
  return list.reduce(addMacros, { ...ZERO });
}

export function lineMacros(line: Pick<RecipeLine, 'i' | 'g'>, per100?: Per100): Macros {
  const n = per100 ?? getIngredient(line.i)?.n;
  if (!n || !(line.g > 0)) return { ...ZERO };
  return scaleMacros({ kcal: n.kcal, protein: n.protein, carbs: n.carbs, fat: n.fat, fiber: n.fiber }, line.g / 100);
}

export interface RecipeNutrition {
  total: Macros;
  perServing: Macros;
  /** Lines without nutrition data (unknown ingredient ids). */
  missing: string[];
}

const cache = new WeakMap<Recipe, RecipeNutrition>();

/** Estimated nutrition, excluding optional ingredients. */
export function recipeNutrition(r: Recipe): RecipeNutrition {
  const hit = cache.get(r);
  if (hit) return hit;
  const missing: string[] = [];
  let total = { ...ZERO };
  for (const l of r.ingredients) {
    if (l.optional) continue;
    if (!getIngredient(l.i)) {
      missing.push(l.i);
      continue;
    }
    total = addMacros(total, lineMacros(l));
  }
  const res = { total, perServing: scaleMacros(total, 1 / Math.max(1, r.servings)), missing };
  cache.set(r, res);
  return res;
}

/** Rounded the way nutrition labels usually do, to avoid misleading precision. */
export function roundKcal(v: number) {
  if (!Number.isFinite(v)) return 0;
  return v < 50 ? Math.round(v / 5) * 5 : Math.round(v / 10) * 10;
}
export function roundG(v: number) {
  if (!Number.isFinite(v)) return 0;
  return v < 10 ? Math.round(v * 2) / 2 : Math.round(v);
}

export type DietTag = 'vegan' | 'vegetarian' | 'plant-forward' | 'gluten-free' | 'dairy-free' | 'egg-free' | 'nut-free' | 'soy-free' | 'high-protein' | 'high-fiber' | 'quick';
export const DIET_TAG_LABEL: Record<DietTag, string> = {
  vegan: 'Vegan',
  vegetarian: 'Vegetarian',
  'plant-forward': 'Plant-forward',
  'gluten-free': 'No gluten ingredients',
  'dairy-free': 'Dairy-free',
  'egg-free': 'Egg-free',
  'nut-free': 'No nut ingredients',
  'soy-free': 'Soy-free',
  'high-protein': 'High protein',
  'high-fiber': 'High fiber',
  quick: 'Quick (≤ 20 min)',
};

export interface RecipeFacts {
  tags: Set<DietTag>;
  allergens: Allergen[];
  /** Allergens that only come from optional ingredients. */
  optionalAllergens: Allergen[];
  totalTime: number;
  mainIngredients: string[];
}

const factsCache = new WeakMap<Recipe, RecipeFacts>();

export function recipeFacts(r: Recipe): RecipeFacts {
  const hit = factsCache.get(r);
  if (hit) return hit;
  const req = r.ingredients.filter((l) => !l.optional);
  const ings = req.map((l) => getIngredient(l.i)).filter((x): x is NonNullable<typeof x> => !!x);
  const animals = ings.map((i) => i.animal).filter(Boolean);
  const allergens = new Set<Allergen>();
  ings.forEach((i) => i.allergens?.forEach((a) => allergens.add(a)));
  const optionalAllergens = new Set<Allergen>();
  r.ingredients
    .filter((l) => l.optional)
    .forEach((l) => getIngredient(l.i)?.allergens?.forEach((a) => !allergens.has(a) && optionalAllergens.add(a)));
  const tags = new Set<DietTag>();
  const vegetarian = !animals.some((a) => a === 'meat' || a === 'poultry' || a === 'fish');
  if (animals.length === 0) tags.add('vegan');
  if (vegetarian) tags.add('vegetarian');
  const totalG = req.reduce((s, l) => s + l.g, 0) || 1;
  const animalG = req.filter((l) => getIngredient(l.i)?.animal && getIngredient(l.i)?.animal !== 'honey').reduce((s, l) => s + l.g, 0);
  if (vegetarian || animalG / totalG <= 0.25) tags.add('plant-forward');
  if (!allergens.has('gluten')) tags.add('gluten-free');
  if (!allergens.has('dairy')) tags.add('dairy-free');
  if (!allergens.has('egg')) tags.add('egg-free');
  if (!allergens.has('tree-nuts') && !allergens.has('peanuts')) tags.add('nut-free');
  if (!allergens.has('soy')) tags.add('soy-free');
  const n = recipeNutrition(r).perServing;
  if (n.protein >= 20) tags.add('high-protein');
  if (n.fiber >= 8) tags.add('high-fiber');
  const totalTime = r.prep + r.cook;
  if (totalTime <= 20) tags.add('quick');
  // Main ingredients: the heaviest non-trivial lines, skipping water, oil and seasonings.
  const skip = new Set(['water', 'salt', 'black-pepper', 'olive-oil', 'veg-oil', 'veg-broth']);
  const mainIngredients = [...req]
    .filter((l) => !skip.has(l.i) && getIngredient(l.i)?.group !== 'herbs-spices')
    .sort((a, b) => b.g - a.g)
    .slice(0, 4)
    .map((l) => getIngredient(l.i)?.name.replace(/\s*\(.*\)$/, '') ?? l.i);
  const res: RecipeFacts = { tags, allergens: [...allergens], optionalAllergens: [...optionalAllergens], totalTime, mainIngredients };
  factsCache.set(r, res);
  return res;
}

/** Share of calories from each macronutrient (protein & carbs 4 kcal/g, fat 9 kcal/g). */
export function macroSplit(m: Macros) {
  const p = m.protein * 4;
  const c = m.carbs * 4;
  const f = m.fat * 9;
  const t = p + c + f;
  if (t <= 0) return { protein: 0, carbs: 0, fat: 0 };
  return { protein: (p / t) * 100, carbs: (c / t) * 100, fat: (f / t) * 100 };
}

// ---------------- Energy needs ----------------
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'very-active';
export const ACTIVITY: Record<ActivityLevel, { factor: number; label: string; hint: string }> = {
  sedentary: { factor: 1.2, label: 'Mostly sitting', hint: 'Little or no planned exercise' },
  light: { factor: 1.375, label: 'Lightly active', hint: 'Light exercise 1–3 days a week' },
  moderate: { factor: 1.55, label: 'Moderately active', hint: 'Moderate exercise 3–5 days a week' },
  active: { factor: 1.725, label: 'Very active', hint: 'Hard exercise 6–7 days a week' },
  'very-active': { factor: 1.9, label: 'Extremely active', hint: 'Physical job plus training' },
};

/**
 * Mifflin–St Jeor resting energy estimate (kcal/day).
 * Equation parameter 'male' adds 5, 'female' subtracts 161, as published in 1990.
 */
export function mifflinStJeor(input: { weightKg: number; heightCm: number; age: number; sex: 'male' | 'female' }): number {
  const base = 10 * input.weightKg + 6.25 * input.heightCm - 5 * input.age;
  return input.sex === 'male' ? base + 5 : base - 161;
}

export function estimateDailyEnergy(input: { weightKg: number; heightCm: number; age: number; sex: 'male' | 'female'; activity: ActivityLevel }) {
  const bmr = mifflinStJeor(input);
  const tdee = bmr * ACTIVITY[input.activity].factor;
  // Round to the nearest 50 kcal: the equation is typically within about ±10% for most adults.
  return { bmr: Math.round(bmr / 10) * 10, tdee: Math.round(tdee / 50) * 50, low: Math.round((tdee * 0.9) / 50) * 50, high: Math.round((tdee * 1.1) / 50) * 50 };
}
