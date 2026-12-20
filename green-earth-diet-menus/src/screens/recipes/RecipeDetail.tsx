import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertTriangle, CalendarPlus, CheckCircle2, FolderPlus, Leaf, Pencil, Refrigerator, Repeat, ShoppingBasket, Trash2 } from 'lucide-react';
import { getIngredient } from '../../content/ingredients';
import { ALLERGEN_SHORT, COLLECTION_LABEL, MEAL_CATEGORY_LABEL, type Recipe } from '../../content/types';
import { getAll } from '../../db/db';
import type { Slot } from '../../db/schema';
import { SLOTS } from '../../db/schema';
import { dayKey, fmtDay } from '../../lib/dates';
import { useLive } from '../../lib/hooks';
import { DIET_TAG_LABEL, recipeFacts, recipeNutrition, roundKcal, scaleMacros, type DietTag } from '../../lib/nutrition';
import { useSettings } from '../../lib/settings';
import { formatAmount, toSystem } from '../../lib/units';
import { inventoryIngredientIds } from '../../lib/suggest';
import { cookedFor, deleteCustomRecipe, getRecipe, markCooked } from '../../services/recipes';
import { logRecipeEaten } from '../../services/tracking';
import { RecipeArt } from '../../components/RecipeArt';
import { AddToGrocerySheet, AddToPlanSheet, CollectionSheet, defaultSlotFor } from '../../components/actions';
import { ConfirmSheet, Empty, FavoriteButton, Loading, MacroSummary, Notice, SelectField, Sheet, Stepper, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

const SHOW_TAGS: DietTag[] = ['vegan', 'vegetarian', 'plant-forward', 'gluten-free', 'dairy-free', 'nut-free', 'high-protein', 'high-fiber', 'quick'];

export default function RecipeDetail() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const settings = useSettings();
  const state = useLive(async () => {
    const [recipe, cooked, inventory] = await Promise.all([getRecipe(id), cookedFor(id), getAll('inventory')]);
    return { recipe, cooked, have: inventoryIngredientIds(inventory) };
  }, [id], ['customRecipes', 'cooked', 'inventory']);
  const [servings, setServings] = useState<number | null>(null);
  const [planOpen, setPlanOpen] = useState(false);
  const [groceryOpen, setGroceryOpen] = useState(false);
  const [cookOpen, setCookOpen] = useState(false);
  const [colOpen, setColOpen] = useState(false);
  const [del, setDel] = useState(false);
  const r = state.value?.recipe;
  const sv = servings ?? r?.servings ?? 1;
  const f = r ? recipeFacts(r) : null;
  const n = r ? recipeNutrition(r) : null;
  const haveIds = useMemo(() => new Set(state.value ? [...state.value.have.keys()] : []), [state.value]);

  if (state.loading && !state.value) return <main className="screen"><Loading /></main>;
  if (!r || !f || !n) return (
    <main className="screen">
      <TopBar title="Recipe" fallback="/recipes" />
      <Empty title="Recipe not found" text="It may have been deleted." action={<Link className="btn" to="/recipes">Browse recipes</Link>} />
    </main>
  );
  const factor = sv / r.servings;

  return (
    <main className="screen">
      <TopBar title="" fallback="/recipes" actions={<><FavoriteButton kind="recipe" refId={r.id} label={r.name} /><button className="icon-btn" aria-label="Add to collection" onClick={() => setColOpen(true)}><FolderPlus size={19} /></button></>} />
      <div className="hero-art"><RecipeArt recipe={r} /></div>
      <div className="row wrap" style={{ gap: 6, marginBottom: 6 }}>
        <span className="tag sky">{MEAL_CATEGORY_LABEL[r.category]}</span>
        <span className="tag grey">{r.cuisine}</span>
        {r.custom && <span className="tag">My recipe</span>}
      </div>
      <h1 className="page-title" style={{ fontSize: '1.55rem' }}>{r.name}</h1>
      <p className="muted">{r.description}</p>
      {state.value!.cooked.length > 0 && (
        <p className="small ok-text row"><CheckCircle2 size={16} /> Cooked {state.value!.cooked.length} time{state.value!.cooked.length === 1 ? '' : 's'}, last on {fmtDay(state.value!.cooked[0].date)}</p>
      )}

      <div className="facts">
        <div><div className="v">{r.prep}′</div><div className="k">Prep</div></div>
        <div><div className="v">{r.cook}′</div><div className="k">Cook</div></div>
        <div><div className="v" style={{ textTransform: 'capitalize' }}>{r.difficulty}</div><div className="k">Difficulty</div></div>
        <div><div className="v">~{roundKcal(n.perServing.kcal)}</div><div className="k">kcal/serving</div></div>
      </div>

      <div className="row wrap" style={{ gap: 6 }}>
        {SHOW_TAGS.filter((t) => f.tags.has(t)).map((t) => <span key={t} className="tag">{DIET_TAG_LABEL[t]}</span>)}
        {r.collections.filter((c) => c !== 'plant-based').map((c) => <span key={c} className="tag grey">{COLLECTION_LABEL[c]}</span>)}
      </div>

      <div className="row-actions">
        <button className="btn" onClick={() => setPlanOpen(true)}><CalendarPlus size={18} /> Plan</button>
        <button className="btn secondary" onClick={() => setGroceryOpen(true)}><ShoppingBasket size={18} /> Shop</button>
        <button className="btn outline" onClick={() => setCookOpen(true)}><CheckCircle2 size={18} /> I cooked this</button>
      </div>

      <section className="section card">
        <div className="row between">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 800 }}>Ingredients</h2>
          <Stepper value={sv} onChange={setServings} min={1} max={24} label="servings" />
        </div>
        <p className="tiny muted" style={{ margin: '4px 0 6px' }}>{sv} serving{sv === 1 ? '' : 's'}{sv !== r.servings ? ` (recipe makes ${r.servings}; quantities scaled)` : ''}</p>
        <ul className="ing-list">
          {r.ingredients.map((l, i) => {
            const ing = getIngredient(l.i);
            const q = toSystem(l.qty * factor, l.unit, settings.units);
            const have = haveIds.has(l.i);
            return (
              <li key={i}>
                <span className="amt">{l.unit === 'pinch' || l.qty === 0 ? 'To taste' : formatAmount(q.qty, q.unit)}</span>
                <span className="grow">
                  {ing ? <Link to={`/explore/ingredients/${ing.id}`} style={{ color: 'inherit', textDecoration: 'none', fontWeight: 600 }}>{ing.name}</Link> : l.i}
                  {l.note && <span className="muted">, {l.note}</span>}
                  {l.optional && <span className="tag grey" style={{ marginLeft: 6 }}>optional</span>}
                  {have && <span className="tag" style={{ marginLeft: 6 }}><Refrigerator size={11} /> in kitchen</span>}
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="section card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 8 }}>Nutrition per serving (estimate)</h2>
        <div className="row between" style={{ marginBottom: 8 }}>
          <span className="muted small">Energy</span>
          <b>~{roundKcal(n.perServing.kcal)} kcal</b>
        </div>
        <MacroSummary m={n.perServing} />
        {sv !== 1 && <p className="small muted" style={{ marginTop: 8 }}>For {sv} servings: ~{roundKcal(scaleMacros(n.perServing, sv).kcal).toLocaleString()} kcal in total.</p>}
        <Notice>Calculated from approximate ingredient data (per 100 g, based on public food-composition references), excluding optional ingredients. Actual values vary with brands, sizes and cooking. Not laboratory-verified.</Notice>
      </section>

      <section className="section card">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 8 }} className="row"><AlertTriangle size={18} color="var(--warning)" /> Allergens</h2>
        {f.allergens.length ? (
          <div className="row wrap" style={{ gap: 6 }}>{f.allergens.map((a) => <span key={a} className="tag red">{ALLERGEN_SHORT[a]}</span>)}</div>
        ) : (
          <p className="small" style={{ margin: 0 }}>No common allergens found in the listed ingredients.</p>
        )}
        {f.optionalAllergens.length > 0 && <p className="small muted" style={{ marginTop: 8 }}>Optional ingredients add: {f.optionalAllergens.map((a) => ALLERGEN_SHORT[a]).join(', ')}.</p>}
        <Notice>Based on recipe ingredients only. Packaged foods can contain other allergens or be made where cross-contact happens. Always read product labels; this app cannot confirm a recipe is safe for an allergy.</Notice>
      </section>

      <section className="section">
        <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 6 }}>Steps</h2>
        <ol className="steps">{r.steps.map((s, i) => <li key={i}><span>{s}</span></li>)}</ol>
      </section>

      <section className="section card">
        <h3 className="bold row" style={{ marginBottom: 6 }}><Refrigerator size={17} /> Storage</h3>
        <p className="small">{r.storage}</p>
        {r.substitutions.length > 0 && (
          <>
            <h3 className="bold row" style={{ margin: '12px 0 6px' }}><Repeat size={17} /> Substitutions</h3>
            <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{r.substitutions.map((s) => <li key={s}>{s}</li>)}</ul>
          </>
        )}
        {r.sustainability && (
          <>
            <h3 className="bold row" style={{ margin: '12px 0 6px' }}><Leaf size={17} /> Sustainability note</h3>
            <p className="small" style={{ margin: 0 }}>{r.sustainability}</p>
          </>
        )}
      </section>

      {r.custom && (
        <div className="row-actions">
          <Link className="btn outline" to={`/recipes/${r.id}/edit`}><Pencil size={16} /> Edit</Link>
          <button className="btn outline danger-text" onClick={() => setDel(true)}><Trash2 size={16} /> Delete</button>
        </div>
      )}

      <AddToPlanSheet open={planOpen} onClose={() => setPlanOpen(false)} recipe={r} initialServings={sv} />
      <AddToGrocerySheet open={groceryOpen} onClose={() => setGroceryOpen(false)} recipe={r} servings={sv} haveIds={haveIds} />
      <CookedSheet open={cookOpen} onClose={() => setCookOpen(false)} recipe={r} servings={sv} slot={defaultSlotFor(r)} />
      <CollectionSheet open={colOpen} onClose={() => setColOpen(false)} kind="recipe" refId={r.id} />
      <ConfirmSheet open={del} title="Delete this recipe?" text="It will be removed from your recipes and favorites. Planned meals that use it will show as removed." confirmLabel="Delete" danger onCancel={() => setDel(false)} onConfirm={async () => { try { await deleteCustomRecipe(r.id); toast('Recipe deleted'); nav('/recipes', { replace: true }); } catch (e) { reportError(e); } }} />
    </main>
  );

}

function CookedSheet({ open, onClose, recipe: r, servings, slot: initialSlot }: { open: boolean; onClose: () => void; recipe: Recipe; servings: number; slot: Slot }) {
const recipeId = r.id;
  const [log, setLog] = useState(true);
  const [eat, setEat] = useState(1);
  const [slot, setSlot] = useState<Slot>(initialSlot);
  return (
    <Sheet open={open} onClose={onClose} title="Nice! You cooked this">
      <p className="muted small">We will note that you cooked {servings} serving{servings === 1 ? '' : 's'} today. This counts toward challenges.</p>
      <label className="row between" style={{ margin: '12px 0' }}>
        <span><span className="bold">Also log what I ate</span><span className="tiny muted" style={{ display: 'block' }}>Adds it to today's nutrition tracker</span></span>
        <span className="switch"><input type="checkbox" checked={log} onChange={(e) => setLog(e.target.checked)} /><span /></span>
      </label>
      {log && (
        <>
          <SelectField label="Meal" value={slot} onChange={setSlot} options={SLOTS.map((s) => ({ value: s.id, label: s.label }))} />
          <div className="row between" style={{ marginBottom: 14 }}>
            <span className="bold small">Servings I ate</span>
            <Stepper value={eat} onChange={setEat} min={0.5} max={6} step={0.5} label="servings eaten" />
          </div>
        </>
      )}
      <button className="btn block" onClick={async () => {
        try {
          await markCooked(recipeId, servings);
          if (log) await logRecipeEaten({ recipe: r, servings: eat, date: dayKey(), slot });
          toast(log ? 'Saved and logged' : 'Marked as cooked');
          onClose();
        } catch (e) { reportError(e); }
      }}>Save</button>
    </Sheet>
  );
}
