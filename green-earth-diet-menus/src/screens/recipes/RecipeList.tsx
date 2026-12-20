import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import { COLLECTION_LABEL, MEAL_CATEGORY_LABEL, type Collection, type MealCategory } from '../../content/types';
import { useAllRecipes, useLive } from '../../lib/hooks';
import { DIET_TAG_LABEL, recipeFacts, recipeNutrition, type DietTag } from '../../lib/nutrition';
import { conflicts } from '../../lib/suggest';
import { getProfile } from '../../services/misc';
import { localPopularity } from '../../services/recipes';
import { RecipeCard } from '../../components/recipe-bits';
import { Empty, Loading, SelectField, Sheet } from '../../components/ui';

type Sort = 'popular' | 'time' | 'kcal' | 'name';
const DIET_FILTERS: DietTag[] = ['vegan', 'vegetarian', 'plant-forward', 'gluten-free', 'dairy-free', 'nut-free', 'egg-free', 'soy-free', 'high-protein', 'high-fiber'];

export default function RecipeList() {
  const recipes = useAllRecipes();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const [sheet, setSheet] = useState(false);
  const cat = (params.get('cat') as MealCategory | null) ?? 'all';
  const col = params.get('col') as Collection | null;
  const diets = (params.get('diet') ?? '').split(',').filter(Boolean) as DietTag[];
  const maxTime = Number(params.get('time')) || 0;
  const sort = (params.get('sort') as Sort) ?? 'popular';
  const mine = params.get('mine') !== '0';
  const own = params.get('own') === '1';
  const extra = useLive(async () => ({ profile: await getProfile(), pop: await localPopularity() }), [], ['kv', 'cooked', 'plannedMeals', 'favorites']);

  const set = (k: string, v: string | null) => {
    const n = new URLSearchParams(params);
    if (v === null || v === '') n.delete(k);
    else n.set(k, v);
    setParams(n, { replace: true });
  };

  const list = useMemo(() => {
    if (!recipes) return [];
    const s = q.trim().toLowerCase();
    const p = extra.value?.profile ?? null;
    const pop = extra.value?.pop ?? {};
    const res = recipes.filter((r) => {
      const f = recipeFacts(r);
      if (cat !== 'all' && r.category !== cat) return false;
      if (col && !r.collections.includes(col)) return false;
      if (own && !r.custom) return false;
      if (maxTime && f.totalTime > maxTime) return false;
      if (diets.some((d) => !f.tags.has(d))) return false;
      if (mine && p && conflicts(r, p).length) return false;
      if (s && !(r.name.toLowerCase().includes(s) || r.description.toLowerCase().includes(s) || r.cuisine.toLowerCase().includes(s) || f.mainIngredients.some((m) => m.toLowerCase().includes(s)))) return false;
      return true;
    });
    const order = new Map(recipes.map((r, i) => [r.id, i]));
    res.sort((a, b) => {
      if (sort === 'time') return recipeFacts(a).totalTime - recipeFacts(b).totalTime;
      if (sort === 'kcal') return recipeNutrition(a).perServing.kcal - recipeNutrition(b).perServing.kcal;
      if (sort === 'name') return a.name.localeCompare(b.name);
      return (pop[b.id] ?? 0) - (pop[a.id] ?? 0) || (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0);
    });
    return res;
  }, [recipes, q, cat, col, maxTime, diets, sort, mine, own, extra.value]);

  const hasPrefs = !!extra.value?.profile && (extra.value.profile.restrictions.length > 0 || extra.value.profile.diets.some((d) => d === 'vegan' || d === 'vegetarian') || extra.value.profile.avoidIngredients.length > 0);
  const activeFilters = diets.length + (maxTime ? 1 : 0) + (col ? 1 : 0);

  return (
    <main className="screen">
      <div className="row between">
        <h1 className="page-title">Recipes</h1>
        <Link to="/recipes/new" className="btn sm secondary"><Plus size={16} /> My recipe</Link>
      </div>
      <div className="row" style={{ gap: 8 }}>
        <div className="search grow" style={{ marginBottom: 0 }}>
          <Search size={18} />
          <input value={q} onChange={(e) => { setQ(e.target.value); set('q', e.target.value); }} placeholder="Search recipes, ingredients, cuisines" aria-label="Search recipes" />
          {q && <button className="icon-btn ghost" aria-label="Clear search" onClick={() => { setQ(''); set('q', null); }}><X size={18} /></button>}
        </div>
        <button className="icon-btn" aria-label={`Filters${activeFilters ? ` (${activeFilters} active)` : ''}`} onClick={() => setSheet(true)} style={activeFilters ? { background: 'var(--primary)', color: 'var(--on-primary)' } : undefined}>
          <SlidersHorizontal size={19} />
        </button>
      </div>
      <div className="chips" style={{ margin: '12px 0' }}>
        {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((c) => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => set('cat', c === 'all' ? null : c)}>
            {c === 'all' ? 'All' : MEAL_CATEGORY_LABEL[c]}
          </button>
        ))}
        <button className={`chip ${own ? 'active' : ''}`} onClick={() => set('own', own ? null : '1')}>My recipes</button>
        {(['plant-based', 'budget', 'one-pot', 'leftovers', 'seasonal'] as Collection[]).map((c) => (
          <button key={c} className={`chip ${col === c ? 'active' : ''}`} onClick={() => set('col', col === c ? null : c)}>{COLLECTION_LABEL[c]}</button>
        ))}
      </div>
      <div className="row between small muted" style={{ marginBottom: 10 }}>
        <span>{list.length} recipe{list.length === 1 ? '' : 's'}{hasPrefs && mine ? ' · matching your preferences' : ''}</span>
        <select className="select" style={{ border: 0, background: 'transparent', fontWeight: 700, color: 'var(--primary)' }} value={sort} onChange={(e) => set('sort', e.target.value)} aria-label="Sort recipes">
          <option value="popular">Most used by you</option>
          <option value="time">Quickest</option>
          <option value="kcal">Lowest calories</option>
          <option value="name">A–Z</option>
        </select>
      </div>
      {!recipes ? (
        <Loading />
      ) : list.length === 0 ? (
        <Empty title="No recipes found" text={own && !recipes.some((r) => r.custom) ? 'You have not created any recipes yet. Tap "My recipe" to add your own.' : 'Try a different search or remove some filters.'} action={<button className="btn outline sm" onClick={() => { setQ(''); setParams(new URLSearchParams(), { replace: true }); }}>Clear all filters</button>} />
      ) : (
        <div className="recipe-grid">{list.map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
      )}
      <p className="tiny muted" style={{ marginTop: 16 }}>"Most used by you" ranks recipes by what you cook, plan and favorite on this device. Nutrition values are estimates.</p>

      <Sheet open={sheet} onClose={() => setSheet(false)} title="Filter recipes">
        <div className="field-label">Dietary preference</div>
        <div className="pill-toggle" style={{ marginBottom: 14 }}>
          {DIET_FILTERS.map((d) => (
            <button key={d} className={diets.includes(d) ? 'on' : ''} aria-pressed={diets.includes(d)} onClick={() => set('diet', (diets.includes(d) ? diets.filter((x) => x !== d) : [...diets, d]).join(','))}>{DIET_TAG_LABEL[d]}</button>
          ))}
        </div>
        <SelectField label="Total time" value={String(maxTime)} onChange={(v) => set('time', v === '0' ? null : v)} options={[{ value: '0', label: 'Any' }, { value: '15', label: '15 min or less' }, { value: '20', label: '20 min or less' }, { value: '30', label: '30 min or less' }, { value: '45', label: '45 min or less' }]} />
        <SelectField label="Collection" value={col ?? ''} onChange={(v) => set('col', v || null)} options={[{ value: '', label: 'Any' }, ...(Object.keys(COLLECTION_LABEL) as Collection[]).map((c) => ({ value: c, label: COLLECTION_LABEL[c] }))]} />
        {hasPrefs && (
          <label className="row between" style={{ marginBottom: 14 }}>
            <span>
              <span className="bold">Match my preferences</span>
              <span className="tiny muted" style={{ display: 'block' }}>Hide recipes that conflict with your restrictions</span>
            </span>
            <span className="switch"><input type="checkbox" checked={mine} onChange={(e) => set('mine', e.target.checked ? null : '0')} /><span /></span>
          </label>
        )}
        <div className="grid-2">
          <button className="btn outline" onClick={() => { const n = new URLSearchParams(params); ['diet', 'time', 'col'].forEach((k) => n.delete(k)); setParams(n, { replace: true }); }}>Reset</button>
          <button className="btn" onClick={() => setSheet(false)}>Show {list.length}</button>
        </div>
      </Sheet>
    </main>
  );
}
