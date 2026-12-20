import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CalendarDays, FolderPlus, Leaf, Plus, Refrigerator, ShoppingBasket, Utensils } from 'lucide-react';
import { getIngredient } from '../../content/ingredients';
import { ALLERGEN_LABEL, INGREDIENT_GROUP_LABEL } from '../../content/types';
import { dayKey } from '../../lib/dates';
import { useAllRecipes } from '../../lib/hooks';
import { REGION_LABEL, seasonsFor, SEASON_LABEL } from '../../lib/seasons';
import { useSettings } from '../../lib/settings';
import { addItems, createGroceryList, listGroceryLists } from '../../services/grocery';
import { saveInventoryItem } from '../../services/tracking';
import { CollectionSheet } from '../../components/actions';
import { RecipeCard } from '../../components/recipe-bits';
import { Empty, FavoriteButton, Notice, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function IngredientDetail() {
  const { id = '' } = useParams();
  const i = getIngredient(id);
  const s = useSettings();
  const recipes = useAllRecipes();
  const [colOpen, setColOpen] = useState(false);
  const uses = useMemo(() => (recipes && i ? recipes.filter((r) => r.ingredients.some((l) => l.i === i.id)) : []), [recipes, i]);

  if (!i) return <main className="screen"><TopBar title="Ingredient" fallback="/explore/ingredients" /><Empty title="Ingredient not found" action={<Link className="btn" to="/explore/ingredients">All ingredients</Link>} /></main>;
  const seasons = seasonsFor(i, s.region);
  const n = i.n;

  const addToGrocery = async () => {
    try {
      const lists = await listGroceryLists();
      const target = lists[0] ?? (await createGroceryList('Groceries'));
      await addItems(target.id, [{ name: i.name, qty: null, unit: 'piece', category: i.grocery, ingredientId: i.id }]);
      toast(`Added to ${target.name}`);
    } catch (e) {
      reportError(e);
    }
  };
  const addToKitchen = async () => {
    try {
      await saveInventoryItem({ name: i.name, ingredientId: i.id, qty: 1, unit: 'piece', location: i.group === 'vegetables' || i.group === 'fruits' || i.group === 'dairy-eggs' || i.group === 'animal-protein' ? 'fridge' : 'pantry', purchaseDate: dayKey(), expiryDate: null, notes: '' });
      toast('Added to your kitchen. Edit the amount there.');
    } catch (e) {
      reportError(e);
    }
  };

  return (
    <main className="screen">
      <TopBar
        title=""
        fallback="/explore/ingredients"
        actions={
          <div className="row" style={{ gap: 4 }}>
            <button className="icon-btn" aria-label="Save to a collection" onClick={() => setColOpen(true)}><FolderPlus size={19} /></button>
            <FavoriteButton kind="ingredient" refId={i.id} label={i.name} />
          </div>
        }
      />
      <div className="row" style={{ gap: 14, marginBottom: 12 }}>
        <span aria-hidden="true" style={{ width: 56, height: 56, borderRadius: 18, background: i.color, border: '1px solid var(--border)', display: 'grid', placeItems: 'center' }}><Leaf size={24} color="#fff" /></span>
        <div>
          <h1 className="page-title" style={{ margin: 0 }}>{i.name}</h1>
          <span className="tag">{INGREDIENT_GROUP_LABEL[i.group]}</span>
        </div>
      </div>
      {i.description && <p>{i.description}</p>}

      <section className="card">
        <div className="small bold" style={{ marginBottom: 6 }}>Approximate nutrition per 100 g</div>
        <div className="grid-3" style={{ gap: 8 }}>
          <div className="stat"><div className="num">{Math.round(n.kcal)}</div><div className="lbl">kcal</div></div>
          <div className="stat"><div className="num">{n.protein}</div><div className="lbl">protein g</div></div>
          <div className="stat"><div className="num">{n.carbs}</div><div className="lbl">carbs g</div></div>
          <div className="stat"><div className="num">{n.fat}</div><div className="lbl">fat g</div></div>
          <div className="stat"><div className="num">{n.fiber}</div><div className="lbl">fiber g</div></div>
        </div>
        <p className="tiny muted" style={{ marginTop: 8 }}>Rounded from common food-composition references (such as USDA FoodData Central). Real values vary by variety and preparation.</p>
        {i.allergens?.length ? <p className="small warn-text" style={{ margin: '6px 0 0' }}>Contains or may contain: {i.allergens.map((a) => ALLERGEN_LABEL[a]).join(', ')}.</p> : null}
      </section>

      {i.uses?.length ? (
        <section className="section">
          <div className="section-head"><h2><Utensils size={17} /> Common uses</h2></div>
          <ul className="small" style={{ margin: 0, paddingLeft: 20 }}>{i.uses.map((u) => <li key={u}>{u}</li>)}</ul>
        </section>
      ) : null}

      {i.storage && (
        <section className="section">
          <div className="section-head"><h2><Refrigerator size={17} /> Storage</h2></div>
          <p className="small" style={{ margin: 0 }}>{i.storage}</p>
        </section>
      )}

      {i.season?.length ? (
        <section className="section">
          <div className="section-head"><h2><CalendarDays size={17} /> Season</h2></div>
          {seasons === null ? (
            <p className="small" style={{ margin: 0 }}>Seasons depend on your local climate. In tropical regions many crops grow most of the year; ask at your local market.</p>
          ) : (
            <div className="chips">{seasons.map((x) => <span key={x} className="tag">{SEASON_LABEL[x]}</span>)}</div>
          )}
          <p className="tiny muted">For: {REGION_LABEL[s.region]}. Change this in Settings. Typical harvest times only; local seasons vary.</p>
        </section>
      ) : null}

      {i.sustain && (
        <div className="callout">
          <div className="callout-title"><Leaf size={16} /> Sustainability note</div>
          <div className="small">{i.sustain}</div>
        </div>
      )}

      <div className="grid-2" style={{ marginTop: 12 }}>
        <button className="btn outline" onClick={addToGrocery}><ShoppingBasket size={16} /> To grocery list</button>
        <button className="btn outline" onClick={addToKitchen}><Plus size={16} /> I have this</button>
      </div>

      <section className="section">
        <div className="section-head"><h2>Recipes with {i.name.toLowerCase()}</h2><span className="small muted">{uses.length}</span></div>
        {!recipes ? null : uses.length === 0 ? <p className="small muted">No recipes in the library use this yet.</p> : (
          <div className="recipe-grid">{uses.slice(0, 12).map((r) => <RecipeCard key={r.id} recipe={r} />)}</div>
        )}
      </section>
      <Notice>Nutrition values are estimates for general information.</Notice>
      <CollectionSheet open={colOpen} onClose={() => setColOpen(false)} kind="ingredient" refId={i.id} />
    </main>
  );
}
