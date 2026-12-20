import { beforeEach, describe, expect, it } from 'vitest';
import { clearAllUserData, getAll, put } from '../src/db/db';
import { BUILTIN_RECIPE_BY_ID } from '../src/content/recipes';
import { addItems, createGroceryList, itemsFor, itemsFromRecipes } from '../src/services/grocery';
import { addPlannedMeal, applyTemplate, copyDay, mealsOn, saveTemplateFromRange } from '../src/services/planner';
import { createBackup, parseBackupText, restoreBackup, validateBackup } from '../src/lib/backup';
import { addWater, logRecipeEaten, saveInventoryItem, useInventory } from '../src/services/tracking';
import { challengeProgress, startChallenge } from '../src/services/misc';
import { markCooked } from '../src/services/recipes';

beforeEach(async () => {
  await clearAllUserData();
});

describe('grocery merging', () => {
  it('merges compatible units and keeps incompatible ones separate', async () => {
    const l = await createGroceryList('Test');
    await addItems(l.id, [{ name: 'Rolled oats', ingredientId: 'oats', qty: 500, unit: 'g', category: 'grains' }]);
    await addItems(l.id, [{ name: 'Rolled oats', ingredientId: 'oats', qty: 1, unit: 'kg', category: 'grains' }]);
    await addItems(l.id, [{ name: 'Onion', ingredientId: 'onion', qty: 2, unit: 'piece', category: 'vegetables' }]);
    await addItems(l.id, [{ name: 'Onion', ingredientId: 'onion', qty: 300, unit: 'g', category: 'vegetables' }]);
    const items = await itemsFor(l.id);
    const oats = items.filter((i) => i.ingredientId === 'oats');
    expect(oats).toHaveLength(1);
    expect(oats[0].unit === 'kg' ? oats[0].qty : (oats[0].qty ?? 0) / 1000).toBeCloseTo(1.5, 5);
    expect(items.filter((i) => i.ingredientId === 'onion')).toHaveLength(2);
  });

  it('scales recipe ingredients by servings and skips water', () => {
    const r = BUILTIN_RECIPE_BY_ID['red-lentil-curry'];
    expect(r).toBeDefined();
    const items = itemsFromRecipes([{ recipe: r, servings: r.servings * 2 }]);
    const line = r.ingredients.find((l) => l.i !== 'water' && !l.optional)!;
    const item = items.find((i) => i.ingredientId === line.i)!;
    expect(item.qty).toBeCloseTo(line.qty * 2, 5);
    expect(items.some((i) => i.ingredientId === 'water')).toBe(false);
  });
});

describe('planner', () => {
  it('copies a day and round-trips a template', async () => {
    await addPlannedMeal({ date: '2026-12-01', slot: 'breakfast', recipeId: 'overnight-oats', servings: 1 });
    await addPlannedMeal({ date: '2026-12-01', slot: 'dinner', recipeId: 'red-lentil-curry', servings: 4 });
    expect(await copyDay('2026-12-01', '2026-12-02')).toBe(2);
    expect(await mealsOn('2026-12-02')).toHaveLength(2);
    const t = await saveTemplateFromRange('Two days', '2026-12-01', 2);
    expect(t.meals).toHaveLength(4);
    await applyTemplate(t.id, '2026-12-10', 'replace');
    expect(await mealsOn('2026-12-11')).toHaveLength(2);
    await expect(saveTemplateFromRange('Empty', '2027-01-01', 7)).rejects.toThrow();
  });
});

describe('tracking', () => {
  it('rejects bad water amounts and reduces inventory with unit conversion', async () => {
    await expect(addWater(0)).rejects.toThrow();
    await expect(addWater(6000)).rejects.toThrow();
    await addWater(250);
    expect(await getAll('water')).toHaveLength(1);
    const it = await saveInventoryItem({ name: 'Rice', qty: 1, unit: 'kg', purchaseDate: null, expiryDate: null, location: 'pantry', notes: '' });
    expect(await useInventory(it.id, 250, 'g')).toBeCloseTo(0.75, 5);
    await expect(useInventory(it.id, 1, 'piece')).rejects.toThrow();
    expect(await useInventory(it.id, 0.75)).toBe(0);
    expect(await getAll('inventory')).toHaveLength(0);
  });

  it('counts challenge progress from real records', async () => {
    const run = await startChallenge('cook-at-home');
    await markCooked('overnight-oats', 1);
    await markCooked('red-lentil-curry', 4);
    expect(await challengeProgress(run, BUILTIN_RECIPE_BY_ID)).toBe(2);
    const plant = await startChallenge('three-plant-meals');
    await logRecipeEaten({ recipe: BUILTIN_RECIPE_BY_ID['red-lentil-curry'], servings: 1, date: plant.startDate, slot: 'dinner' });
    expect(await challengeProgress(plant, BUILTIN_RECIPE_BY_ID)).toBe(1);
  });
});

describe('backup', () => {
  it('round-trips data through export, validation and restore', async () => {
    await addPlannedMeal({ date: '2026-12-01', slot: 'lunch', recipeId: 'overnight-oats', servings: 2 });
    await addWater(300);
    const b = await createBackup();
    const text = JSON.stringify(b);
    await clearAllUserData();
    const parsed = parseBackupText(text);
    expect(parsed.ok).toBe(true);
    if (!parsed.ok) return;
    await restoreBackup(parsed.backup, 'replace', false);
    expect(await getAll('plannedMeals')).toHaveLength(1);
    expect(await getAll('water')).toHaveLength(1);
  });

  it('rejects files that are not backups or are corrupted', () => {
    expect(parseBackupText('').ok).toBe(false);
    expect(parseBackupText('{not json').ok).toBe(false);
    expect(validateBackup({ app: 'other-app', format: 1, data: {} }).ok).toBe(false);
    expect(validateBackup({ app: 'green-earth-diet-menus', format: 99, data: {} }).ok).toBe(false);
    expect(validateBackup({ app: 'green-earth-diet-menus', format: 1 }).ok).toBe(false);
    expect(validateBackup({ app: 'green-earth-diet-menus', format: 1, data: { water: 'oops' } }).ok).toBe(false);
    const junk = Array.from({ length: 6 }, () => ({ nope: true }));
    expect(validateBackup({ app: 'green-earth-diet-menus', format: 1, data: { water: junk } }).ok).toBe(false);
  });

  it('skips single damaged records and merge keeps newer local data', async () => {
    const good = { id: 'w1', date: '2026-12-01', ml: 200, at: 1 };
    const res = validateBackup({ app: 'green-earth-diet-menus', format: 1, data: { water: [good, { id: 'w2', ml: 'lots' }] } });
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.skipped).toBe(1);
    expect(res.counts.water).toBe(1);

    const local = await put('collections', { id: 'c1', name: 'Local', description: '', items: [], createdAt: 1, updatedAt: 0 });
    const older = { ...local, name: 'From backup', updatedAt: local.updatedAt - 1000 };
    const r2 = validateBackup({ app: 'green-earth-diet-menus', format: 1, data: { collections: [older] } });
    expect(r2.ok).toBe(true);
    if (!r2.ok) return;
    await restoreBackup(r2.backup, 'merge', false);
    expect((await getAll('collections'))[0].name).toBe('Local');
  });
});
