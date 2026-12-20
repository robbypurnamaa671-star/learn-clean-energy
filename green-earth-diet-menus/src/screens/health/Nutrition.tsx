import { useState } from 'react';
import { CalendarCheck, ChevronLeft, ChevronRight, Download, Plus, Trash2 } from 'lucide-react';
import type { Recipe } from '../../content/types';
import { getDB } from '../../db/db';
import { SLOTS, SLOT_LABEL, type ConsumedMeal, type CustomFood, type Slot } from '../../db/schema';
import { addDays, dayKey, fmtDay, fmtWeekday, relativeDay } from '../../lib/dates';
import { useAllRecipes, useLive, useRecipeMap } from '../../lib/hooks';
import { macroSplit, roundG, roundKcal, sumMacros, type Macros } from '../../lib/nutrition';
import { useSettings } from '../../lib/settings';
import { parseNum } from '../../lib/units';
import { shareTextFile } from '../../lib/platform';
import { nutritionCsv } from '../../lib/exports';
import { sortMeals } from '../../services/planner';
import { deleteCustomFood, listCustomFoods, logCustomEaten, logRecipeEaten, removeConsumed, saveCustomFood, updateConsumed } from '../../services/tracking';
import { RecipePicker } from '../../components/recipe-bits';
import { BarChart, ConfirmSheet, Loading, MacroSummary, Notice, NumberField, Segmented, SelectField, Sheet, Stepper, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function Nutrition() {
  const s = useSettings();
  const recipes = useRecipeMap();
  const [date, setDate] = useState(dayKey());
  const [add, setAdd] = useState<Slot | null>(null);
  const [edit, setEdit] = useState<ConsumedMeal | null>(null);
  const data = useLive(async () => {
    const db = await getDB();
    const from = addDays(date, -6);
    const [eaten, week, planned] = await Promise.all([
      db.getAllFromIndex('consumed', 'date', date),
      db.getAllFromIndex('consumed', 'date', IDBKeyRange.bound(from, date)),
      db.getAllFromIndex('plannedMeals', 'date', date),
    ]);
    return { eaten: eaten.sort((a, b) => a.createdAt - b.createdAt), week, planned: sortMeals(planned) };
  }, [date], ['consumed', 'plannedMeals']);

  const v = data.value;
  const totals = v ? sumMacros(v.eaten.map((e) => e.macros)) : null;
  const days = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6));
  const loggedIds = new Set(v?.eaten.map((e) => e.plannedMealId).filter(Boolean));
  const notLogged = v && recipes ? v.planned.filter((p) => !loggedIds.has(p.id) && recipes[p.recipeId]) : [];
  const weekTotals = v ? sumMacros(v.week.map((e) => e.macros)) : null;
  const daysLogged = v ? new Set(v.week.map((e) => e.date)).size : 0;

  return (
    <main className="screen">
      <TopBar title="Nutrition tracker" actions={<button className="icon-btn" aria-label="Export nutrition log as CSV" onClick={async () => { try { const r = await shareTextFile('green-earth-nutrition-log.csv', await nutritionCsv(), 'text/csv'); if (r !== 'cancelled') toast('Exported'); } catch (e) { reportError(e); } }}><Download size={19} /></button>} />
      <div className="row between" style={{ marginBottom: 10 }}>
        <button className="icon-btn" aria-label="Previous day" onClick={() => setDate(addDays(date, -1))}><ChevronLeft size={20} /></button>
        <button className="link-btn" onClick={() => setDate(dayKey())}>{relativeDay(date)}{date !== dayKey() ? '' : ''} · {fmtDay(date, { month: 'short', day: 'numeric' })}</button>
        <button className="icon-btn" aria-label="Next day" disabled={date >= dayKey()} onClick={() => setDate(addDays(date, 1))}><ChevronRight size={20} /></button>
      </div>
      {!v || !totals || !recipes ? <Loading /> : (
        <>
          <div className="result">
            <div className="small muted">Eaten (logged) · estimate</div>
            <div className="big">{roundKcal(totals.kcal).toLocaleString()} kcal</div>
            {s.calorieTarget ? <div className="small muted">Your personal reference: {s.calorieTarget.toLocaleString()} kcal</div> : null}
            <div className="result-grid">
              <div><div className="v">{roundG(totals.protein)} g</div><div className="k">Protein</div></div>
              <div><div className="v">{roundG(totals.carbs)} g</div><div className="k">Carbohydrates</div></div>
              <div><div className="v">{roundG(totals.fat)} g</div><div className="k">Fat</div></div>
              {s.trackFiber && <div><div className="v">{roundG(totals.fiber)} g</div><div className="k">Fiber</div></div>}
            </div>
          </div>
          {totals.kcal > 0 && <div style={{ marginTop: 10 }}><MacroSummary m={totals} showFiber={s.trackFiber} /></div>}

          {notLogged.length > 0 && (
            <section className="section card sky">
              <div className="row bold small"><CalendarCheck size={17} /> Planned, not yet logged</div>
              <p className="tiny muted" style={{ margin: '2px 0 8px' }}>Planned meals are never counted automatically. Log them only if you ate them.</p>
              {notLogged.map((p) => (
                <div key={p.id} className="inline-kv">
                  <span>{SLOT_LABEL[p.slot]}: {recipes[p.recipeId].name}</span>
                  <button className="btn sm secondary" onClick={async () => { try { await logRecipeEaten({ recipe: recipes[p.recipeId], servings: 1, date, slot: p.slot, plannedMealId: p.id }); toast('Logged 1 serving'); } catch (e) { reportError(e); } }}>I ate it</button>
                </div>
              ))}
            </section>
          )}

          {SLOTS.map((sl) => {
            const list = v.eaten.filter((e) => e.slot === sl.id);
            const t = sumMacros(list.map((e) => e.macros));
            return (
              <section key={sl.id}>
                <div className="cat-head"><span>{sl.label}</span><span>{list.length ? `${roundKcal(t.kcal)} kcal` : ''}</span></div>
                {list.map((e) => (
                  <button key={e.id} className="list-item" onClick={() => setEdit(e)}>
                    <div className="grow">
                      <div className="title">{e.name}</div>
                      <div className="sub">{e.servingLabel} · P {roundG(e.macros.protein)} g · C {roundG(e.macros.carbs)} g · F {roundG(e.macros.fat)} g{e.notes ? ` · ${e.notes}` : ''}</div>
                    </div>
                    <b>{roundKcal(e.macros.kcal)}</b>
                  </button>
                ))}
                <button className="meal-empty" style={{ marginTop: list.length ? 8 : 0, padding: 8 }} onClick={() => setAdd(sl.id)}><span className="plus" style={{ width: 32, height: 32 }}><Plus size={16} /></span><span className="small">Log {sl.label.toLowerCase()}</span></button>
              </section>
            );
          })}

          <section className="section card">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Last 7 days</h2>
            <BarChart label="Calories logged per day" goal={s.calorieTarget} data={days.map((d) => ({ label: fmtWeekday(d, 'narrow'), title: fmtDay(d), value: roundKcal(sumMacros(v.week.filter((e) => e.date === d).map((e) => e.macros)).kcal) }))} />
            {weekTotals && daysLogged > 0 ? (
              <>
                <p className="small muted" style={{ margin: '8px 0' }}>Average on the {daysLogged} day{daysLogged === 1 ? '' : 's'} with entries: ~{roundKcal(weekTotals.kcal / daysLogged).toLocaleString()} kcal.</p>
                <MacroDistribution m={weekTotals} />
              </>
            ) : <p className="small muted">Log meals to see trends.</p>}
          </section>
          <Notice>All values are estimates from recipe ingredients or what you entered, not verified measurements. This tracker is for general awareness, not medical nutrition therapy. If you have specific health needs, talk to a qualified professional.</Notice>
        </>
      )}
      {add && <AddEntrySheet date={date} slot={add} onClose={() => setAdd(null)} />}
      {edit && <EditEntrySheet entry={edit} onClose={() => setEdit(null)} />}
    </main>
  );
}

function MacroDistribution({ m }: { m: Macros }) {
  const s = macroSplit(m);
  return (
    <div>
      <div className="small bold" style={{ marginBottom: 6 }}>Where the calories came from</div>
      <MacroSummary m={m} />
      <p className="tiny muted" style={{ marginTop: 6 }}>Protein {Math.round(s.protein)}% · Carbohydrates {Math.round(s.carbs)}% · Fat {Math.round(s.fat)}% of energy (protein and carbs ≈ 4 kcal/g, fat ≈ 9 kcal/g).</p>
    </div>
  );
}

function AddEntrySheet({ date, slot: initialSlot, onClose }: { date: string; slot: Slot; onClose: () => void }) {
  const recipes = useAllRecipes();
  const foods = useLive(listCustomFoods, [], ['customFoods']);
  const [mode, setMode] = useState<'recipe' | 'custom' | 'saved'>('recipe');
  const [slot, setSlot] = useState<Slot>(initialSlot);
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [pick, setPick] = useState(false);
  const [servings, setServings] = useState(1);
  const [food, setFood] = useState<CustomFood | null>(null);
  const [delFood, setDelFood] = useState<CustomFood | null>(null);
  return (
    <Sheet open onClose={onClose} title={`Log food · ${fmtDay(date, { month: 'short', day: 'numeric' })}`}>
      <SelectField label="Meal" value={slot} onChange={setSlot} options={SLOTS.map((s) => ({ value: s.id, label: s.label }))} />
      <Segmented label="Entry type" value={mode} onChange={setMode} options={[{ value: 'recipe', label: 'Recipe' }, { value: 'custom', label: 'Custom food' }, { value: 'saved', label: 'My foods' }]} />
      <div style={{ height: 12 }} />
      {mode === 'recipe' && (
        <>
          <button className="btn outline block" onClick={() => setPick(true)}>{recipe ? recipe.name : 'Choose a recipe'}</button>
          {recipe && (
            <div className="row between" style={{ margin: '12px 0' }}>
              <span className="bold small">Servings eaten</span>
              <Stepper value={servings} onChange={setServings} min={0.25} max={10} step={0.25} label="servings eaten" />
            </div>
          )}
          <button className="btn block" style={{ marginTop: 10 }} disabled={!recipe} onClick={async () => { if (!recipe) return; try { await logRecipeEaten({ recipe, servings, date, slot }); toast('Logged'); onClose(); } catch (e) { reportError(e); } }}>Log</button>
          {recipes && <RecipePicker open={pick} onClose={() => setPick(false)} recipes={recipes} onPick={(r) => { setRecipe(r); setPick(false); }} />}
        </>
      )}
      {mode === 'custom' && <CustomFoodForm onDone={async (f, save, portions) => {
        try {
          let customFoodId: string | undefined;
          if (save) customFoodId = (await saveCustomFood({ name: f.name, servingLabel: f.servingLabel, macros: f.macros })).id;
          await logCustomEaten({ ...f, servings: portions, date, slot, customFoodId });
          toast(save ? 'Logged and saved to My foods' : 'Logged');
          onClose();
        } catch (e) { reportError(e); }
      }} />}
      {mode === 'saved' && (
        <>
          {!foods.value?.length ? <p className="small muted">Foods you save while adding a custom entry appear here for quick logging.</p> : foods.value.map((f) => (
            <div key={f.id} className={`check-row ${food?.id === f.id ? 'done' : ''}`} style={{ textDecoration: 'none' }}>
              <button className="label" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0, color: 'var(--text)', textDecoration: 'none' }} onClick={() => setFood(f)} aria-pressed={food?.id === f.id}>
                <span className="bold">{f.name}</span><div className="sub">{f.servingLabel} · {roundKcal(f.macros.kcal)} kcal</div>
              </button>
              <button className="icon-btn ghost" aria-label={`Delete ${f.name}`} onClick={() => setDelFood(f)}><Trash2 size={15} /></button>
            </div>
          ))}
          {food && (
            <div className="row between" style={{ margin: '12px 0' }}>
              <span className="bold small">Portions of "{food.servingLabel}"</span>
              <Stepper value={servings} onChange={setServings} min={0.25} max={20} step={0.25} label="portions" />
            </div>
          )}
          <button className="btn block" style={{ marginTop: 10 }} disabled={!food} onClick={async () => { if (!food) return; try { await logCustomEaten({ name: food.name, servingLabel: servings === 1 ? food.servingLabel : `${servings} × ${food.servingLabel}`, macros: food.macros, servings, date, slot, notes: '', customFoodId: food.id }); toast('Logged'); onClose(); } catch (e) { reportError(e); } }}>Log</button>
          <ConfirmSheet open={!!delFood} title="Delete saved food?" text="Past log entries are kept." confirmLabel="Delete" danger onCancel={() => setDelFood(null)} onConfirm={async () => { if (delFood) await deleteCustomFood(delFood.id).catch(reportError); if (food?.id === delFood?.id) setFood(null); setDelFood(null); }} />
        </>
      )}
    </Sheet>
  );
}

function CustomFoodForm({ onDone }: { onDone: (f: { name: string; servingLabel: string; macros: Macros; notes: string }, save: boolean, portions: number) => void }) {
  const [name, setName] = useState('');
  const [serving, setServing] = useState('1 portion');
  const [kcal, setKcal] = useState('');
  const [p, setP] = useState('');
  const [c, setC] = useState('');
  const [f, setF] = useState('');
  const [fib, setFib] = useState('');
  const [notes, setNotes] = useState('');
  const [save, setSave] = useState(true);
  const vals = [kcal, p, c, f, fib].map((x) => (x.trim() === '' ? 0 : parseNum(x)));
  const valid = name.trim() && kcal.trim() !== '' && vals.every((x) => x !== null && x >= 0 && x <= 20000);
  const [k, pr, cb, ft, fb] = vals as number[];
  const computed = pr * 4 + cb * 4 + ft * 9;
  return (
    <>
      <TextField label="Food name" value={name} onChange={setName} required max={120} placeholder="e.g. Homemade vegetable soup" />
      <TextField label="Serving" value={serving} onChange={setServing} required max={80} placeholder="e.g. 1 bowl, 250 g" />
      <NumberField label="Calories per serving" value={kcal} onChange={setKcal} unit="kcal" required max={20000} />
      <div className="grid-2">
        <NumberField label="Protein" value={p} onChange={setP} unit="g" max={2000} />
        <NumberField label="Carbohydrates" value={c} onChange={setC} unit="g" max={2000} />
        <NumberField label="Fat" value={f} onChange={setF} unit="g" max={2000} />
        <NumberField label="Fiber" value={fib} onChange={setFib} unit="g" max={500} />
      </div>
      {valid && computed > 0 && Math.abs(computed - k) > Math.max(40, k * 0.25) && <p className="small warn-text">The macros add up to about {Math.round(computed)} kcal, which differs from the calories entered. Double-check the label if you can.</p>}
      <TextField label="Notes" value={notes} onChange={setNotes} max={300} />
      <label className="row between" style={{ marginBottom: 12 }}><span className="small bold">Save to My foods for next time</span><span className="switch"><input type="checkbox" checked={save} onChange={(e) => setSave(e.target.checked)} /><span /></span></label>
      <button className="btn block" disabled={!valid} onClick={() => onDone({ name: name.trim(), servingLabel: serving.trim() || '1 portion', macros: { kcal: k, protein: pr, carbs: cb, fat: ft, fiber: fb }, notes: notes.trim() }, save, 1)}>Log</button>
    </>
  );
}

function EditEntrySheet({ entry, onClose }: { entry: ConsumedMeal; onClose: () => void }) {
  const [slot, setSlot] = useState(entry.slot);
  const [notes, setNotes] = useState(entry.notes);
  const [factor, setFactor] = useState(1);
  const [del, setDel] = useState(false);
  return (
    <Sheet open onClose={onClose} title={entry.name}>
      <p className="small muted">{entry.servingLabel} · ~{roundKcal(entry.macros.kcal)} kcal</p>
      <SelectField label="Meal" value={slot} onChange={setSlot} options={SLOTS.map((s) => ({ value: s.id, label: s.label }))} />
      <div className="row between" style={{ marginBottom: 12 }}>
        <span><span className="bold small">Adjust amount</span><span className="tiny muted" style={{ display: 'block' }}>× the current entry</span></span>
        <Stepper value={factor} onChange={setFactor} min={0.25} max={4} step={0.25} label="amount multiplier" />
      </div>
      <TextField label="Notes" value={notes} onChange={setNotes} max={300} />
      <button className="btn block" onClick={async () => {
        try {
          const servings = Math.round(entry.servings * factor * 100) / 100;
          await updateConsumed(entry.id, { slot, notes: notes.trim(), servings, servingLabel: factor === 1 ? entry.servingLabel : `${factor} × ${entry.servingLabel}`, macros: { kcal: entry.macros.kcal * factor, protein: entry.macros.protein * factor, carbs: entry.macros.carbs * factor, fat: entry.macros.fat * factor, fiber: entry.macros.fiber * factor } });
          toast('Updated');
          onClose();
        } catch (e) { reportError(e); }
      }}>Save</button>
      <button className="btn ghost block danger-text" style={{ marginTop: 8 }} onClick={() => setDel(true)}><Trash2 size={15} /> Delete entry</button>
      <ConfirmSheet open={del} title="Delete entry?" text="It will be removed from your log." confirmLabel="Delete" danger onCancel={() => setDel(false)} onConfirm={async () => { await removeConsumed(entry.id).catch(reportError); setDel(false); onClose(); }} />
    </Sheet>
  );
}
