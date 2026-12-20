import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, Sparkles } from 'lucide-react';
import { MEAL_CATEGORY_LABEL, type MealCategory, type Recipe } from '../../content/types';
import { getAll } from '../../db/db';
import { useAllRecipes, useLive } from '../../lib/hooks';
import { useSettings } from '../../lib/settings';
import { suggestMeals } from '../../lib/suggest';
import { getProfile } from '../../services/misc';
import { MealCard } from '../../components/recipe-bits';
import { AddToPlanSheet } from '../../components/actions';
import { Empty, Loading, Notice, TopBar } from '../../components/ui';

export default function Suggestions() {
  const settings = useSettings();
  const recipes = useAllRecipes();
  const [cat, setCat] = useState<MealCategory | 'any'>('any');
  const [time, setTime] = useState<number | null>(null);
  const [budget, setBudget] = useState(false);
  const [plan, setPlan] = useState<Recipe | null>(null);
  const data = useLive(async () => {
    const [profile, inventory, favs] = await Promise.all([getProfile(), getAll('inventory'), getAll('favorites')]);
    return { profile, inventory, favorites: new Set(favs.filter((f) => f.kind === 'recipe').map((f) => f.refId)) };
  }, [], ['inventory', 'favorites', 'kv']);
  const list = useMemo(() => {
    if (!recipes || !data.value) return [];
    return suggestMeals(recipes, { ...data.value, category: cat, maxMinutes: time, budgetOnly: budget, warnDays: settings.expiryWarnDays }).slice(0, 12);
  }, [recipes, data.value, cat, time, budget, settings.expiryWarnDays]);

  return (
    <main className="screen">
      <TopBar title="Meal suggestions" />
      <p className="muted small">Ideas picked on this device from your kitchen inventory, preferences, favorites and the filters below. They are general suggestions, not personalized medical or dietary advice.</p>
      <div className="chips" style={{ marginBottom: 8 }}>
        {(['any', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((c) => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>{c === 'any' ? 'Any meal' : MEAL_CATEGORY_LABEL[c]}</button>
        ))}
      </div>
      <div className="chips" style={{ marginBottom: 14 }}>
        {[null, 15, 30, 45].map((t) => (
          <button key={String(t)} className={`chip ${time === t ? 'active' : ''}`} onClick={() => setTime(t)}>{t ? `≤ ${t} min` : 'Any time'}</button>
        ))}
        <button className={`chip ${budget ? 'active' : ''}`} onClick={() => setBudget(!budget)} aria-pressed={budget}>Budget-friendly</button>
      </div>
      {data.value && data.value.inventory.length === 0 && (
        <div className="card sky" style={{ marginBottom: 12 }}>
          <div className="small"><b>Tip:</b> add what is in your fridge and pantry to the <Link to="/kitchen">Kitchen inventory</Link> to get suggestions that use it up.</div>
        </div>
      )}
      {!recipes || !data.value ? (
        <Loading />
      ) : list.length === 0 ? (
        <Empty icon={<Sparkles size={28} />} title="No matching recipes" text="Try removing a filter. Your dietary restrictions from Preferences are always applied." />
      ) : (
        list.map((s) => (
          <MealCard
            key={s.recipe.id}
            recipe={s.recipe}
            extra={
              <>
                <ul className="small" style={{ margin: '4px 0 0', paddingLeft: 18, color: 'var(--text-2)' }}>
                  {s.reasons.slice(0, 3).map((r) => <li key={r}>{r}</li>)}
                </ul>
                <span className="row" style={{ marginTop: 6 }}>
                  <span
                    role="button"
                    tabIndex={0}
                    className="btn sm secondary"
                    onClick={(e) => { e.preventDefault(); e.stopPropagation(); setPlan(s.recipe); }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); setPlan(s.recipe); } }}
                  >
                    <CalendarPlus size={15} /> Plan it
                  </span>
                </span>
              </>
            }
          />
        ))
      )}
      <Notice>Suggestions respect the restrictions set in your Preferences, based on recipe ingredients. Always check product labels for allergens.</Notice>
      {plan && <AddToPlanSheet open={!!plan} onClose={() => setPlan(null)} recipe={plan} />}
    </main>
  );
}
