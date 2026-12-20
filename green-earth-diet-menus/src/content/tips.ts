// "Sustainable choice of the day": short, practical, guilt-free suggestions.
export interface Tip {
  title: string;
  text: string;
  /** Optional in-app link. */
  link?: { to: string; label: string };
}

export const TIPS: Tip[] = [
  { title: 'Choose seasonal vegetables', text: 'Pick one vegetable that is in season where you live and build a meal around it. It is often cheaper and tastier.', link: { to: '/explore/ingredients', label: 'Explore ingredients' } },
  { title: 'Try a plant-based protein', text: 'Swap the protein in one familiar meal for beans, lentils or tofu. Chili and bolognese are easy places to start.', link: { to: '/recipes?diet=vegan', label: 'Plant-based recipes' } },
  { title: 'Reduce unnecessary packaging', text: 'Bring a reusable bag and choose loose produce for things you will use in the next few days.' },
  { title: 'Use leftover ingredients creatively', text: 'Soup, fried rice and frittata are made for odds and ends. Check what needs using up first.', link: { to: '/kitchen', label: 'Use before it expires' } },
  { title: 'Plan meals before grocery shopping', text: 'Planning even three dinners and shopping from a list is one of the most effective ways to waste less.', link: { to: '/planner', label: 'Open meal planner' } },
  { title: 'Freeze before it spoils', text: 'Bread, ripe bananas, cooked grains and leftovers freeze well. Label them with the date.' },
  { title: 'Eat the whole vegetable', text: 'Broccoli stalks, herb stems and beet leaves are all edible and delicious when cooked.' },
  { title: 'Cook once, eat twice', text: 'Make a double batch of a soup, curry or grain and enjoy it again later in the week.', link: { to: '/prep', label: 'Plan a prep session' } },
  { title: 'Shop your kitchen first', text: 'Before you buy, check the fridge, freezer and cupboards. You may already have dinner.', link: { to: '/suggestions', label: 'Get meal ideas' } },
  { title: 'Make friends with frozen produce', text: 'Frozen vegetables and fruit are nutritious, affordable and let you use exactly what you need.' },
  { title: 'Add one more plant', text: 'Toss an extra vegetable, a handful of seeds or some beans into a meal you already enjoy.' },
  { title: 'Understand date labels', text: '"Best before" is about quality; "use by" is about safety. Inspect best-before foods before throwing them away.', link: { to: '/learn/date-labels', label: 'Read more' } },
  { title: 'Bring a refillable bottle', text: 'Carrying your own water bottle cuts single-use plastic and makes it easier to drink regularly.' },
  { title: 'Try a legume you have not had', text: 'Red lentils cook in under 20 minutes with no soaking. Try them in a simple dal.', link: { to: '/recipes/red-lentil-curry', label: 'Red lentil dal' } },
  { title: 'Store herbs like flowers', text: 'Stand fresh herbs in a glass of water to keep them fresh for days longer.' },
  { title: 'Batch-cook grains', text: 'Cook a big pot of rice, quinoa or barley, cool it quickly, and freeze portions for fast meals.' },
];

export function tipOfDay(date = new Date()): Tip {
  const start = new Date(date.getFullYear(), 0, 0).getTime();
  const day = Math.floor((date.getTime() - start) / 86400000);
  return TIPS[day % TIPS.length];
}
