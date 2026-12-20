// Types for the content bundled with the app (recipes, ingredients, articles, challenges).

export type Allergen = 'gluten' | 'dairy' | 'egg' | 'soy' | 'peanuts' | 'tree-nuts' | 'sesame' | 'fish' | 'shellfish' | 'mustard' | 'celery';
export const ALLERGEN_LABEL: Record<Allergen, string> = {
  gluten: 'Gluten (wheat, barley, rye, oats unless certified)',
  dairy: 'Milk / dairy',
  egg: 'Egg',
  soy: 'Soy',
  peanuts: 'Peanuts',
  'tree-nuts': 'Tree nuts',
  sesame: 'Sesame',
  fish: 'Fish',
  shellfish: 'Shellfish',
  mustard: 'Mustard',
  celery: 'Celery',
};
export const ALLERGEN_SHORT: Record<Allergen, string> = {
  gluten: 'Gluten',
  dairy: 'Dairy',
  egg: 'Egg',
  soy: 'Soy',
  peanuts: 'Peanuts',
  'tree-nuts': 'Tree nuts',
  sesame: 'Sesame',
  fish: 'Fish',
  shellfish: 'Shellfish',
  mustard: 'Mustard',
  celery: 'Celery',
};

/** What kind of animal product an ingredient is, if any. Drives vegan / vegetarian tags. */
export type AnimalKind = 'meat' | 'poultry' | 'fish' | 'dairy' | 'egg' | 'honey';

export type IngredientGroup = 'vegetables' | 'fruits' | 'legumes' | 'grains' | 'nuts-seeds' | 'plant-protein' | 'herbs-spices' | 'dairy-eggs' | 'animal-protein' | 'pantry';
export const INGREDIENT_GROUP_LABEL: Record<IngredientGroup, string> = {
  vegetables: 'Vegetables',
  fruits: 'Fruits',
  legumes: 'Legumes',
  grains: 'Whole grains & starches',
  'nuts-seeds': 'Nuts & seeds',
  'plant-protein': 'Plant-based proteins',
  'herbs-spices': 'Herbs & spices',
  'dairy-eggs': 'Dairy & eggs',
  'animal-protein': 'Meat & fish',
  pantry: 'Pantry & other',
};

export type GroceryCategory = 'vegetables' | 'fruits' | 'grains' | 'legumes' | 'protein' | 'dairy-alt' | 'herbs-spices' | 'pantry' | 'other';
export const GROCERY_CATEGORIES: { id: GroceryCategory; label: string }[] = [
  { id: 'vegetables', label: 'Vegetables' },
  { id: 'fruits', label: 'Fruits' },
  { id: 'grains', label: 'Grains' },
  { id: 'legumes', label: 'Legumes' },
  { id: 'protein', label: 'Protein' },
  { id: 'dairy-alt', label: 'Dairy & alternatives' },
  { id: 'herbs-spices', label: 'Herbs & spices' },
  { id: 'pantry', label: 'Pantry essentials' },
  { id: 'other', label: 'Other' },
];

/** Approximate nutrition per 100 g edible portion. */
export interface Per100 {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'all-year' | 'stores-well';

export interface Ingredient {
  id: string;
  name: string;
  group: IngredientGroup;
  grocery: GroceryCategory;
  /** Approximate nutrition per 100 g, based on common food-composition references (e.g. USDA FoodData Central). */
  n: Per100;
  allergens?: Allergen[];
  animal?: AnimalKind;
  /** Colour used in generated illustrations. */
  color: string;
  /** Extra names used for matching inventory text, e.g. "garbanzo". */
  aliases?: string[];
  description?: string;
  uses?: string[];
  storage?: string;
  /** Typical harvest season for temperate northern-hemisphere regions; see seasonNote for caveats. */
  season?: Season[];
  sustain?: string;
  cuisines?: string[];
}

export type MealCategory = 'breakfast' | 'lunch' | 'dinner' | 'snack';
export const MEAL_CATEGORY_LABEL: Record<MealCategory, string> = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack' };

export type Collection = 'plant-based' | 'budget' | 'seasonal' | 'leftovers' | 'one-pot' | 'minimal' | 'batch' | 'family';
export const COLLECTION_LABEL: Record<Collection, string> = {
  'plant-based': 'Plant-based',
  budget: 'Budget-friendly',
  seasonal: 'Seasonal produce',
  leftovers: 'Leftover makeovers',
  'one-pot': 'One-pot',
  minimal: 'Few ingredients',
  batch: 'Good for batch cooking',
  family: 'Family-friendly',
};

export type Difficulty = 'easy' | 'medium' | 'involved';

export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'tsp' | 'tbsp' | 'cup' | 'piece' | 'clove' | 'slice' | 'pinch' | 'can' | 'handful' | 'bunch' | 'oz' | 'lb';

export interface RecipeLine {
  /** Ingredient id from the ingredient library. */
  i: string;
  qty: number;
  unit: Unit;
  /** Weight in grams of this quantity, used for the nutrition estimate. */
  g: number;
  /** Preparation note, e.g. "finely chopped". */
  note?: string;
  optional?: boolean;
}

export type ArtKind = 'bowl' | 'plate' | 'glass' | 'jar' | 'soup' | 'stack' | 'toast' | 'wrap' | 'burger' | 'pasta' | 'snack' | 'pan';

export interface Recipe {
  id: string;
  name: string;
  description: string;
  category: MealCategory;
  collections: Collection[];
  cuisine: string;
  prep: number;
  cook: number;
  difficulty: Difficulty;
  servings: number;
  ingredients: RecipeLine[];
  steps: string[];
  storage: string;
  substitutions: string[];
  sustainability: string;
  art: ArtKind;
  /** True when the user created this recipe on the device. */
  custom?: boolean;
  createdAt?: number;
  updatedAt?: number;
}

export interface ArticleSection {
  h?: string;
  p?: string[];
  list?: string[];
  example?: string;
}
export type ArticleCategory = 'basics' | 'plant-forward' | 'impact' | 'waste' | 'shopping';
export const ARTICLE_CATEGORY_LABEL: Record<ArticleCategory, string> = {
  basics: 'Understanding sustainable eating',
  'plant-forward': 'Plant-forward nutrition',
  impact: 'Food & environmental impact',
  waste: 'Food waste reduction',
  shopping: 'Sustainable grocery shopping',
};
export interface Article {
  id: string;
  title: string;
  category: ArticleCategory;
  minutes: number;
  intro: string;
  sections: ArticleSection[];
  takeaways: string[];
  related: string[];
}

export type ChallengeMetric = 'plantMealsEaten' | 'homeCooked' | 'inventoryUsed' | 'wasteFreeDays' | 'daysPlanned' | 'newRecipes' | 'budgetMeals' | 'vegDays' | 'waterDays';
export interface ChallengeDef {
  id: string;
  title: string;
  description: string;
  days: number;
  target: number;
  metric: ChallengeMetric;
  /** How progress is counted, shown to the user. */
  howCounted: string;
  tips: string[];
}
