// Create or edit your own recipe. Doubles as the Recipe Nutrition Calculator: nutrition is
// estimated live from the ingredient library as you add ingredients.
import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { getIngredient, INGREDIENTS } from '../../content/ingredients';
import { COLLECTION_LABEL, MEAL_CATEGORY_LABEL, type ArtKind, type Collection, type Difficulty, type MealCategory, type Recipe, type Unit } from '../../content/types';
import { recipeNutrition, roundKcal } from '../../lib/nutrition';
import { convert, parseNum, UNIT_PICK_LABEL, UNITS } from '../../lib/units';
import { getRecipe, saveCustomRecipe } from '../../services/recipes';
import { addCalcHistory } from '../../services/misc';
import { IngredientInput } from '../../components/actions';
import { Loading, MacroSummary, Notice, NumberField, PillToggle, SelectField, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

interface Row {
  key: string;
  name: string;
  i: string;
  qty: string;
  unit: Unit;
  g: string;
  note: string;
}
const newRow = (): Row => ({ key: Math.random().toString(36).slice(2), name: '', i: '', qty: '', unit: 'g', g: '', note: '' });

/** Weight in grams when the unit makes that unambiguous (liquids assumed ~1 g/ml). */
function autoGrams(qty: number, unit: Unit): number | null {
  const g = convert(qty, unit, 'g');
  if (g !== null) return g;
  const ml = convert(qty, unit, 'ml');
  return ml;
}

const ART: Record<MealCategory, ArtKind> = { breakfast: 'bowl', lunch: 'bowl', dinner: 'plate', snack: 'snack' };

export default function RecipeEditor() {
  const { id } = useParams();
  const nav = useNavigate();
  const [loaded, setLoaded] = useState(!id);
  const [orig, setOrig] = useState<Recipe | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<MealCategory>('dinner');
  const [cuisine, setCuisine] = useState('');
  const [servings, setServings] = useState('2');
  const [prep, setPrep] = useState('10');
  const [cook, setCook] = useState('20');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [rows, setRows] = useState<Row[]>([newRow()]);
  const [steps, setSteps] = useState('');
  const [storage, setStorage] = useState('');
  const [subs, setSubs] = useState('');
  const [sustain, setSustain] = useState('');
  const [collections, setCollections] = useState<Collection[]>([]);
  const [tried, setTried] = useState(false);

  useEffect(() => {
    if (!id) return;
    getRecipe(id).then((r) => {
      if (r && r.custom) {
        setOrig(r);
        setName(r.name);
        setDescription(r.description);
        setCategory(r.category);
        setCuisine(r.cuisine);
        setServings(String(r.servings));
        setPrep(String(r.prep));
        setCook(String(r.cook));
        setDifficulty(r.difficulty);
        setRows(r.ingredients.map((l) => ({ key: Math.random().toString(36).slice(2), name: getIngredient(l.i)?.name ?? l.i, i: l.i, qty: String(l.qty), unit: l.unit, g: String(l.g), note: l.note ?? '' })));
        setSteps(r.steps.join('\n'));
        setStorage(r.storage);
        setSubs(r.substitutions.join('\n'));
        setSustain(r.sustainability);
        setCollections(r.collections);
      }
      setLoaded(true);
    }, reportError);
  }, [id]);

  const parsed = useMemo(() => rows.map((r) => {
    const qty = parseNum(r.qty);
    const ing = r.i ? getIngredient(r.i) : INGREDIENTS.find((x) => x.name.toLowerCase() === r.name.trim().toLowerCase());
    const auto = qty !== null ? autoGrams(qty, r.unit) : null;
    const g = auto ?? parseNum(r.g);
    return { row: r, qty, ing, g, auto };
  }), [rows]);

  const sv = parseNum(servings);
  const draft: Recipe = {
    id: orig?.id ?? 'draft', name: name.trim() || 'My recipe', description: description.trim(), category, collections, cuisine: cuisine.trim() || 'Home', prep: parseNum(prep) ?? 0, cook: parseNum(cook) ?? 0, difficulty,
    servings: sv && sv >= 1 ? Math.round(sv) : 1,
    ingredients: parsed.filter((p) => p.ing && p.qty !== null && p.qty > 0 && p.g !== null && p.g >= 0).map((p) => ({ i: p.ing!.id, qty: p.qty!, unit: p.row.unit, g: Math.round(p.g! * 10) / 10, ...(p.row.note.trim() ? { note: p.row.note.trim() } : {}) })),
    steps: steps.split('\n').map((s) => s.trim()).filter(Boolean), storage: storage.trim(), substitutions: subs.split('\n').map((s) => s.trim()).filter(Boolean), sustainability: sustain.trim(), art: orig?.art ?? ART[category], custom: true,
  };
  const nutrition = recipeNutrition({ ...draft });

  const errors: string[] = [];
  if (!name.trim()) errors.push('Give your recipe a name.');
  if (!(sv && sv >= 1 && sv <= 50 && Number.isInteger(sv))) errors.push('Servings must be a whole number from 1 to 50.');
  if (!draft.ingredients.length) errors.push('Add at least one ingredient from the library with a quantity.');
  parsed.forEach((p, i) => {
    if (!p.row.name.trim() && !p.row.qty.trim()) return;
    if (!p.ing) errors.push(`Ingredient ${i + 1}: choose an ingredient from the suggestions so we can estimate nutrition.`);
    else if (p.qty === null || p.qty <= 0) errors.push(`Ingredient ${i + 1}: enter a quantity above 0.`);
    else if (p.g === null || p.g < 0) errors.push(`Ingredient ${i + 1}: enter its weight in grams.`);
  });
  if (!draft.steps.length) errors.push('Add at least one step.');

  const save = async () => {
    setTried(true);
    if (errors.length) return;
    try {
      const saved = await saveCustomRecipe({ ...draft, id: orig?.id, createdAt: (orig as { createdAt?: number } | null)?.createdAt });
      await addCalcHistory('recipe-nutrition', saved.name, `~${roundKcal(nutrition.perServing.kcal)} kcal per serving · ${draft.servings} servings`);
      toast(orig ? 'Recipe updated' : 'Recipe saved');
      nav(`/recipes/${saved.id}`, { replace: true });
    } catch (e) {
      reportError(e);
    }
  };

  const update = (key: string, patch: Partial<Row>) => setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  if (!loaded) return <main className="screen"><Loading /></main>;
  return (
    <main className="screen">
      <TopBar title={orig ? 'Edit recipe' : 'New recipe'} fallback="/recipes" />
      <p className="small muted">Build your own recipe. Nutrition is estimated live from the ingredient library.</p>
      <TextField label="Recipe name" value={name} onChange={setName} required max={120} error={tried && !name.trim() ? 'Required' : undefined} />
      <TextField label="Short description" value={description} onChange={setDescription} multiline max={500} />
      <div className="grid-2">
        <SelectField label="Meal" value={category} onChange={setCategory} options={(Object.keys(MEAL_CATEGORY_LABEL) as MealCategory[]).map((c) => ({ value: c, label: MEAL_CATEGORY_LABEL[c] }))} />
        <SelectField label="Difficulty" value={difficulty} onChange={setDifficulty} options={[{ value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'involved', label: 'Involved' }]} />
      </div>
      <div className="grid-3">
        <NumberField label="Servings" value={servings} onChange={setServings} min={1} max={50} integer required />
        <NumberField label="Prep" value={prep} onChange={setPrep} unit="min" min={0} max={1440} required />
        <NumberField label="Cook" value={cook} onChange={setCook} unit="min" min={0} max={1440} required />
      </div>
      <TextField label="Cuisine" value={cuisine} onChange={setCuisine} max={60} placeholder="e.g. Home, Italian" />

      <h2 className="section-head" style={{ marginTop: 18 }}><span style={{ fontWeight: 800 }}>Ingredients</span></h2>
      {rows.map((r, idx) => {
        const p = parsed[idx];
        return (
          <div key={r.key} className="card" style={{ marginBottom: 10, padding: 12 }}>
            <div className="row between"><span className="small bold muted">Ingredient {idx + 1}</span>
              <button className="icon-btn ghost" aria-label={`Remove ingredient ${idx + 1}`} onClick={() => setRows((rs) => (rs.length > 1 ? rs.filter((x) => x.key !== r.key) : [newRow()]))}><Trash2 size={17} /></button>
            </div>
            <IngredientInput label="Ingredient" value={r.name} onChange={(v) => update(r.key, { name: v, i: '' })} onPick={(ing) => update(r.key, { name: ing.name, i: ing.id })} required />
            <div className="grid-3">
              <NumberField label="Qty" value={r.qty} onChange={(v) => update(r.key, { qty: v })} min={0} required />
              <SelectField label="Unit" value={r.unit} onChange={(v) => update(r.key, { unit: v })} options={UNITS.map((u) => ({ value: u, label: UNIT_PICK_LABEL[u] }))} />
              {p.auto !== null ? (
                <div className="field"><span className="field-label">Grams</span><div className="input" style={{ display: 'flex', alignItems: 'center', background: 'var(--surface-2)' }}>{Math.round(p.auto)}</div></div>
              ) : (
                <NumberField label="Grams" value={r.g} onChange={(v) => update(r.key, { g: v })} min={0} max={100000} required />
              )}
            </div>
            {p.auto === null && <p className="tiny muted" style={{ marginTop: -8 }}>Enter the approximate weight of this amount so nutrition can be estimated (for example, 1 medium onion ≈ 110 g).</p>}
            <TextField label="Note" value={r.note} onChange={(v) => update(r.key, { note: v })} max={120} placeholder="e.g. chopped" />
            {p.ing && p.g !== null && p.qty ? <p className="tiny muted" style={{ margin: 0 }}>≈ {roundKcal((p.ing.n.kcal * p.g) / 100)} kcal</p> : null}
          </div>
        );
      })}
      <button className="btn outline block" onClick={() => setRows((rs) => [...rs, newRow()])}><Plus size={16} /> Add ingredient</button>

      <div className="result" style={{ marginTop: 16 }}>
        <div className="small muted">Estimated per serving ({draft.servings})</div>
        <div className="big">~{roundKcal(nutrition.perServing.kcal)} kcal</div>
        <div className="result-grid">
          <div><div className="v">~{roundKcal(nutrition.total.kcal).toLocaleString()} kcal</div><div className="k">Whole recipe</div></div>
          <div><div className="v">{Math.round(nutrition.perServing.protein)} g</div><div className="k">Protein / serving</div></div>
          <div><div className="v">{Math.round(nutrition.perServing.carbs)} g</div><div className="k">Carbs / serving</div></div>
          <div><div className="v">{Math.round(nutrition.perServing.fat)} g · {Math.round(nutrition.perServing.fiber)} g</div><div className="k">Fat · Fiber / serving</div></div>
        </div>
      </div>
      <div style={{ marginTop: 10 }}><MacroSummary m={nutrition.perServing} /></div>
      <Notice>Formula: for each ingredient, nutrients per 100 g × grams ÷ 100, summed, then divided by servings. Liquids are treated as about 1 g per ml. Values are approximate.</Notice>

      <h2 className="section-head" style={{ marginTop: 18 }}><span style={{ fontWeight: 800 }}>Method & notes</span></h2>
      <TextField label="Steps (one per line)" value={steps} onChange={setSteps} multiline max={8000} required />
      <TextField label="Storage tips" value={storage} onChange={setStorage} multiline max={1000} />
      <TextField label="Substitutions (one per line)" value={subs} onChange={setSubs} multiline max={2000} />
      <TextField label="Sustainability note" value={sustain} onChange={setSustain} multiline max={1000} />
      <div className="field-label">Collections</div>
      <PillToggle label="Collections" options={(Object.keys(COLLECTION_LABEL) as Collection[]).map((c) => ({ value: c, label: COLLECTION_LABEL[c] }))} value={collections} onChange={setCollections} />

      {tried && errors.length > 0 && (
        <div className="callout amber" role="alert" style={{ marginTop: 16 }}>
          <div className="callout-title">Please fix:</div>
          <ul className="small" style={{ margin: 0, paddingLeft: 18 }}>{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
      <div className="sticky-actions">
        <button className="btn block" onClick={save}>{orig ? 'Save changes' : 'Save recipe'}</button>
      </div>
    </main>
  );
}
