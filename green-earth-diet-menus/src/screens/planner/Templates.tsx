import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutTemplate } from 'lucide-react';
import type { MealTemplate } from '../../db/schema';
import { SLOT_LABEL } from '../../db/schema';
import { dayKey, fmtDateTime } from '../../lib/dates';
import { useLive, useRecipeMap } from '../../lib/hooks';
import { applyTemplate, deleteTemplate, listTemplates, renameTemplate } from '../../services/planner';
import { ConfirmSheet, DateField, Empty, FavoriteButton, Loading, Segmented, Sheet, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function Templates() {
  const list = useLive(listTemplates, [], ['templates']);
  const recipes = useRecipeMap();
  const [apply, setApply] = useState<MealTemplate | null>(null);
  const [rename, setRename] = useState<MealTemplate | null>(null);
  const [del, setDel] = useState<MealTemplate | null>(null);
  const [date, setDate] = useState(dayKey());
  const [mode, setMode] = useState<'add' | 'replace'>('add');
  const [name, setName] = useState('');

  return (
    <main className="screen">
      <TopBar title="Meal plan templates" fallback="/planner" />
      <p className="small muted">Saved days and weeks you can reuse. Create one from the planner with "Save day" or "Save week as template".</p>
      {!list.value || !recipes ? <Loading /> : list.value.length === 0 ? (
        <Empty icon={<LayoutTemplate size={28} />} title="No templates yet" text="Plan a day or week you like, then save it as a template to reuse it anytime." action={<Link to="/planner" className="btn">Open planner</Link>} />
      ) : list.value.map((t) => (
        <div key={t.id} className="card">
          <div className="row between">
            <div className="grow">
              <div className="card-title">{t.name}</div>
              <div className="small muted">{t.days === 1 ? '1 day' : `${t.days} days`} · {t.meals.length} meals · updated {fmtDateTime(t.updatedAt)}</div>
            </div>
            <FavoriteButton kind="template" refId={t.id} label={t.name} />
          </div>
          <details className="deeper" style={{ marginTop: 10 }}>
            <summary>Show meals</summary>
            <ul className="small" style={{ paddingLeft: 18 }}>
              {t.meals.map((m, i) => <li key={i}>{t.days > 1 ? `Day ${m.dayOffset + 1} · ` : ''}{SLOT_LABEL[m.slot]}: {recipes[m.recipeId]?.name ?? 'Removed recipe'} ({m.servings} serv.)</li>)}
            </ul>
          </details>
          <div className="row-actions">
            <button className="btn sm" onClick={() => { setApply(t); setDate(dayKey()); setMode('add'); }}>Use template</button>
            <button className="btn outline sm" onClick={() => { setRename(t); setName(t.name); }}>Rename</button>
            <button className="btn outline sm danger-text" onClick={() => setDel(t)}>Delete</button>
          </div>
        </div>
      ))}

      <Sheet open={!!apply} onClose={() => setApply(null)} title={`Use "${apply?.name ?? ''}"`}>
        <DateField label="Start date" value={date} onChange={(v) => v && setDate(v)} required />
        <Segmented label="How to apply" value={mode} onChange={setMode} options={[{ value: 'add', label: 'Add to existing' }, { value: 'replace', label: 'Replace those days' }]} />
        <p className="small muted" style={{ margin: '10px 0' }}>{mode === 'replace' ? 'Meals already planned on these days will be removed first.' : 'Meals will be added alongside anything already planned.'}</p>
        <button className="btn block" onClick={async () => { if (!apply) return; try { const n = await applyTemplate(apply.id, date, mode); toast(`${n} meals added to your plan`); setApply(null); } catch (e) { reportError(e); } }}>Apply</button>
      </Sheet>
      <Sheet open={!!rename} onClose={() => setRename(null)} title="Rename template">
        <TextField label="Name" value={name} onChange={setName} required max={80} />
        <button className="btn block" disabled={!name.trim()} onClick={async () => { if (!rename) return; try { await renameTemplate(rename.id, name); toast('Renamed'); setRename(null); } catch (e) { reportError(e); } }}>Save</button>
      </Sheet>
      <ConfirmSheet open={!!del} title="Delete template?" text={`"${del?.name}" will be deleted. Your planned meals are not affected.`} confirmLabel="Delete" danger onCancel={() => setDel(null)} onConfirm={async () => { if (!del) return; try { await deleteTemplate(del.id); toast('Template deleted'); } catch (e) { reportError(e); } setDel(null); }} />
    </main>
  );
}
