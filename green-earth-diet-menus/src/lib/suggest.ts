// Local, rule-based meal suggestions. No AI, no network: just tags, preferences and your kitchen.
import { getIngredient, INGREDIENTS } from '../content/ingredients';
import type { MealCategory, Recipe } from '../content/types';
import type { DietStyle, InventoryItem, Restriction, UserProfile } from '../db/schema';
import { dayKey, diffDays } from './dates';
import { recipeFacts, recipeNutrition, type DietTag } from './nutrition';

const RESTRICTION_TAG: Record<Restriction, DietTag> = {
  'dairy-free': 'dairy-free',
  'gluten-free': 'gluten-free',
  'nut-free': 'nut-free',
  'soy-free': 'soy-free',
  'egg-free': 'egg-free',
};

export const DIET_LABEL: Record<DietStyle, string> = {
  balanced: 'Balanced',
  'plant-forward': 'Plant-forward',
  vegetarian: 'Vegetarian',
  vegan: 'Vegan',
  mediterranean: 'Mediterranean-inspired',
  flexitarian: 'Flexitarian',
  'high-protein': 'High-protein',
  budget: 'Budget-friendly',
};
export const RESTRICTION_LABEL: Record<Restriction, string> = {
  'dairy-free': 'Dairy-free',
  'gluten-free': 'Gluten-free',
  'nut-free': 'Nut-free',
  'soy-free': 'Soy-free',
  'egg-free': 'Egg-free',
};

/**
 * Does a recipe respect the profile's hard limits (restrictions, vegan/vegetarian, avoided ingredients)?
 * Returns reasons it does not. This is a filtering aid only: always check labels for allergens and cross-contact.
 */
export function conflicts(r: Recipe, p: Pick<UserProfile, 'restrictions' | 'diets' | 'avoidIngredients'> | null): string[] {
  if (!p) return [];
  const f = recipeFacts(r);
  const out: string[] = [];
  for (const res of p.restrictions) if (!f.tags.has(RESTRICTION_TAG[res])) out.push(`Not ${RESTRICTION_LABEL[res].toLowerCase()}`);
  if (p.diets.includes('vegan') && !f.tags.has('vegan')) out.push('Not vegan');
  else if (p.diets.includes('vegetarian') && !f.tags.has('vegetarian')) out.push('Not vegetarian');
  const avoid = p.avoidIngredients;
  if (avoid.length) {
    const hit = r.ingredients.filter((l) => !l.optional && avoid.includes(l.i)).map((l) => getIngredient(l.i)?.name ?? l.i);
    if (hit.length) out.push(`Contains ${hit.join(', ')}`);
  }
  return out;
}

export interface Suggestion {
  recipe: Recipe;
  score: number;
  reasons: string[];
  usesFromKitchen: string[];
  usesExpiring: string[];
}

export interface SuggestOptions {
  profile: UserProfile | null;
  inventory: InventoryItem[];
  favorites: Set<string>;
  category?: MealCategory | 'any';
  maxMinutes?: number | null;
  budgetOnly?: boolean;
  warnDays?: number;
  today?: string;
}

/** Map inventory items to library ingredient ids (by explicit link, name or alias). */
export function inventoryIngredientIds(inv: InventoryItem[]): Map<string, InventoryItem[]> {
  const map = new Map<string, InventoryItem[]>();
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z ]/g, '').trim().replace(/(es|s)$/, '');
  for (const it of inv) {
    let id = it.ingredientId;
    if (!id) {
      const n = norm(it.name);
      id = INGREDIENTS.find((i) => norm(i.name.replace(/\s*\(.*\)$/, '')) === n || i.aliases?.some((a) => norm(a) === n) || norm(i.name).startsWith(n + ' '))?.id;
    }
    if (id) map.set(id, [...(map.get(id) ?? []), it]);
  }
  return map;
}

export function suggestMeals(recipes: Recipe[], o: SuggestOptions): Suggestion[] {
  const today = o.today ?? dayKey();
  const warn = o.warnDays ?? 3;
  const inv = inventoryIngredientIds(o.inventory);
  const expiring = new Set<string>();
  inv.forEach((items, id) => {
    if (items.some((i) => i.expiryDate && diffDays(today, i.expiryDate) <= warn && diffDays(today, i.expiryDate) >= -2)) expiring.add(id);
  });
  const favCategories = new Map<string, number>();
  recipes.filter((r) => o.favorites.has(r.id)).forEach((r) => r.collections.forEach((c) => favCategories.set(c, (favCategories.get(c) ?? 0) + 1)));
  const p = o.profile;
  const out: Suggestion[] = [];
  for (const r of recipes) {
    if (o.category && o.category !== 'any' && r.category !== o.category) continue;
    const f = recipeFacts(r);
    if (o.maxMinutes && f.totalTime > o.maxMinutes) continue;
    if (o.budgetOnly && !r.collections.includes('budget')) continue;
    if (conflicts(r, p).length) continue;
    const reasons: string[] = [];
    let score = 0;
    const req = r.ingredients.filter((l) => !l.optional && l.i !== 'water' && l.i !== 'salt' && l.i !== 'black-pepper');
    const fromKitchen = req.filter((l) => inv.has(l.i)).map((l) => getIngredient(l.i)?.name.replace(/\s*\(.*\)$/, '') ?? l.i);
    const exp = req.filter((l) => expiring.has(l.i)).map((l) => getIngredient(l.i)?.name.replace(/\s*\(.*\)$/, '') ?? l.i);
    if (exp.length) {
      score += 6 * exp.length;
      reasons.push(`Uses ${list(exp)}, which ${exp.length > 1 ? 'are' : 'is'} close to its date`);
    }
    if (fromKitchen.length) {
      const share = fromKitchen.length / Math.max(1, req.length);
      score += 10 * share + fromKitchen.length;
      reasons.push(`You have ${fromKitchen.length} of ${req.length} main ingredients`);
    }
    if (p) {
      if ((p.diets.includes('plant-forward') || p.diets.includes('flexitarian')) && f.tags.has('plant-forward')) { score += 2; reasons.push('Plant-forward, matching your preferences'); }
      if (p.diets.includes('mediterranean') && /Mediterranean|Italian|Middle Eastern|North African/.test(r.cuisine)) { score += 2; reasons.push('Mediterranean-inspired'); }
      if (p.diets.includes('high-protein') && f.tags.has('high-protein')) { score += 3; reasons.push('Higher in protein'); }
      if ((p.diets.includes('budget') || p.lifestyle.includes('budget')) && r.collections.includes('budget')) { score += 3; reasons.push('Budget-friendly'); }
      if (p.lifestyle.includes('quick') && f.tags.has('quick')) { score += 2; reasons.push('Quick to make'); }
      if (p.lifestyle.includes('batch') && r.collections.includes('batch')) { score += 2; reasons.push('Good for batch cooking'); }
      if (p.lifestyle.includes('family') && r.collections.includes('family')) { score += 2; reasons.push('Family-friendly'); }
      if (p.lifestyle.includes('minimal-cooking') && (f.totalTime <= 15 || r.collections.includes('minimal'))) { score += 2; reasons.push('Minimal cooking'); }
      if (p.skill === 'beginner' && r.difficulty === 'easy') score += 1;
      const favIng = req.filter((l) => p.favoriteIngredients.includes(l.i));
      if (favIng.length) { score += 2 * favIng.length; reasons.push(`Includes ${list(favIng.map((l) => getIngredient(l.i)?.name.replace(/\s*\(.*\)$/, '') ?? l.i))}, a favorite of yours`); }
      if (p.cuisines.some((c) => r.cuisine.toLowerCase().includes(c.toLowerCase()))) { score += 2; reasons.push(`${r.cuisine} cuisine, which you like`); }
    }
    if (o.favorites.has(r.id)) { score += 3; reasons.push('One of your favorites'); }
    else {
      const sim = r.collections.reduce((s, c) => s + (favCategories.get(c) ?? 0), 0);
      if (sim > 0) { score += Math.min(3, sim * 0.5); reasons.push('Similar to recipes you saved'); }
    }
    if (o.maxMinutes) reasons.push(`Ready in about ${f.totalTime} minutes`);
    if (!reasons.length) reasons.push('Fits your preferences and filters');
    // tiny tie-breaker: prefer meals with more fiber
    score += Math.min(1, recipeNutrition(r).perServing.fiber / 20);
    out.push({ recipe: r, score, reasons, usesFromKitchen: fromKitchen, usesExpiring: exp });
  }
  return out.sort((a, b) => b.score - a.score);
}

function list(a: string[]) {
  const s = [...new Set(a.map((x) => x.toLowerCase()))];
  if (s.length <= 2) return s.join(' and ');
  return `${s.slice(0, -1).join(', ')} and ${s[s.length - 1]}`;
}
