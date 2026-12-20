import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, Plus, Refrigerator, Trash2 } from 'lucide-react';
import { getOne, uid } from '../../db/db';
import type { PrepSession } from '../../db/schema';
import { fmtDay } from '../../lib/dates';
import { useLive, useRecipeMap } from '../../lib/hooks';
import { deletePrepSession, savePrepSession } from '../../services/misc';
import { ConfirmSheet, Empty, Loading, Notice, ProgressBar, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function PrepSessionScreen() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const recipes = useRecipeMap();
  const data = useLive(() => getOne('prepSessions', id), [id], ['prepSessions']);
  const [task, setTask] = useState('');
  const [notes, setNotes] = useState('');
  const [del, setDel] = useState(false);
  const s = data.value;
  useEffect(() => { if (s) setNotes(s.notes); }, [s?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (data.loading && !s) return <main className="screen"><Loading /></main>;
  if (!s || !recipes) return <main className="screen"><TopBar title="Prep session" fallback="/prep" /><Empty title="Session not found" action={<Link to="/prep" className="btn">Back</Link>} /></main>;
  const save = (patch: Partial<PrepSession>) => savePrepSession({ ...s, ...patch }).catch(reportError);
  const groups = [...new Set(s.tasks.map((t) => t.group))];
  const done = s.tasks.filter((t) => t.done).length;
  const totalServings = s.recipes.reduce((n, r) => n + r.servings, 0);

  return (
    <main className="screen">
      <TopBar title={s.name} fallback="/prep" actions={<button className="icon-btn" aria-label="Delete session" onClick={() => setDel(true)}><Trash2 size={18} /></button>} />
      <p className="small muted">{fmtDay(s.date, { weekday: 'long', month: 'long', day: 'numeric' })} · {s.recipes.length} recipes · {totalServings} portions</p>
      <div className="row" style={{ marginBottom: 14 }}><div className="grow"><ProgressBar value={(done / Math.max(1, s.tasks.length)) * 100} label="Checklist progress" /></div><span className="small bold">{done}/{s.tasks.length}</span></div>

      <section className="card">
        <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 6 }}>Portion plan</h2>
        {s.recipes.map((r) => {
          const rec = recipes[r.recipeId];
          return (
            <div key={r.recipeId} className="inline-kv">
              {rec ? <Link to={`/recipes/${rec.id}`}>{rec.name}</Link> : <span>Removed recipe</span>}
              <b>{r.servings} portion{r.servings === 1 ? '' : 's'}</b>
            </div>
          );
        })}
      </section>

      {groups.map((g) => (
        <section key={g}>
          <div className="cat-head"><span>{g}</span></div>
          {s.tasks.filter((t) => t.group === g).map((t) => (
            <div key={t.id} className={`check-row ${t.done ? 'done' : ''}`}>
              <button className="box" aria-pressed={t.done} aria-label={t.done ? 'Mark not done' : 'Mark done'} onClick={() => save({ tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)) })}><Check size={16} /></button>
              <span className="label small">{t.text}</span>
              {g === 'My tasks' && <button className="icon-btn ghost" aria-label="Delete task" onClick={() => save({ tasks: s.tasks.filter((x) => x.id !== t.id) })}><Trash2 size={15} /></button>}
            </div>
          ))}
        </section>
      ))}
      <div className="row" style={{ marginTop: 12, gap: 8 }}>
        <input className="input grow" value={task} maxLength={300} onChange={(e) => setTask(e.target.value)} placeholder="Add your own task" aria-label="New task" />
        <button className="btn" disabled={!task.trim()} onClick={() => { save({ tasks: [...s.tasks, { id: uid('t'), group: 'My tasks', text: task.trim(), done: false }] }); setTask(''); }} aria-label="Add task"><Plus size={18} /></button>
      </div>

      <section className="section card">
        <h2 className="row" style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 6 }}><Refrigerator size={18} /> Storage for these recipes</h2>
        {s.recipes.map((r) => recipes[r.recipeId] && (
          <p key={r.recipeId} className="small"><b>{recipes[r.recipeId].name}:</b> {recipes[r.recipeId].storage}</p>
        ))}
        <Notice>Cool cooked food quickly (spread it out or divide into shallow containers) and refrigerate within 1–2 hours. Most cooked dishes keep 3–4 days in the fridge; freeze the rest. Reheat until steaming hot, and only reheat once.</Notice>
      </section>

      <section className="section">
        <TextField label="Notes & leftovers" value={notes} onChange={setNotes} multiline max={2000} placeholder="e.g. 2 portions of dal in freezer, label: Jan 12" />
        <button className="btn outline block" disabled={notes === s.notes} onClick={async () => { await save({ notes: notes.trim() }); toast('Notes saved'); }}>Save notes</button>
      </section>
      <ConfirmSheet open={del} title="Delete prep session?" text="The checklist and notes will be removed." confirmLabel="Delete" danger onCancel={() => setDel(false)} onConfirm={async () => { try { await deletePrepSession(s.id); nav('/prep', { replace: true }); } catch (e) { reportError(e); } }} />
    </main>
  );
}
