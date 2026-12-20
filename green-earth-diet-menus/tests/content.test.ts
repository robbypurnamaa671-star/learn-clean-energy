import { describe, expect, it } from 'vitest';
import { BUILTIN_RECIPES } from '../src/content/recipes';
import { INGREDIENTS, INGREDIENT_BY_ID } from '../src/content/ingredients';
import { ARTICLES, ARTICLE_BY_ID } from '../src/content/articles';
import { CHALLENGES } from '../src/content/challenges';
import { TIPS } from '../src/content/tips';
import { recipeFacts, recipeNutrition } from '../src/lib/nutrition';
import { isUnit } from '../src/lib/units';

describe('content integrity', () => {
  it('has unique ids', () => {
    for (const list of [BUILTIN_RECIPES, INGREDIENTS, ARTICLES, CHALLENGES]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  it('every recipe line points to a known ingredient with a valid unit and weight', () => {
    for (const r of BUILTIN_RECIPES) {
      expect(r.ingredients.length, r.id).toBeGreaterThan(1);
      expect(r.steps.length, r.id).toBeGreaterThan(0);
      expect(r.servings, r.id).toBeGreaterThan(0);
      for (const l of r.ingredients) {
        expect(INGREDIENT_BY_ID[l.i], `${r.id}: ${l.i}`).toBeDefined();
        expect(isUnit(l.unit), `${r.id}: ${l.unit}`).toBe(true);
        expect(l.qty, `${r.id}: ${l.i}`).toBeGreaterThan(0);
        expect(l.g, `${r.id}: ${l.i}`).toBeGreaterThanOrEqual(0);
      }
    }
  });

  it('recipe nutrition per serving is plausible', () => {
    for (const r of BUILTIN_RECIPES) {
      const kcal = recipeNutrition(r).perServing.kcal;
      const max = r.category === 'snack' ? 600 : 1100;
      expect(kcal, r.id).toBeGreaterThan(40);
      expect(kcal, r.id).toBeLessThan(max);
    }
  });

  it('diet tags follow the ingredients', () => {
    for (const r of BUILTIN_RECIPES) {
      const f = recipeFacts(r);
      const req = r.ingredients.filter((l) => !l.optional).map((l) => INGREDIENT_BY_ID[l.i]);
      if (f.tags.has('vegan')) expect(req.every((i) => !i.animal), r.id).toBe(true);
      if (f.tags.has('vegetarian')) expect(req.every((i) => !i.animal || i.animal === 'dairy' || i.animal === 'egg' || i.animal === 'honey'), r.id).toBe(true);
      if (f.tags.has('gluten-free')) expect(f.allergens.includes('gluten'), r.id).toBe(false);
    }
  });

  it('covers all meal categories with the requested dishes', () => {
    const cats = new Set(BUILTIN_RECIPES.map((r) => r.category));
    expect([...cats].sort()).toEqual(['breakfast', 'dinner', 'lunch', 'snack']);
    expect(BUILTIN_RECIPES.length).toBeGreaterThanOrEqual(40);
  });

  it('article related links and tip links resolve', () => {
    for (const a of ARTICLES) for (const r of a.related) expect(ARTICLE_BY_ID[r], `${a.id} -> ${r}`).toBeDefined();
    for (const t of TIPS) {
      if (!t.link) continue;
      const m = t.link.to.match(/^\/learn\/(.+)$/);
      if (m) expect(ARTICLE_BY_ID[m[1]], t.link.to).toBeDefined();
      const r = t.link.to.match(/^\/recipes\/([^?]+)$/);
      if (r) expect(BUILTIN_RECIPES.some((x) => x.id === r[1]), t.link.to).toBe(true);
    }
  });

  it('ingredient nutrition is within physical limits', () => {
    for (const i of INGREDIENTS) {
      const { kcal, protein, carbs, fat } = i.n;
      expect(protein + carbs + fat, i.id).toBeLessThanOrEqual(101);
      expect(kcal, i.id).toBeLessThanOrEqual(900);
      // Energy from macros should roughly match the stated kcal (Atwater factors, wide tolerance for fiber/alcohol/water).
      const atwater = protein * 4 + carbs * 4 + fat * 9 - i.n.fiber * 2;
      // Exempt: cocoa and baking powder use food-specific USDA energy factors; vanilla extract gets most energy from alcohol.
      if (kcal > 30 && !['cocoa', 'baking-powder', 'vanilla'].includes(i.id)) expect(Math.abs(atwater - kcal) / kcal, i.id).toBeLessThan(0.35);
    }
  });
});
