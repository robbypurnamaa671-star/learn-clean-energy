import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Copy, LayoutTemplate, MoreVertical, Plus, ShoppingBasket, Trash2 } from 'lucide-react';
import type { Recipe } from '../../content/types';
import { getAll, getDB } from '../../db/db';
import { SLOTS, SLOT_LABEL, type PlannedMeal, type Slot } from '../../db/schema';
import { addDays, addMonths, dayKey, daysInMonth, fmtDay, fmtMonth, fmtWeekday, parseDay, startOfMonth, startOfWeek, weekDays } from '../../lib/dates';
import { useLive, useRecipeMap } from '../../lib/hooks';
import { roundKcal, sumMacros, scaleMacros } from '../../lib/nutrition';
import { useSettings } from '../../lib/settings';
import { inventoryIngredientIds } from '../../lib/suggest';
import { addPlannedMeal, clearDay, copyDay, dayTotals, duplicatePlannedMeal, mealsBetween, plannedMacros, removePlannedMeal, saveTemplateFromRange, updatePlannedMeal } from '../../services/planner';
import { addItems, createGroceryList, itemsFromPlan, listGroceryLists } from '../../services/grocery';
import { logRecipeEaten } from '../../services/tracking';
import { MealCard, RecipePicker } from '../../components/recipe-bits';
import { BarChart, ConfirmSheet, DateField, Loading, MacroSummary, Notice, Segmented, SelectField, Sheet, Stepper, TextField } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

type View = 'day' | 'week' | 'month';

export default function Planner() {
  const settings = useSettings();
  const recipes = useRecipeMap();
  const [params, setParams] = useSearchParams();
  const view = (params.get('view') as View) ?? 'day';
  const date = params.get('date') ?? dayKey();
  const setView = (v: View) => setParams((p) => { const n = new URLSearchParams(p); n.set('view', v); return n; }, { replace: true });
  const setDate = (d: string, v?: View) => setParams((p) => { const n = new URLSearchParams(p); n.set('date', d); if (v) n.set('view', v); return n; }, { replace: true });
  const weekStart = startOfWeek(date, settings.weekStart);
  const range = view === 'month' ? [startOfMonth(date), addDays(startOfMonth(date), daysInMonth(date) - 1)] : [weekStart, addDays(weekStart, 6)];
  const meals = useLive(() => mealsBetween(range[0], range[1]), [range[0], range[1]], ['plannedMeals']);
  const [groceryOpen, setGroceryOpen] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);

  return (
    <main className="screen">
      <div className="row between">
        <h1 className="page-title">Meal planner</h1>
        <Link to="/planner/templates" className="btn sm secondary"><LayoutTemplate size={16} /> Templates</Link>
      </div>
      <Segmented label="Planner view" value={view} onChange={setView} options={[{ value: 'day', label: 'Day' }, { value: 'week', label: 'Week' }, { value: 'month', label: 'Month' }]} />
      <div style={{ height: 12 }} />
      {!recipes || !meals.value ? (
        <Loading />
      ) : view === 'day' ? (
        <DayView date={date} setDate={setDate} weekStart={weekStart} weekMeals={meals.value} recipes={recipes} onGrocery={() => setGroceryOpen(true)} />
      ) : view === 'week' ? (
        <WeekView weekStart={weekStart} meals={meals.value} recipes={recipes} setDate={setDate} onGrocery={() => setGroceryOpen(true)} onTemplate={() => setTemplateOpen(true)} />
      ) : (
        <MonthView date={date} meals={meals.value} recipes={recipes} setDate={setDate} weekStart={settings.weekStart} />
      )}
      {recipes && (
        <GenerateGrocerySheet open={groceryOpen} onClose={() => setGroceryOpen(false)} recipes={recipes} initialFrom={view === 'day' ? date : weekStart} initialTo={view === 'day' ? date : addDays(weekStart, 6)} />
      )}
      <SaveTemplateSheet open={templateOpen} onClose={() => setTemplateOpen(false)} from={weekStart} days={7} />
    </main>
  );
}

// ---------------------------------------------------------------- Day
function DayView({ date, setDate, weekStart, weekMeals, recipes, onGrocery }: { date: string; setDate: (d: string) => void; weekStart: string; weekMeals: PlannedMeal[]; recipes: Record<string, Recipe>; onGrocery: () => void }) {
  const today = dayKey();
  const days = weekDays(weekStart);
  const meals = weekMeals.filter((m) => m.date === date);
  const [pick, setPick] = useState<{ slot: Slot; replace?: PlannedMeal } | null>(null);
  const [menu, setMenu] = useState<PlannedMeal | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [templateOpen, setTemplateOpen] = useState(false);
  const totals = dayTotals(meals, recipes);
  const all = useMemo(() => Object.values(recipes), [recipes]);

  return (
    <>
      <div className="row between" style={{ marginBottom: 8 }}>
        <button className="icon-btn" aria-label="Previous week" onClick={() => setDate(addDays(date, -7))}><ChevronLeft size={20} /></button>
        <button className="link-btn" onClick={() => setDate(today)}>{fmtDay(date, { month: 'long', year: 'numeric' })}{date !== today ? ' · Today' : ''}</button>
        <button className="icon-btn" aria-label="Next week" onClick={() => setDate(addDays(date, 7))}><ChevronRight size={20} /></button>
      </div>
      <div className="week-strip" role="tablist" aria-label="Choose a day">
        {days.map((d) => {
          const count = weekMeals.filter((m) => m.date === d).length;
          return (
            <button key={d} role="tab" aria-selected={d === date} className={`${d === date ? 'active' : ''} ${d === today ? 'today' : ''}`} onClick={() => setDate(d)} aria-label={`${fmtDay(d, { weekday: 'long', month: 'long', day: 'numeric' })}, ${count} meals`}>
              <span className="wd">{fmtWeekday(d, 'short')}</span>
              <span className="dn">{parseDay(d).getDate()}</span>
              <span className="dots">{Array.from({ length: Math.min(4, count) }, (_, i) => <i key={i} />)}</span>
            </button>
          );
        })}
      </div>
      <h2 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: 8 }}>{fmtDay(date, { weekday: 'long', month: 'long', day: 'numeric' })}</h2>
      {SLOTS.map((s) => {
        const list = meals.filter((m) => m.slot === s.id);
        return (
          <div key={s.id} style={{ marginBottom: 12 }}>
            <div className="cat-head" style={{ margin: '6px 0' }}><span>{s.label}</span>
              {list.length > 0 && <button className="link-btn tiny" onClick={() => setPick({ slot: s.id })}><Plus size={13} /> Add</button>}
            </div>
            {list.length === 0 ? (
              <button className="meal-empty" onClick={() => setPick({ slot: s.id })}>
                <span className="plus"><Plus size={20} /></span>
                <span className="small">Add {s.label.toLowerCase()}</span>
              </button>
            ) : (
              list.map((m) => {
                const r = recipes[m.recipeId];
                return r ? (
                  <div key={m.id} style={{ position: 'relative' }}>
                    <MealCard recipe={r} servings={m.servings} onClick={() => setMenu(m)} extra={m.note ? <span className="tiny muted">Note: {m.note}</span> : undefined} />
                    <span style={{ position: 'absolute', right: 10, top: 10, pointerEvents: 'none', color: 'var(--text-3)' }}><MoreVertical size={18} /></span>
                  </div>
                ) : (
                  <button key={m.id} className="meal-empty" onClick={() => setMenu(m)}><span className="small">This recipe was removed. Tap to replace or delete.</span></button>
                );
              })
            )}
          </div>
        );
      })}

      {meals.length > 0 && (
        <div className="card" style={{ marginTop: 8 }}>
          <div className="row between"><span className="bold">Day estimate (1 serving each)</span><b>~{roundKcal(totals.kcal).toLocaleString()} kcal</b></div>
          <div style={{ marginTop: 8 }}><MacroSummary m={totals} /></div>
          <Notice>Planned meals are not counted as eaten. Log what you actually eat with "Mark as eaten".</Notice>
        </div>
      )}

      <div className="row-actions">
        <button className="btn outline sm" onClick={async () => { try { const n = await copyDay(addDays(date, -1), date); toast(n ? `Copied ${n} meal${n === 1 ? '' : 's'} from the previous day` : 'The previous day has no meals to copy'); } catch (e) { reportError(e); } }}><Copy size={15} /> Copy previous day</button>
        <button className="btn outline sm" onClick={onGrocery} disabled={!meals.length}><ShoppingBasket size={15} /> Grocery list</button>
        <button className="btn outline sm" onClick={() => setTemplateOpen(true)} disabled={!meals.length}><LayoutTemplate size={15} /> Save day</button>
        <button className="btn outline sm danger-text" onClick={() => setConfirmClear(true)} disabled={!meals.length}><Trash2 size={15} /> Clear day</button>
      </div>

      <RecipePicker
        open={!!pick}
        onClose={() => setPick(null)}
        recipes={all}
        category={pick ? SLOTS.find((s) => s.id === pick.slot)?.category : undefined}
        title={pick?.replace ? 'Replace with…' : `Add ${pick ? SLOT_LABEL[pick.slot].toLowerCase() : ''}`}
        onPick={async (r) => {
          if (!pick) return;
          try {
            if (pick.replace) await updatePlannedMeal(pick.replace.id, { recipeId: r.id });
            else await addPlannedMeal({ date, slot: pick.slot, recipeId: r.id, servings: r.servings });
            toast(pick.replace ? 'Meal replaced' : 'Meal added');
            setPick(null);
          } catch (e) { reportError(e); }
        }}
      />
      {menu && <MealMenu meal={menu} recipe={recipes[menu.recipeId]} onClose={() => setMenu(null)} onReplace={() => { setPick({ slot: menu.slot, replace: menu }); setMenu(null); }} />}
      <ConfirmSheet open={confirmClear} title="Clear this day?" text={`Remove all ${meals.length} planned meals from ${fmtDay(date)}?`} confirmLabel="Clear day" danger onCancel={() => setConfirmClear(false)} onConfirm={async () => { try { await clearDay(date); toast('Day cleared'); } catch (e) { reportError(e); } setConfirmClear(false); }} />
      <SaveTemplateSheet open={templateOpen} onClose={() => setTemplateOpen(false)} from={date} days={1} />
    </>
  );
}

function MealMenu({ meal, recipe, onClose, onReplace }: { meal: PlannedMeal; recipe?: Recipe; onClose: () => void; onReplace: () => void }) {
  const [mode, setMode] = useState<'menu' | 'move' | 'duplicate' | 'eaten'>('menu');
  const [servings, setServings] = useState(meal.servings);
  const [note, setNote] = useState(meal.note);
  const [toDate, setToDate] = useState(meal.date);
  const [toSlot, setToSlot] = useState<Slot>(meal.slot);
  const [eat, setEat] = useState(1);
  const save = async (fn: () => Promise<unknown>, msg: string) => { try { await fn(); toast(msg); onClose(); } catch (e) { reportError(e); } };
  return (
    <Sheet open onClose={onClose} title={recipe?.name ?? 'Removed recipe'}>
      <p className="small muted">{SLOT_LABEL[meal.slot]} · {fmtDay(meal.date)}</p>
      {mode === 'menu' && (
        <>
          {recipe && (
            <>
              <div className="row between" style={{ margin: '10px 0' }}>
                <span><span className="bold small">Servings to prepare</span><span className="tiny muted" style={{ display: 'block' }}>Scales your grocery list</span></span>
                <Stepper value={servings} onChange={setServings} min={1} max={20} label="servings" />
              </div>
              <TextField label="Note" value={note} onChange={setNote} max={200} placeholder="e.g. double the spinach" />
              {(servings !== meal.servings || note !== meal.note) && <button className="btn block" style={{ marginBottom: 10 }} onClick={() => save(() => updatePlannedMeal(meal.id, { servings, note: note.trim() }), 'Meal updated')}>Save changes</button>}
            </>
          )}
          <div className="grid-2">
            {recipe && <Link className="btn outline sm" to={`/recipes/${recipe.id}`} onClick={onClose}>View recipe</Link>}
            {recipe && <button className="btn outline sm" onClick={() => setMode('eaten')}><CheckCircle2 size={15} /> Mark as eaten</button>}
            <button className="btn outline sm" onClick={onReplace}>Replace</button>
            {recipe && <button className="btn outline sm" onClick={() => setMode('duplicate')}>Duplicate</button>}
            <button className="btn outline sm" onClick={() => setMode('move')}>Move</button>
            <button className="btn outline sm danger-text" onClick={() => save(() => removePlannedMeal(meal.id), 'Meal removed')}><Trash2 size={15} /> Remove</button>
          </div>
        </>
      )}
      {(mode === 'move' || mode === 'duplicate') && (
        <>
          <DateField label="Date" value={toDate} onChange={(v) => v && setToDate(v)} required />
          <SelectField label="Meal" value={toSlot} onChange={setToSlot} options={SLOTS.map((s) => ({ value: s.id, label: s.label }))} />
          <div className="grid-2">
            <button className="btn outline" onClick={() => setMode('menu')}>Back</button>
            <button className="btn" onClick={() => (mode === 'move' ? save(() => updatePlannedMeal(meal.id, { date: toDate, slot: toSlot }), 'Meal moved') : save(() => duplicatePlannedMeal(meal.id, toDate, toSlot), 'Meal duplicated'))}>{mode === 'move' ? 'Move' : 'Duplicate'}</button>
          </div>
        </>
      )}
      {mode === 'eaten' && recipe && (
        <>
          <p className="small">Log this meal in your nutrition tracker for {fmtDay(meal.date)}.</p>
          <div className="row between" style={{ marginBottom: 14 }}>
            <span className="bold small">Servings I ate</span>
            <Stepper value={eat} onChange={setEat} min={0.5} max={6} step={0.5} label="servings eaten" />
          </div>
          <p className="small muted">~{roundKcal(scaleMacros(plannedMacros(meal, { [recipe.id]: recipe }), eat).kcal)} kcal (estimate)</p>
          <div className="grid-2">
            <button className="btn outline" onClick={() => setMode('menu')}>Back</button>
            <button className="btn" onClick={() => save(() => logRecipeEaten({ recipe, servings: eat, date: meal.date, slot: meal.slot, plannedMealId: meal.id }), 'Logged as eaten')}>Log it</button>
          </div>
        </>
      )}
    </Sheet>
  );
}

// ---------------------------------------------------------------- Week
function WeekView({ weekStart, meals, recipes, setDate, onGrocery, onTemplate }: { weekStart: string; meals: PlannedMeal[]; recipes: Record<string, Recipe>; setDate: (d: string, v?: View) => void; onGrocery: () => void; onTemplate: () => void }) {
  const today = dayKey();
  const days = weekDays(weekStart);
  const perDay = days.map((d) => ({ d, meals: meals.filter((m) => m.date === d), totals: dayTotals(meals.filter((m) => m.date === d), recipes) }));
  const planned = perDay.filter((p) => p.meals.length);
  const weekTotals = sumMacros(planned.map((p) => p.totals));
  const avg = planned.length ? scaleMacros(weekTotals, 1 / planned.length) : weekTotals;
  return (
    <>
      <div className="row between" style={{ marginBottom: 10 }}>
        <button className="icon-btn" aria-label="Previous week" onClick={() => setDate(addDays(weekStart, -7))}><ChevronLeft size={20} /></button>
        <span className="bold">{fmtDay(weekStart, { month: 'short', day: 'numeric' })} – {fmtDay(addDays(weekStart, 6), { month: 'short', day: 'numeric' })}</span>
        <button className="icon-btn" aria-label="Next week" onClick={() => setDate(addDays(weekStart, 7))}><ChevronRight size={20} /></button>
      </div>
      <div className="week-table">
        {perDay.map(({ d, meals: ms, totals }) => (
          <button key={d} className={`day pressable ${d === today ? 'today' : ''}`} style={{ display: 'block', width: '100%', textAlign: 'left', color: 'inherit' }} onClick={() => setDate(d, 'day')}>
            <div className="row between" style={{ marginBottom: 4 }}>
              <span className="bold">{fmtDay(d, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
              <span className="small muted">{ms.length ? `~${roundKcal(totals.kcal).toLocaleString()} kcal` : 'Nothing planned'}</span>
            </div>
            {ms.map((m) => (
              <div key={m.id} className="meal-line"><span className="s">{SLOT_LABEL[m.slot]}</span><span className="grow">{recipes[m.recipeId]?.name ?? 'Removed recipe'}{m.servings !== 1 ? <span className="muted"> · {m.servings} serv.</span> : null}</span></div>
            ))}
          </button>
        ))}
      </div>
      <section className="section card">
        <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Weekly nutrition overview</h2>
        <p className="tiny muted">Based on planned meals, one serving each. {planned.length} of 7 days planned.</p>
        {planned.length ? (
          <>
            <BarChart label="Planned calories per day" data={perDay.map((p) => ({ label: fmtWeekday(p.d, 'narrow'), title: fmtDay(p.d), value: roundKcal(p.totals.kcal) }))} format={(v) => String(v)} />
            <div className="row between" style={{ margin: '10px 0 6px' }}><span className="small muted">Average per planned day</span><b>~{roundKcal(avg.kcal).toLocaleString()} kcal</b></div>
            <MacroSummary m={avg} />
          </>
        ) : <p className="small muted">Plan some meals to see estimates here.</p>}
      </section>
      <div className="row-actions">
        <button className="btn sm" onClick={onGrocery} disabled={!meals.length}><ShoppingBasket size={15} /> Generate grocery list</button>
        <button className="btn outline sm" onClick={onTemplate} disabled={!meals.length}><LayoutTemplate size={15} /> Save week as template</button>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Month
function MonthView({ date, meals, recipes, setDate, weekStart }: { date: string; meals: PlannedMeal[]; recipes: Record<string, Recipe>; setDate: (d: string, v?: View) => void; weekStart: 0 | 1 }) {
  const first = startOfMonth(date);
  const n = daysInMonth(date);
  const lead = (parseDay(first).getDay() - weekStart + 7) % 7;
  const today = dayKey();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: n }, (_, i) => addDays(first, i))];
  const labels = weekDays(startOfWeek(today, weekStart)).map((d) => fmtWeekday(d, 'narrow'));
  const plannedDays = new Set(meals.map((m) => m.date)).size;
  return (
    <>
      <div className="row between" style={{ marginBottom: 10 }}>
        <button className="icon-btn" aria-label="Previous month" onClick={() => setDate(addMonths(date, -1))}><ChevronLeft size={20} /></button>
        <span className="bold">{fmtMonth(first)}</span>
        <button className="icon-btn" aria-label="Next month" onClick={() => setDate(addMonths(date, 1))}><ChevronRight size={20} /></button>
      </div>
      <div className="month-grid">
        {labels.map((l, i) => <div key={i} className="wd">{l}</div>)}
        {cells.map((d, i) => {
          if (!d) return <button key={i} className="out" aria-hidden="true" tabIndex={-1} />;
          const ms = meals.filter((m) => m.date === d);
          const kcal = roundKcal(dayTotals(ms, recipes).kcal);
          return (
            <button key={d} className={`${d === today ? 'today' : ''} ${ms.length ? 'has' : ''}`} onClick={() => setDate(d, 'day')} aria-label={`${fmtDay(d, { weekday: 'long', month: 'long', day: 'numeric' })}: ${ms.length} meals`}>
              <span className="n">{parseDay(d).getDate()}</span>
              <span className="c">{ms.length ? `${ms.length}🍽` : ''}</span>
              <span className="c">{ms.length ? kcal : ''}</span>
            </button>
          );
        })}
      </div>
      <div className="card" style={{ marginTop: 14 }}>
        <div className="row"><CalendarDays size={18} color="var(--primary)" /><span className="bold">{plannedDays} day{plannedDays === 1 ? '' : 's'} planned in {fmtMonth(first).split(' ')[0]}</span></div>
        <p className="small muted" style={{ margin: '4px 0 0' }}>{meals.length} meals in total. Tap any day to plan it. Numbers show meals and estimated kcal per person.</p>
      </div>
    </>
  );
}

// ---------------------------------------------------------------- Sheets
function SaveTemplateSheet({ open, onClose, from, days }: { open: boolean; onClose: () => void; from: string; days: number }) {
  const [name, setName] = useState('');
  return (
    <Sheet open={open} onClose={onClose} title={days === 1 ? 'Save day as template' : 'Save week as template'}>
      <p className="small muted">Reuse this {days === 1 ? 'day' : 'week'} later from Templates.</p>
      <TextField label="Template name" value={name} onChange={setName} required max={80} placeholder={days === 1 ? 'e.g. Easy weekday' : 'e.g. Budget week'} />
      <button className="btn block" disabled={!name.trim()} onClick={async () => { try { await saveTemplateFromRange(name, from, days); toast('Template saved'); setName(''); onClose(); } catch (e) { reportError(e); } }}>Save template</button>
    </Sheet>
  );
}

function GenerateGrocerySheet({ open, onClose, recipes, initialFrom, initialTo }: { open: boolean; onClose: () => void; recipes: Record<string, Recipe>; initialFrom: string; initialTo: string }) {
  const [from, setFrom] = useState(initialFrom);
  const [to, setTo] = useState(initialTo);
  const [skipHave, setSkipHave] = useState(true);
  const [target, setTarget] = useState('new');
  const lists = useLive(listGroceryLists, [open], ['groceryLists']);
  const [busy, setBusy] = useState(false);
  const [lastOpen, setLastOpen] = useState(false);
  if (open !== lastOpen) {
    setLastOpen(open);
    if (open) { setFrom(initialFrom); setTo(initialTo); }
  }
  const valid = from && to && from <= to;
  return (
    <Sheet open={open} onClose={onClose} title="Generate grocery list">
      <p className="small muted">Combines ingredients from planned meals, scaled to the servings you plan to prepare. Matching items are merged only when their units can be safely added together.</p>
      <div className="grid-2">
        <DateField label="From" value={from} onChange={setFrom} required />
        <DateField label="To" value={to} onChange={setTo} required min={from} />
      </div>
      {!valid && <p className="small danger-text">The end date must be on or after the start date.</p>}
      <SelectField label="Add to" value={target} onChange={setTarget} options={[{ value: 'new', label: 'A new list' }, ...(lists.value ?? []).map((l) => ({ value: l.id, label: l.name }))]} />
      <label className="row between" style={{ marginBottom: 14 }}>
        <span><span className="bold small">Leave out what I have</span><span className="tiny muted" style={{ display: 'block' }}>Skips ingredients in your kitchen inventory</span></span>
        <span className="switch"><input type="checkbox" checked={skipHave} onChange={(e) => setSkipHave(e.target.checked)} /><span /></span>
      </label>
      <button className="btn block" disabled={!valid || busy} onClick={async () => {
        setBusy(true);
        try {
          const db = await getDB();
          const meals = await db.getAllFromIndex('plannedMeals', 'date', IDBKeyRange.bound(from, to));
          if (!meals.length) { toast('No planned meals in that period'); return; }
          const skip = skipHave ? new Set(inventoryIngredientIds(await getAll('inventory')).keys()) : undefined;
          const items = itemsFromPlan(meals, recipes, skip);
          if (!items.length) { toast('Everything needed is already in your kitchen'); return; }
          const listId = target === 'new' ? (await createGroceryList(from === to ? `Meals for ${fmtDay(from)}` : `Meals ${fmtDay(from, { month: 'short', day: 'numeric' })} – ${fmtDay(to, { month: 'short', day: 'numeric' })}`)).id : target;
          const res = await addItems(listId, items);
          toast(`${res.created} items added${res.merged ? `, ${res.merged} merged` : ''}`);
          onClose();
          window.location.hash = `#/grocery/${listId}`;
        } catch (e) { reportError(e); } finally { setBusy(false); }
      }}>Create list</button>
    </Sheet>
  );
}
