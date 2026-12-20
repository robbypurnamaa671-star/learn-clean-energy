import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Flame, Search } from 'lucide-react';
import { MEAL_CATEGORY_LABEL, type MealCategory, type Recipe } from '../content/types';
import { recipeFacts, recipeNutrition, roundKcal } from '../lib/nutrition';
import { RecipeArt } from './RecipeArt';
import { FavoriteButton, Sheet } from './ui';

export function RecipeCard({ recipe, to }: { recipe: Recipe; to?: string }) {
  const n = recipeNutrition(recipe).perServing;
  const f = recipeFacts(recipe);
  return (
    <Link to={to ?? `/recipes/${recipe.id}`} className="recipe-card pressable">
      <div className="art">
        <RecipeArt recipe={recipe} />
      </div>
      <FavoriteButton kind="recipe" refId={recipe.id} label={recipe.name} className="fav" />
      <div className="body">
        <span className="name">{recipe.name}</span>
        <span className="meta">
          <span>{f.totalTime} min</span>
          <span>~{roundKcal(n.kcal)} kcal</span>
        </span>
        <span className="row wrap" style={{ gap: 4 }}>
          {f.tags.has('vegan') ? <span className="tag">Vegan</span> : f.tags.has('vegetarian') ? <span className="tag">Vegetarian</span> : null}
          {recipe.custom && <span className="tag sky">Mine</span>}
        </span>
      </div>
    </Link>
  );
}

/** Compact horizontal card used on the dashboard and in the planner. */
export function MealCard({ recipe, slotLabel, servings, onClick, extra }: { recipe: Recipe; slotLabel?: string; servings?: number; onClick?: () => void; extra?: React.ReactNode }) {
  const n = recipeNutrition(recipe).perServing;
  const f = recipeFacts(recipe);
  const highlights = [f.tags.has('high-protein') && 'High protein', f.tags.has('high-fiber') && 'High fiber', f.tags.has('vegan') ? 'Vegan' : f.tags.has('vegetarian') && 'Vegetarian'].filter(Boolean) as string[];
  const content = (
    <>
      <div className="art">
        <RecipeArt recipe={recipe} />
      </div>
      <div className="body">
        {slotLabel && <span className="slot">{slotLabel}</span>}
        <span className="name">{recipe.name}</span>
        <span className="meta">
          <span>
            <Flame size={13} /> ~{roundKcal(n.kcal)} kcal
          </span>
          <span>
            <Clock size={13} /> {f.totalTime} min
          </span>
          <span>{MEAL_CATEGORY_LABEL[recipe.category]}</span>
          {servings ? <span>{servings} serving{servings === 1 ? '' : 's'}</span> : null}
        </span>
        <span className="ings">{f.mainIngredients.join(' · ')}</span>
        {highlights.length > 0 && (
          <span className="row wrap" style={{ gap: 4 }}>
            {highlights.slice(0, 2).map((h) => (
              <span key={h} className="tag">
                {h}
              </span>
            ))}
          </span>
        )}
        {extra}
      </div>
    </>
  );
  if (onClick)
    return (
      <button className="meal-card pressable" onClick={onClick}>
        {content}
      </button>
    );
  return (
    <Link to={`/recipes/${recipe.id}`} className="meal-card pressable">
      {content}
    </Link>
  );
}

/** Searchable recipe chooser in a bottom sheet. */
export function RecipePicker({ open, onClose, recipes, onPick, category, title = 'Choose a recipe' }: { open: boolean; onClose: () => void; recipes: Recipe[]; onPick: (r: Recipe) => void; category?: MealCategory; title?: string }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<MealCategory | 'all'>(category ?? 'all');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return recipes
      .filter((r) => (cat === 'all' || r.category === cat) && (!s || r.name.toLowerCase().includes(s) || recipeFacts(r).mainIngredients.some((m) => m.toLowerCase().includes(s))))
      .slice(0, 80);
  }, [recipes, q, cat]);
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <div className="search">
        <Search size={18} />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search recipes or ingredients" aria-label="Search recipes" />
      </div>
      <div className="chips" style={{ marginBottom: 10 }}>
        {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((c) => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
            {c === 'all' ? 'All' : MEAL_CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>
      <div className="list-scroll">
        {list.length === 0 && <p className="muted small center">No recipes match.</p>}
        {list.map((r) => (
          <button
            key={r.id}
            className="list-item"
            onClick={() => {
              onPick(r);
              setQ('');
            }}
          >
            <div className="thumb">
              <RecipeArt recipe={r} />
            </div>
            <div className="grow">
              <div className="title">{r.name}</div>
              <div className="sub">
                {MEAL_CATEGORY_LABEL[r.category]} · {recipeFacts(r).totalTime} min · ~{roundKcal(recipeNutrition(r).perServing.kcal)} kcal
              </div>
            </div>
          </button>
        ))}
      </div>
    </Sheet>
  );
}
