import { useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Plus, Save, Trash2 } from 'lucide-react';
import { getIngredient } from '../../content/ingredients';
import type { Ingredient, Recipe } from '../../content/types';
import type { CalcKind } from '../../db/schema';
import { dayKey, startOfMonth, startOfWeek } from '../../lib/dates';
import { useAllRecipes, useLive, usePersistentState } from '../../lib/hooks';
import { ACTIVITY, estimateDailyEnergy, lineMacros, roundG, roundKcal, scaleMacros, sumMacros, type ActivityLevel } from '../../lib/nutrition';
import { formatWater, money, setSettings, useSettings } from '../../lib/settings';
import { formatAmount, parseNum, tidyUnit, toSystem } from '../../lib/units';
import { addCalcHistory, listCalcHistory } from '../../services/misc';
import { listExpenses, sumAmount } from '../../services/tracking';
import { IngredientInput } from '../../components/actions';
import { RecipePicker } from '../../components/recipe-bits';
import { Empty, MacroSummary, Notice, NumberField, Segmented, SelectField, Stepper, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';
import { CALC_BY_ID } from './Calculators';

export default function CalculatorScreen() {
  const { id = '' } = useParams();
  const def = CALC_BY_ID[id as CalcKind];
  if (!def) return <main className="screen"><TopBar title="Calculator" fallback="/calculators" /><Empty title="Calculator not found" action={<Link className="btn" to="/calculators">All calculators</Link>} /></main>;
  const body: Record<CalcKind, ReactNode> = {
    energy: <EnergyCalc />,
    'recipe-nutrition': <RecipeNutritionCalc />,
    portion: <PortionCalc />,
    'grocery-budget': <BudgetCalc />,
    'meal-cost': <MealCostCalc />,
    water: <WaterCalc />,
  };
  return (
    <main className="screen">
      <TopBar title={def.title} fallback="/calculators" />
      {body[def.id]}
      <History kind={def.id} />
    </main>
  );
}

function History({ kind }: { kind: CalcKind }) {
  const h = useLive(() => listCalcHistory(kind), [kind], ['calcHistory']).value ?? [];
  if (!h.length) return null;
  return (
    <section className="section">
      <div className="section-head"><h2>Saved results</h2><Link to="/calculators">All</Link></div>
      {h.slice(0, 5).map((x) => (
        <div key={x.id} className="list-item"><div className="grow"><div className="title">{x.title}</div><div className="sub">{x.summary}</div></div></div>
      ))}
    </section>
  );
}

async function saveResult(kind: CalcKind, title: string, summary: string) {
  try {
    await addCalcHistory(kind, title, summary);
    toast('Result saved');
  } catch (e) {
    reportError(e);
  }
}

function Formula({ children }: { children: ReactNode }) {
  return (
    <details className="deeper">
      <summary>How this is calculated</summary>
      <div className="formula" style={{ marginTop: 8 }}>{children}</div>
    </details>
  );
}

// ---------------- Energy ----------------
function EnergyCalc() {
  const s = useSettings();
  const [v, setV] = usePersistentState('energy', { sex: 'female' as 'male' | 'female', age: '', height: '', feet: '', inches: '', weight: '', activity: 'light' as ActivityLevel });
  const us = s.units === 'us';
  const age = parseNum(v.age);
  const heightCm = us ? (() => { const f = parseNum(v.feet); const i = parseNum(v.inches) ?? 0; return f === null ? null : (f * 12 + i) * 2.54; })() : parseNum(v.height);
  const w = parseNum(v.weight);
  const weightKg = w === null ? null : us ? w * 0.453592 : w;
  const ok = age !== null && age >= 18 && age <= 100 && heightCm !== null && heightCm >= 120 && heightCm <= 230 && weightKg !== null && weightKg >= 35 && weightKg <= 300;
  const res = ok ? estimateDailyEnergy({ weightKg: weightKg!, heightCm: heightCm!, age: age!, sex: v.sex, activity: v.activity }) : null;
  const set = (patch: Partial<typeof v>) => setV({ ...v, ...patch });
  return (
    <>
      <p className="small muted">An estimate of the energy an adult typically uses in a day. Bodies differ, so treat it as a starting point, not a prescription.</p>
      <div className="field"><span>Equation uses</span>
        <Segmented label="Sex for the equation" value={v.sex} onChange={(x) => set({ sex: x })} options={[{ value: 'female', label: 'Female' }, { value: 'male', label: 'Male' }]} />
        <small className="tiny muted">The published equation has separate constants for male and female bodies.</small>
      </div>
      <NumberField label="Age" value={v.age} onChange={(x) => set({ age: x })} unit="years" min={18} max={100} integer required />
      {us ? (
        <div className="grid-2">
          <NumberField label="Height" value={v.feet} onChange={(x) => set({ feet: x })} unit="ft" min={4} max={7} integer required />
          <NumberField label="and" value={v.inches} onChange={(x) => set({ inches: x })} unit="in" min={0} max={11.9} />
        </div>
      ) : (
        <NumberField label="Height" value={v.height} onChange={(x) => set({ height: x })} unit="cm" min={120} max={230} required />
      )}
      <NumberField label="Weight" value={v.weight} onChange={(x) => set({ weight: x })} unit={us ? 'lb' : 'kg'} min={us ? 77 : 35} max={us ? 660 : 300} required />
      <SelectField label="Activity level" value={v.activity} onChange={(x) => set({ activity: x })} options={(Object.keys(ACTIVITY) as ActivityLevel[]).map((k) => ({ value: k, label: `${ACTIVITY[k].label}: ${ACTIVITY[k].hint}` }))} />
      {res ? (
        <div className="result">
          <div className="small">Estimated daily energy use</div>
          <div className="big">~{res.tdee.toLocaleString()} kcal</div>
          <div className="small">Likely range {res.low.toLocaleString()}–{res.high.toLocaleString()} kcal · resting estimate ~{res.bmr.toLocaleString()} kcal</div>
        </div>
      ) : <p className="small muted">Fill in all fields to see the estimate (adults 18+).</p>}
      {res && (
        <div className="grid-2" style={{ marginTop: 12 }}>
          <button className="btn outline" onClick={() => saveResult('energy', `~${res.tdee.toLocaleString()} kcal/day`, `${v.sex === 'male' ? 'Male' : 'Female'} equation, ${age} y, ${Math.round(heightCm!)} cm, ${Math.round(weightKg!)} kg, ${ACTIVITY[v.activity].label.toLowerCase()}`)}><Save size={16} /> Save result</button>
          <button className="btn" onClick={() => { setSettings({ calorieTarget: res.tdee }); toast('Set as your calorie reference in the Nutrition tracker'); }}>Use as reference</button>
        </div>
      )}
      <Formula>
        {`Resting energy (Mifflin–St Jeor, 1990):
  10 × weight (kg) + 6.25 × height (cm) − 5 × age (y) + s
  s = +5 (male constant) or −161 (female constant)
Daily estimate = resting energy × activity factor
  ${(Object.keys(ACTIVITY) as ActivityLevel[]).map((k) => `${ACTIVITY[k].label}: × ${ACTIVITY[k].factor}`).join('\n  ')}
Rounded to 50 kcal; range shown as ±10%.`}
      </Formula>
      <Notice>Not suitable for children or teens, during pregnancy or breastfeeding, or for people with medical conditions affecting metabolism. It is not a weight-loss plan. For personal advice, speak with a doctor or registered dietitian.</Notice>
    </>
  );
}

// ---------------- Recipe nutrition ----------------
function RecipeNutritionCalc() {
  const s = useSettings();
  const us = s.units === 'us';
  const [rows, setRows] = usePersistentState<{ id: string; name: string; amount: string }[]>('recipe-nutrition.rows', []);
  const [servings, setServings] = usePersistentState('recipe-nutrition.servings', 2);
  const [name, setName] = useState('');
  const [picked, setPicked] = useState<Ingredient | null>(null);
  const [amount, setAmount] = useState('');
  const lines = rows.map((r) => {
    const a = parseNum(r.amount);
    const g = a === null ? 0 : us ? a * 28.3495 : a;
    return { ...r, g, macros: lineMacros({ i: r.id, g }) };
  });
  const total = sumMacros(lines.map((l) => l.macros));
  const per = scaleMacros(total, 1 / servings);
  const amt = parseNum(amount);
  const canAdd = !!picked && amt !== null && amt > 0 && amt <= (us ? 350 : 10000);
  return (
    <>
      <p className="small muted">Add ingredients from the ingredient library with the amount you use. The estimate updates as you go.</p>
      <IngredientInput label="Ingredient" value={name} onChange={(x) => { setName(x); setPicked(null); }} onPick={(i) => { setPicked(i); setName(i.name); }} />
      {name && !picked && <p className="tiny muted" style={{ marginTop: -8 }}>Choose an ingredient from the suggestions so its nutrition data can be used.</p>}
      <div className="row" style={{ alignItems: 'flex-end' }}>
        <div className="grow"><NumberField label="Amount" value={amount} onChange={setAmount} unit={us ? 'oz' : 'g'} min={0.1} max={us ? 350 : 10000} required /></div>
        <button className="btn" style={{ marginBottom: 14 }} disabled={!canAdd} onClick={() => { if (!picked) return; setRows([...rows, { id: picked.id, name: picked.name, amount }]); setName(''); setPicked(null); setAmount(''); }}><Plus size={16} /> Add</button>
      </div>
      {lines.length === 0 ? <p className="small muted">No ingredients yet.</p> : lines.map((l, idx) => (
        <div key={idx} className="list-item">
          <div className="grow"><div className="title">{l.name}</div><div className="sub">{l.amount} {us ? 'oz' : 'g'} · {roundKcal(l.macros.kcal)} kcal</div></div>
          <button className="icon-btn" aria-label={`Remove ${l.name}`} onClick={() => setRows(rows.filter((_, i) => i !== idx))}><Trash2 size={18} /></button>
        </div>
      ))}
      <div className="row between" style={{ margin: '12px 0' }}><span className="bold">Servings</span><Stepper label="servings" value={servings} onChange={setServings} min={1} max={50} /></div>
      {lines.length > 0 && (
        <>
          <div className="result">
            <div className="small">Per serving (estimate)</div>
            <div className="big">~{roundKcal(per.kcal)} kcal</div>
            <div className="result-grid">
              <div><div className="v">{roundG(per.protein)} g</div><div className="k">Protein</div></div>
              <div><div className="v">{roundG(per.carbs)} g</div><div className="k">Carbs</div></div>
              <div><div className="v">{roundG(per.fat)} g</div><div className="k">Fat</div></div>
              <div><div className="v">{roundG(per.fiber)} g</div><div className="k">Fiber</div></div>
            </div>
            <div className="small" style={{ marginTop: 6 }}>Whole recipe: ~{roundKcal(total.kcal)} kcal</div>
          </div>
          <div style={{ marginTop: 10 }}><MacroSummary m={per} /></div>
          <div className="grid-2" style={{ marginTop: 12 }}>
            <button className="btn outline" onClick={() => setRows([])}>Clear</button>
            <button className="btn" onClick={() => saveResult('recipe-nutrition', `${lines.length} ingredients, ${servings} servings`, `~${roundKcal(per.kcal)} kcal · P ${roundG(per.protein)} g · C ${roundG(per.carbs)} g · F ${roundG(per.fat)} g per serving`)}><Save size={16} /> Save result</button>
          </div>
        </>
      )}
      <p className="small" style={{ marginTop: 12 }}>Want to keep it as a recipe with steps? <Link to="/recipes/new">Create a recipe</Link>: the editor has the same calculator built in.</p>
      <Formula>{`For each ingredient: value per 100 g × grams used ÷ 100
Per serving = sum of all ingredients ÷ servings
Ingredient values are approximate (raw weight unless the name says cooked).`}</Formula>
      <Notice>Estimates only. Brands, varieties and cooking methods change real values.</Notice>
    </>
  );
}

// ---------------- Portion scaler ----------------
function PortionCalc() {
  const s = useSettings();
  const recipes = useAllRecipes();
  const [rid, setRid] = usePersistentState('portion.recipe', '');
  const [to, setTo] = usePersistentState('portion.to', 4);
  const [pick, setPick] = useState(false);
  const r: Recipe | undefined = recipes?.find((x) => x.id === rid);
  const f = r ? to / r.servings : 1;
  return (
    <>
      <p className="small muted">Pick a recipe and the number of servings you need. Quantities are scaled for you.</p>
      <button className="btn outline block" onClick={() => setPick(true)}>{r ? `Recipe: ${r.name}` : 'Choose a recipe'}</button>
      {r && (
        <>
          <div className="row between" style={{ margin: '14px 0' }}>
            <span>Original: <b>{r.servings}</b> servings</span>
            <Stepper label="servings needed" value={to} onChange={setTo} min={1} max={50} />
          </div>
          <div className="card">
            <div className="small bold" style={{ marginBottom: 6 }}>Ingredients for {to} serving{to === 1 ? '' : 's'} (× {Math.round(f * 100) / 100})</div>
            <ul className="ing-list">
              {r.ingredients.map((l, i) => {
                const q = toSystem(tidyUnit({ qty: l.qty * f, unit: l.unit }).qty, tidyUnit({ qty: l.qty * f, unit: l.unit }).unit, s.units);
                return <li key={i}><b>{formatAmount(q.qty, q.unit)}</b> {getIngredient(l.i)?.name ?? l.i}{l.optional ? ' (optional)' : ''}</li>;
              })}
            </ul>
          </div>
          <p className="tiny muted">Scaling spices, salt and leavening exactly can be too strong for large batches: add them gradually and taste. Cooking times may need adjusting for bigger pans.</p>
          <div className="grid-2">
            <Link to={`/recipes/${r.id}`} className="btn outline">Open recipe</Link>
            <button className="btn" onClick={() => saveResult('portion', r.name, `Scaled from ${r.servings} to ${to} servings (× ${Math.round(f * 100) / 100})`)}><Save size={16} /> Save</button>
          </div>
        </>
      )}
      <Formula>{`Scale factor = servings needed ÷ original servings
New amount = original amount × scale factor`}</Formula>
      {recipes && <RecipePicker open={pick} onClose={() => setPick(false)} recipes={recipes} onPick={(x) => { setRid(x.id); setPick(false); }} />}
    </>
  );
}

// ---------------- Grocery budget ----------------
function BudgetCalc() {
  const s = useSettings();
  const [v, setV] = usePersistentState('grocery-budget', { amount: '', period: 'week' as 'week' | 'month', people: 1, meals: 3 });
  const spent = useLive(async () => {
    const today = dayKey();
    const from = v.period === 'week' ? startOfWeek(today, s.weekStart) : startOfMonth(today);
    return sumAmount((await listExpenses()).filter((e) => e.date >= from && e.date <= today && !['eating-out', 'other'].includes(e.category)));
  }, [v.period, s.weekStart], ['expenses']).value;
  const amt = parseNum(v.amount);
  const days = v.period === 'week' ? 7 : 30.44;
  const ok = amt !== null && amt > 0 && amt < 1e9;
  const perDay = ok ? amt! / days : 0;
  const perMeal = perDay / v.meals;
  const perPersonMeal = perMeal / v.people;
  const set = (p: Partial<typeof v>) => setV({ ...v, ...p });
  return (
    <>
      <p className="small muted">Enter your own budget. The app never assumes food prices.</p>
      <NumberField label="Grocery budget" value={v.amount} onChange={(x) => set({ amount: x })} unit={s.currency} min={0.01} required />
      <Segmented label="Budget period" value={v.period} onChange={(x) => set({ period: x })} options={[{ value: 'week', label: 'Per week' }, { value: 'month', label: 'Per month' }]} />
      <div className="row between" style={{ marginTop: 14 }}><span>People eating</span><Stepper label="people" value={v.people} onChange={(x) => set({ people: x })} min={1} max={20} /></div>
      <div className="row between" style={{ margin: '10px 0 14px' }}><span>Meals per day at home</span><Stepper label="meals per day" value={v.meals} onChange={(x) => set({ meals: x })} min={1} max={6} /></div>
      {ok && (
        <div className="result">
          <div className="small">Per meal, per person</div>
          <div className="big">{money(perPersonMeal)}</div>
          <div className="result-grid">
            <div><div className="v">{money(perDay)}</div><div className="k">Per day</div></div>
            <div><div className="v">{money(perMeal)}</div><div className="k">Per meal (all)</div></div>
          </div>
          {spent !== undefined && <div className="small" style={{ marginTop: 8 }}>Grocery spending logged this {v.period}: {money(spent)} · left: {money(amt! - spent)}</div>}
        </div>
      )}
      {ok && (
        <div className="grid-2" style={{ marginTop: 12 }}>
          <button className="btn outline" onClick={() => saveResult('grocery-budget', `${money(amt)} per ${v.period}`, `${money(perPersonMeal)} per person-meal · ${v.people} people · ${v.meals} meals/day`)}><Save size={16} /> Save</button>
          <button className="btn" onClick={() => { setSettings(v.period === 'week' ? { budgetWeekly: amt!, budgetPerMeal: Math.round(perMeal * 100) / 100 } : { budgetMonthly: amt!, budgetPerMeal: Math.round(perMeal * 100) / 100 }); toast('Saved to your budget settings'); }}>Use as my budget</button>
        </div>
      )}
      <Formula>{`Per day = budget ÷ ${v.period === 'week' ? '7' : '30.44 (average days in a month)'}
Per meal = per day ÷ meals per day
Per person-meal = per meal ÷ people`}</Formula>
      <p className="small"><Link to="/budget">Open the budget tracker</Link> to log what you spend.</p>
    </>
  );
}

// ---------------- Meal cost ----------------
interface CostRow { name: string; price: string; size: string; used: string }
function MealCostCalc() {
  const s = useSettings();
  const [rows, setRows] = usePersistentState<CostRow[]>('meal-cost.rows', [{ name: '', price: '', size: '', used: '' }]);
  const [servings, setServings] = usePersistentState('meal-cost.servings', 4);
  const [title, setTitle] = usePersistentState('meal-cost.title', '');
  const costs = rows.map((r) => {
    const p = parseNum(r.price), sz = parseNum(r.size), u = parseNum(r.used);
    if (p === null || sz === null || u === null || sz <= 0 || p < 0 || u < 0) return null;
    return (p * u) / sz;
  });
  const total = costs.reduce<number>((a, c) => a + (c ?? 0), 0);
  const valid = costs.filter((c) => c !== null).length;
  const per = total / servings;
  const upd = (i: number, p: Partial<CostRow>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));
  return (
    <>
      <p className="small muted">For each ingredient, enter what you paid for the package, the package size, and how much the dish uses (in the same unit as the package).</p>
      <TextField label="Dish name" value={title} onChange={setTitle} placeholder="e.g. Lentil curry" />
      {rows.map((r, i) => (
        <div key={i} className="card" style={{ marginBottom: 10 }}>
          <div className="row between"><b className="small">Ingredient {i + 1}</b>{rows.length > 1 && <button className="icon-btn" aria-label={`Remove ingredient ${i + 1}`} onClick={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 size={16} /></button>}</div>
          <TextField label="Name" value={r.name} onChange={(x) => upd(i, { name: x })} placeholder="e.g. red lentils" />
          <div className="grid-3" style={{ gap: 8 }}>
            <NumberField label="Price paid" value={r.price} onChange={(x) => upd(i, { price: x })} required />
            <NumberField label="Package size" value={r.size} onChange={(x) => upd(i, { size: x })} min={0.001} required />
            <NumberField label="Amount used" value={r.used} onChange={(x) => upd(i, { used: x })} required />
          </div>
          <div className="small muted">Cost in dish: {costs[i] === null ? '—' : money(costs[i])}</div>
        </div>
      ))}
      <button className="btn outline block" onClick={() => setRows([...rows, { name: '', price: '', size: '', used: '' }])}><Plus size={16} /> Add ingredient</button>
      <div className="row between" style={{ margin: '14px 0' }}><span className="bold">Servings</span><Stepper label="servings" value={servings} onChange={setServings} min={1} max={50} /></div>
      {valid > 0 && (
        <div className="result">
          <div className="small">Cost per serving</div>
          <div className="big">{money(per)}</div>
          <div className="small">Whole dish: {money(total)} · from {valid} ingredient{valid === 1 ? '' : 's'}</div>
          {s.budgetPerMeal ? <div className="small" style={{ marginTop: 6 }}>{per <= s.budgetPerMeal ? 'Within' : 'Above'} your per-meal budget of {money(s.budgetPerMeal)}.</div> : null}
        </div>
      )}
      {valid > 0 && <button className="btn block" style={{ marginTop: 12 }} onClick={() => saveResult('meal-cost', title.trim() || 'Meal cost', `${money(per)} per serving · ${money(total)} total · ${servings} servings`)}><Save size={16} /> Save result</button>}
      <Formula>{`Ingredient cost = price paid × amount used ÷ package size
Per serving = total of ingredient costs ÷ servings`}</Formula>
    </>
  );
}

// ---------------- Water ----------------
function WaterCalc() {
  const s = useSettings();
  const us = s.units === 'us';
  const [v, setV] = usePersistentState('water', { weight: '', minutes: '' });
  const w = parseNum(v.weight);
  const kg = w === null ? null : us ? w * 0.453592 : w;
  const mins = parseNum(v.minutes) ?? 0;
  const ok = kg !== null && kg >= 30 && kg <= 300 && mins >= 0 && mins <= 600;
  const low = ok ? kg! * 30 + (mins / 60) * 400 : 0;
  const high = ok ? kg! * 35 + (mins / 60) * 800 : 0;
  const mid = Math.round((low + high) / 2 / 50) * 50;
  return (
    <>
      <p className="small muted">There is no single amount of water that is right for everyone. This gives a rough starting range for healthy adults that you can adjust to how you feel.</p>
      <NumberField label="Body weight" value={v.weight} onChange={(x) => setV({ ...v, weight: x })} unit={us ? 'lb' : 'kg'} min={us ? 66 : 30} max={us ? 660 : 300} required />
      <NumberField label="Exercise on a typical day" value={v.minutes} onChange={(x) => setV({ ...v, minutes: x })} unit="min" min={0} max={600} />
      {ok && (
        <div className="result">
          <div className="small">Rough daily fluid range</div>
          <div className="big">{formatWater(Math.round(low / 50) * 50)} – {formatWater(Math.round(high / 50) * 50)}</div>
          <div className="small">Includes all drinks. Food such as fruit, vegetables and soup also provides some water.</div>
        </div>
      )}
      {ok && (
        <div className="grid-2" style={{ marginTop: 12 }}>
          <button className="btn outline" onClick={() => saveResult('water', `${formatWater(Math.round(low / 50) * 50)} – ${formatWater(Math.round(high / 50) * 50)}`, `${Math.round(kg!)} kg, ${mins} min exercise`)}><Save size={16} /> Save</button>
          <button className="btn" onClick={() => { setSettings({ waterGoalMl: Math.min(8000, Math.max(250, mid)) }); toast(`Water goal set to ${formatWater(mid)}`); }}>Set {formatWater(mid)} as goal</button>
        </div>
      )}
      <Formula>{`Rule of thumb: 30–35 ml per kg of body weight per day
Exercise: add roughly 400–800 ml per hour of activity
Hot weather, illness with fever, and breastfeeding increase needs.
For comparison, EFSA (2010) suggests adequate total water intakes
(from food and drinks) of about 2.0 L/day for women and 2.5 L/day for men.`}</Formula>
      <Notice>Not medical advice. People with heart, kidney or liver conditions, or anyone told to limit fluids, should follow their clinician's guidance.</Notice>
    </>
  );
}

