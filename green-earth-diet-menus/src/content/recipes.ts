import { BREAKFAST, SNACKS } from './recipes-breakfast-snacks';
import { LUNCH } from './recipes-lunch';
import { DINNER } from './recipes-dinner';
import type { Recipe } from './types';

/** All recipes bundled with the app. User-created recipes live in IndexedDB. */
export const BUILTIN_RECIPES: Recipe[] = [...BREAKFAST, ...LUNCH, ...DINNER, ...SNACKS];
export const BUILTIN_RECIPE_BY_ID: Record<string, Recipe> = Object.fromEntries(BUILTIN_RECIPES.map((r) => [r.id, r]));
