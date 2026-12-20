// IndexedDB schema: every structured record the user creates lives here.
import type { DBSchema } from 'idb';
import type { GroceryCategory, MealCategory, Recipe, Unit } from '../content/types';
import type { Macros } from '../lib/nutrition';

export const DB_NAME = 'green-earth-diet-menus';
export const DB_VERSION = 1;

export interface Timestamped {
  createdAt: number;
  updatedAt: number;
}

export type DietStyle = 'balanced' | 'plant-forward' | 'vegetarian' | 'vegan' | 'mediterranean' | 'flexitarian' | 'high-protein' | 'budget';
export type Restriction = 'dairy-free' | 'gluten-free' | 'nut-free' | 'soy-free' | 'egg-free';
export type Lifestyle = 'quick' | 'budget' | 'minimal-cooking' | 'batch' | 'family';
export type Skill = 'beginner' | 'intermediate' | 'confident';

export interface UserProfile extends Timestamped {
  id: 'me';
  displayName: string;
  diets: DietStyle[];
  restrictions: Restriction[];
  otherRestrictions: string;
  favoriteIngredients: string[];
  avoidIngredients: string[];
  cuisines: string[];
  mealTypes: MealCategory[];
  skill: Skill;
  lifestyle: Lifestyle[];
}

export type FavoriteKind = 'recipe' | 'ingredient' | 'article' | 'template' | 'grocery-list';
export interface Favorite {
  /** `${kind}:${refId}` */
  key: string;
  kind: FavoriteKind;
  refId: string;
  createdAt: number;
}

export interface CookedLog {
  id: string;
  recipeId: string;
  date: string;
  servings: number;
  createdAt: number;
}

export type Slot = 'breakfast' | 'morning-snack' | 'lunch' | 'afternoon-snack' | 'dinner';
export const SLOTS: { id: Slot; label: string; category: MealCategory }[] = [
  { id: 'breakfast', label: 'Breakfast', category: 'breakfast' },
  { id: 'morning-snack', label: 'Morning snack', category: 'snack' },
  { id: 'lunch', label: 'Lunch', category: 'lunch' },
  { id: 'afternoon-snack', label: 'Afternoon snack', category: 'snack' },
  { id: 'dinner', label: 'Dinner', category: 'dinner' },
];
export const SLOT_LABEL: Record<Slot, string> = Object.fromEntries(SLOTS.map((s) => [s.id, s.label])) as Record<Slot, string>;

export interface PlannedMeal extends Timestamped {
  id: string;
  date: string;
  slot: Slot;
  recipeId: string;
  servings: number;
  note: string;
}

export interface TemplateMeal {
  dayOffset: number;
  slot: Slot;
  recipeId: string;
  servings: number;
}
export interface MealTemplate extends Timestamped {
  id: string;
  name: string;
  days: number;
  meals: TemplateMeal[];
}

export interface ConsumedMeal extends Timestamped {
  id: string;
  date: string;
  slot: Slot;
  name: string;
  recipeId?: string;
  plannedMealId?: string;
  customFoodId?: string;
  /** Number of servings (recipe) or portions (custom food). */
  servings: number;
  servingLabel: string;
  macros: Macros;
  notes: string;
}

export interface CustomFood extends Timestamped {
  id: string;
  name: string;
  servingLabel: string;
  macros: Macros;
}

export interface GroceryList extends Timestamped {
  id: string;
  name: string;
}

export interface GroceryItem extends Timestamped {
  id: string;
  listId: string;
  name: string;
  ingredientId?: string;
  qty: number | null;
  unit: Unit;
  category: GroceryCategory;
  /** User-entered estimated price for this line. */
  price: number | null;
  purchased: boolean;
  notes: string;
  /** Recipe names this item was generated from. */
  sources?: string[];
}

export interface StapleItem extends Timestamped {
  id: string;
  name: string;
  ingredientId?: string;
  qty: number | null;
  unit: Unit;
  category: GroceryCategory;
  uses: number;
}

export type StorageLocation = 'fridge' | 'freezer' | 'pantry' | 'other';
export const LOCATION_LABEL: Record<StorageLocation, string> = { fridge: 'Refrigerator', freezer: 'Freezer', pantry: 'Pantry', other: 'Other' };

export interface InventoryItem extends Timestamped {
  id: string;
  name: string;
  ingredientId?: string;
  qty: number;
  unit: Unit;
  purchaseDate: string | null;
  expiryDate: string | null;
  location: StorageLocation;
  notes: string;
}

export type WasteReason = 'expired' | 'spoiled' | 'overcooked' | 'too-much' | 'forgotten' | 'other';
export const WASTE_REASON_LABEL: Record<WasteReason, string> = {
  expired: 'Past its date',
  spoiled: 'Spoiled',
  overcooked: 'Overcooked or burnt',
  'too-much': 'Too much prepared',
  forgotten: 'Forgotten in storage',
  other: 'Other',
};
export interface WasteRecord extends Timestamped {
  id: string;
  item: string;
  ingredientId?: string;
  qty: number | null;
  unit: Unit;
  date: string;
  reason: WasteReason;
  cost: number | null;
  notes: string;
}

export interface WaterRecord {
  id: string;
  date: string;
  ml: number;
  at: number;
}

export type ExpenseCategory = 'groceries' | 'produce' | 'bulk' | 'market' | 'eating-out' | 'other';
export const EXPENSE_CATEGORY_LABEL: Record<ExpenseCategory, string> = {
  groceries: 'Groceries',
  produce: 'Fresh produce',
  bulk: 'Bulk / pantry stock-up',
  market: 'Farmers market',
  'eating-out': 'Takeaway / eating out',
  other: 'Other',
};
export interface Expense extends Timestamped {
  id: string;
  date: string;
  store: string;
  items: string;
  amount: number;
  category: ExpenseCategory;
  notes: string;
}

export interface ArticleProgress {
  articleId: string;
  progress: number;
  completed: boolean;
  updatedAt: number;
}

export type CollectionItemKind = 'recipe' | 'article' | 'ingredient';
export interface UserCollection extends Timestamped {
  id: string;
  name: string;
  description: string;
  items: { kind: CollectionItemKind; refId: string }[];
}

export type ChallengeStatus = 'active' | 'completed' | 'stopped';
export interface ChallengeRun extends Timestamped {
  id: string;
  challengeId: string;
  startDate: string;
  endDate: string;
  status: ChallengeStatus;
  /** Days the user checked in manually (for challenges counted by check-in). */
  checkIns: string[];
  completedAt: number | null;
}

export type CalcKind = 'energy' | 'recipe-nutrition' | 'portion' | 'grocery-budget' | 'meal-cost' | 'water';
export interface CalcHistory {
  id: string;
  kind: CalcKind;
  title: string;
  summary: string;
  createdAt: number;
}

export interface PrepTask {
  id: string;
  group: string;
  text: string;
  done: boolean;
}
export interface PrepSession extends Timestamped {
  id: string;
  name: string;
  date: string;
  recipes: { recipeId: string; servings: number }[];
  tasks: PrepTask[];
  notes: string;
}

export interface CustomRecipe extends Omit<Recipe, 'createdAt' | 'updatedAt'>, Timestamped {
  custom: true;
}

export interface GreenEarthDB extends DBSchema {
  kv: { key: string; value: UserProfile };
  customRecipes: { key: string; value: CustomRecipe };
  favorites: { key: string; value: Favorite; indexes: { kind: string } };
  cooked: { key: string; value: CookedLog; indexes: { recipeId: string; date: string } };
  plannedMeals: { key: string; value: PlannedMeal; indexes: { date: string } };
  templates: { key: string; value: MealTemplate };
  consumed: { key: string; value: ConsumedMeal; indexes: { date: string } };
  customFoods: { key: string; value: CustomFood };
  groceryLists: { key: string; value: GroceryList };
  groceryItems: { key: string; value: GroceryItem; indexes: { listId: string } };
  staples: { key: string; value: StapleItem };
  inventory: { key: string; value: InventoryItem };
  waste: { key: string; value: WasteRecord; indexes: { date: string } };
  water: { key: string; value: WaterRecord; indexes: { date: string } };
  expenses: { key: string; value: Expense; indexes: { date: string } };
  articleProgress: { key: string; value: ArticleProgress };
  collections: { key: string; value: UserCollection };
  challengeRuns: { key: string; value: ChallengeRun };
  calcHistory: { key: string; value: CalcHistory };
  prepSessions: { key: string; value: PrepSession };
}

export type StoreName =
  | 'kv'
  | 'customRecipes'
  | 'favorites'
  | 'cooked'
  | 'plannedMeals'
  | 'templates'
  | 'consumed'
  | 'customFoods'
  | 'groceryLists'
  | 'groceryItems'
  | 'staples'
  | 'inventory'
  | 'waste'
  | 'water'
  | 'expenses'
  | 'articleProgress'
  | 'collections'
  | 'challengeRuns'
  | 'calcHistory'
  | 'prepSessions';

export const ALL_STORES: StoreName[] = [
  'kv', 'customRecipes', 'favorites', 'cooked', 'plannedMeals', 'templates', 'consumed', 'customFoods', 'groceryLists', 'groceryItems',
  'staples', 'inventory', 'waste', 'water', 'expenses', 'articleProgress', 'collections', 'challengeRuns', 'calcHistory', 'prepSessions',
];

/** Primary key path for each store. */
export const KEY_PATH: Record<StoreName, string> = {
  kv: 'id', customRecipes: 'id', favorites: 'key', cooked: 'id', plannedMeals: 'id', templates: 'id', consumed: 'id', customFoods: 'id',
  groceryLists: 'id', groceryItems: 'id', staples: 'id', inventory: 'id', waste: 'id', water: 'id', expenses: 'id', articleProgress: 'articleId',
  collections: 'id', challengeRuns: 'id', calcHistory: 'id', prepSessions: 'id',
};

export type StoreValue<S extends StoreName> = GreenEarthDB[S]['value'];
