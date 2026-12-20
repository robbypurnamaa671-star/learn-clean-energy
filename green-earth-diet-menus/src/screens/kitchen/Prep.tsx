import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, ChefHat, Plus, Trash2 } from 'lucide-react';
import type { Recipe } from '../../content/types';
import { getDB } from '../../db/db';
import { addDays, dayKey, fmtDay, startOfWeek } from '../../lib/dates';
import { useAllRecipes, useLive, useRecipeMap } from '../../lib/hooks';
import { useSettings } from '../../lib/settings';
import { buildPrepTasks, listPrepSessions, savePrepSession } from '../../services/misc';
import { RecipePicker } from '../../components/recipe-bits';
import { DateField, Empty, Loading, ProgressBar, Sheet, Stepper, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function Prep() {
  const sessions = useLive(listPrepSessions, [], ['prepSessions']);
  const recipeMap = useRecipeMap();
  const [open, setOpen] = useState(false);
  return (
    <main className="screen">
      <TopBar title="Meal prep assistant" />
      <p className="small muted">Plan a cooking session for several recipes. You get a step-by-step checklist for washing, chopping, cooking grains and proteins, portioning and safe storage.</p>
      <button className="btn block" onClick={() => setOpen(true)}><Plus size={18} /> New prep session</button>
      <section className="section">
        {!sessions.value || !recipeMap ? <Loading /> : sessions.value.length === 0 ? (
          <Empty icon={<ChefHat size={28} />} title="No prep sessions yet" text="Batch cooking a few recipes at once saves time on busy days and helps you use ingredients before they spoil." />
        ) : sessions.value.map((s) => {
          const done = s.tasks.filter((t) => t.done).length;
          return (
            <Link key={s.id} to={`/prep/${s.id}`} className="card pressable" style={{ display: 'block', textDecoration: 'none', color: 'inherit' }}>
              <div className="row between"><div className="card-title">{s.name}</div><span className="small muted">{fmtDay(s.date)}</span></div>
              <div className="small muted">{s.recipes.map((r) => recipeMap[r.recipeId]?.name ?? 'Removed recipe').join(' · ')}</div>
              <div className="row" style={{ marginTop: 8 }}><div className="grow"><ProgressBar value={(done / Math.max(1, s.tasks.length)) * 100} label="Checklist progress" /></div><span className="tiny muted">{done}/{s.tasks.length}</span></div>
            </Link>
          );
        })}
      </section>
      <NewSessionSheet open={open} onClose={() => setOpen(false)} />
    </main>
  );
}

function NewSessionSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const settings = useSettings();
  const all = useAllRecipes();
  const nav = useNavigate();
  const [name, setName] = useState('Sunday prep');
  const [date, setDate] = useState(dayKey());
  const [list, setList] = useState<{ recipe: Recipe; servings: number }[]>([]);
  const [pick, setPick] = useState(false);
  const fromPlan = async () => {
    try {
      const wk = startOfWeek(dayKey(), settings.weekStart);
      const db = await getDB();
      const meals = await db.getAllFromIndex('plannedMeals', 'date', IDBKeyRange.bound(dayKey(), addDays(wk, 13)));
      const map = new Map<string, number>();
      meals.forEach((m) => map.set(m.recipeId, (map.get(m.recipeId) ?? 0) + m.servings));
      const byId = Object.fromEntries((all ?? []).map((r) => [r.id, r]));
      const batchable = [...map.entries()].filter(([id]) => byId[id] && byId[id].cook >= 10).map(([id, sv]) => ({ recipe: byId[id], servings: sv })).slice(0, 6);
      if (!batchable.length) toast('No cooked meals planned in the next two weeks');
      else setList(batchable);
    } catch (e) { reportError(e); }
  };
  return (
    <Sheet open={open} onClose={onClose} title="New prep session">
      <TextField label="Name" value={name} onChange={setName} required max={80} />
      <DateField label="Date" value={date} onChange={(v) => v && setDate(v)} required />
      <div className="row between" style={{ marginBottom: 8 }}><span className="field-label" style={{ margin: 0 }}>Recipes</span>
        <button className="link-btn" onClick={fromPlan}><CalendarDays size={14} /> From my plan</button></div>
      {list.map((e, i) => (
        <div key={e.recipe.id} className="check-row">
          <span className="label">{e.recipe.name}<div className="sub">{e.recipe.cook} min cooking</div></span>
          <Stepper value={e.servings} onChange={(v) => setList(list.map((x, j) => (j === i ? { ...x, servings: v } : x)))} min={1} max={40} label={`servings of ${e.recipe.name}`} />
          <button className="icon-btn ghost" aria-label={`Remove ${e.recipe.name}`} onClick={() => setList(list.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
        </div>
      ))}
      <button className="btn outline block" style={{ margin: '10px 0' }} onClick={() => setPick(true)}><Plus size={16} /> Add recipe</button>
      <button className="btn block" disabled={!name.trim() || !list.length} onClick={async () => {
        try {
          const s = await savePrepSession({ name: name.trim(), date, recipes: list.map((e) => ({ recipeId: e.recipe.id, servings: e.servings })), tasks: buildPrepTasks(list), notes: '' });
          onClose();
          setList([]);
          nav(`/prep/${s.id}`);
        } catch (e) { reportError(e); }
      }}>Create checklist</button>
      {all && <RecipePicker open={pick} onClose={() => setPick(false)} recipes={all.filter((r) => !list.some((e) => e.recipe.id === r.id))} title="Add a recipe to prep" onPick={(r) => { setList([...list, { recipe: r, servings: r.servings }]); setPick(false); }} />}
    </Sheet>
  );
}
