import { Leaf, Lock, Scale, WifiOff } from 'lucide-react';
import { TopBar } from '../../components/ui';
import { BUILTIN_RECIPES } from '../../content/recipes';
import { ARTICLES } from '../../content/articles';
import { INGREDIENTS } from '../../content/ingredients';

export const APP_VERSION = '1.0.0';

export default function About() {
  return (
    <main className="screen">
      <TopBar title="About" fallback="/profile" />
      <div className="card center">
        <Leaf size={36} color="var(--primary)" />
        <h2 style={{ marginTop: 8 }}>Green Earth Diet Menus</h2>
        <p className="muted small" style={{ margin: 0 }}>Version {APP_VERSION} · {BUILTIN_RECIPES.length} recipes · {ARTICLES.length} articles · {INGREDIENTS.length - 1} ingredients</p>
      </div>
      <article className="article">
        <p style={{ marginTop: 16 }}>A personal companion for planning healthy, affordable, lower-impact meals: plan your week, shop with a list, use what you already have, and waste less.</p>
        <h2><WifiOff size={18} style={{ verticalAlign: '-3px' }} /> Works offline</h2>
        <p>Recipes, articles, ingredient information, illustrations and every tool are built into the app. No internet connection is needed.</p>
        <h2><Lock size={18} style={{ verticalAlign: '-3px' }} /> Private by design</h2>
        <ul>
          <li>No account, login or cloud service.</li>
          <li>No advertising, analytics or tracking.</li>
          <li>Your data is stored only on this device. Use Backup &amp; export to keep a copy.</li>
          <li>The only optional permission is notifications, asked for only if you turn on a reminder.</li>
        </ul>
        <h2><Scale size={18} style={{ verticalAlign: '-3px' }} /> About the numbers</h2>
        <ul>
          <li>Nutrition values are estimates calculated from approximate ingredient data per 100 g, rounded from common food-composition references such as USDA FoodData Central. Real values vary by brand, variety and preparation.</li>
          <li>Allergen and diet labels come from recipe ingredients. Always check product labels for allergens and cross-contact.</li>
          <li>Prices and savings are never assumed: costs come only from what you enter.</li>
          <li>Seasonal information is typical for the climate region you choose in Settings.</li>
          <li>Environmental information is general and avoids precise claims, because impacts depend on how and where food is produced.</li>
        </ul>
        <h2>Not medical advice</h2>
        <p>This app supports everyday meal planning and general healthy eating. It does not diagnose, treat or manage any medical condition, and its estimates are not a substitute for advice from a doctor or registered dietitian, especially during pregnancy, for children, or with conditions such as diabetes, kidney disease or eating disorders.</p>
      </article>
    </main>
  );
}
