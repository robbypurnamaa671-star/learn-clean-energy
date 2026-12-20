import type { ChallengeDef, ChallengeMetric } from './types';

/** Metrics the app can count from your own records. Others are counted by daily check-ins. */
export const AUTO_METRICS: ChallengeMetric[] = ['plantMealsEaten', 'homeCooked', 'daysPlanned', 'newRecipes', 'budgetMeals', 'waterDays'];

export const CHALLENGES: ChallengeDef[] = [
  {
    id: 'more-veg-week', title: 'Eat more vegetables this week', days: 7, target: 5, metric: 'vegDays',
    description: 'On five days this week, include vegetables in at least two meals.',
    howCounted: 'Check in on each day you managed it.',
    tips: ['Add frozen peas or spinach to dishes you already cook.', 'Keep cut carrots or cucumber ready for snacks.', 'Make soup with whatever vegetables need using.'],
  },
  {
    id: 'three-plant-meals', title: 'Try three plant-forward meals', days: 7, target: 3, metric: 'plantMealsEaten',
    description: 'Eat three vegetarian or plant-forward meals in the next seven days. Any recipe tagged plant-forward counts.',
    howCounted: 'Counted automatically from meals you log as eaten in the Nutrition tracker.',
    tips: ['Start with a familiar dish made with beans or lentils, like chili or bolognese.', 'Batch-cook so one effort covers two meals.'],
  },
  {
    id: 'cook-at-home', title: 'Cook at home', days: 7, target: 4, metric: 'homeCooked',
    description: 'Cook four meals at home this week. Simple counts: toast with toppings is cooking too.',
    howCounted: 'Counted automatically when you tap "I cooked this" on a recipe.',
    tips: ['Pick quick recipes (20 minutes or less) on busy days.', 'Plan your four meals ahead in the Meal Planner.'],
  },
  {
    id: 'use-what-you-have', title: 'Use what is already in your kitchen', days: 7, target: 4, metric: 'inventoryUsed',
    description: 'On four days, cook something mainly from ingredients you already had at home.',
    howCounted: 'Check in on each day you managed it. Meal Suggestions can find recipes from your inventory.',
    tips: ['Open "Use before it expires" in the Kitchen section for ideas.', 'Soups, frittatas and fried rice are great "use-it-up" meals.'],
  },
  {
    id: 'reduce-waste', title: 'A low-waste week', days: 7, target: 5, metric: 'wasteFreeDays',
    description: 'Aim for five days this week without throwing away edible food.',
    howCounted: 'Check in on each day you managed it. Logging any waste honestly helps you spot patterns, so keep using the Food Waste tracker too.',
    tips: ['Freeze bread and ripe bananas before they spoil.', 'Plan one "use-it-up" meal.', 'Move older food to the front of the fridge.'],
  },
  {
    id: 'plan-seven-days', title: 'Plan meals for seven days', days: 14, target: 7, metric: 'daysPlanned',
    description: 'Plan at least one meal on seven different days within the next two weeks.',
    howCounted: 'Counted automatically from days in the challenge period that have meals in your Meal Planner.',
    tips: ['Save a week you like as a template and reuse it.', 'Use "Copy day" for meals you eat often.'],
  },
  {
    id: 'try-new-recipe', title: 'Try a new healthy recipe', days: 14, target: 2, metric: 'newRecipes',
    description: 'Cook two recipes you have never cooked in the app before.',
    howCounted: 'Counted automatically from recipes you mark as cooked for the first time.',
    tips: ['Filter the Recipe Library by "Quick" for an easy start.', 'Try a cuisine you rarely cook.'],
  },
  {
    id: 'budget-meal', title: 'Prepare budget-friendly meals', days: 7, target: 3, metric: 'budgetMeals',
    description: 'Cook three meals from the Budget-friendly collection this week.',
    howCounted: 'Counted automatically when you mark a budget-friendly recipe as cooked.',
    tips: ['Lentils, beans, oats and cabbage go a long way.', 'Batch-cook a big pot and freeze portions.'],
  },
  {
    id: 'hydration-habit', title: 'Build a hydration habit', days: 7, target: 5, metric: 'waterDays',
    description: 'Reach your own daily water goal on five days this week.',
    howCounted: 'Counted automatically from the Water tracker. You need to set your own goal first.',
    tips: ['Keep a glass or bottle where you can see it.', 'Log a glass with each meal.'],
  },
];

export const CHALLENGE_BY_ID: Record<string, ChallengeDef> = Object.fromEntries(CHALLENGES.map((c) => [c.id, c]));
