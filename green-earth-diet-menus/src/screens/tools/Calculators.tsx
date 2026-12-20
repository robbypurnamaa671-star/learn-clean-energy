import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Calculator, Droplet, Flame, PieChart, Receipt, Scale, Trash2, Wallet } from 'lucide-react';
import type { CalcKind } from '../../db/schema';
import { fmtDateTime } from '../../lib/dates';
import { useLive } from '../../lib/hooks';
import { deleteCalcHistory, listCalcHistory } from '../../services/misc';
import { ConfirmSheet, TopBar } from '../../components/ui';
import { reportError } from '../../components/Toast';

export const CALCS: { id: CalcKind; title: string; sub: string; icon: typeof Flame }[] = [
  { id: 'energy', title: 'Daily energy estimate', sub: 'Mifflin–St Jeor equation with an activity factor', icon: Flame },
  { id: 'recipe-nutrition', title: 'Recipe nutrition', sub: 'Add ingredients and amounts to estimate nutrition per serving', icon: PieChart },
  { id: 'portion', title: 'Portion scaler', sub: 'Scale any recipe to the number of servings you need', icon: Scale },
  { id: 'grocery-budget', title: 'Grocery budget', sub: 'Turn a weekly or monthly budget into a per-meal amount', icon: Wallet },
  { id: 'meal-cost', title: 'Meal cost', sub: 'Work out what a dish costs per serving from your prices', icon: Receipt },
  { id: 'water', title: 'Water estimate', sub: 'A rough starting point for a personal water goal', icon: Droplet },
];
export const CALC_BY_ID = Object.fromEntries(CALCS.map((c) => [c.id, c])) as Record<CalcKind, (typeof CALCS)[number]>;

export default function Calculators() {
  const hist = useLive(() => listCalcHistory(), [], ['calcHistory']);
  const [clear, setClear] = useState(false);
  const list = hist.value ?? [];
  return (
    <main className="screen">
      <TopBar title="Calculators" />
      <p className="small muted">Every calculator works offline, shows its formula, and saves results to the history below only when you choose to.</p>
      {CALCS.map((c) => (
        <Link key={c.id} to={`/calculators/${c.id}`} className="list-item">
          <span className="tile-icon" style={{ width: 40, height: 40, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'var(--surface-tint)', color: 'var(--primary)', flexShrink: 0 }}><c.icon size={20} /></span>
          <div className="grow"><div className="title">{c.title}</div><div className="sub">{c.sub}</div></div>
        </Link>
      ))}
      <section className="section">
        <div className="section-head"><h2>Saved results</h2>{list.length > 0 && <button className="link-btn" onClick={() => setClear(true)}>Clear all</button>}</div>
        {list.length === 0 ? <p className="small muted"><Calculator size={14} /> No saved results yet.</p> : list.map((h) => (
          <div key={h.id} className="list-item">
            <Link to={`/calculators/${h.kind}`} className="grow" style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="title">{h.title}</div>
              <div className="sub">{h.summary}</div>
              <div className="tiny muted">{CALC_BY_ID[h.kind]?.title} · {fmtDateTime(h.createdAt)}</div>
            </Link>
            <button className="icon-btn" aria-label={`Delete saved result ${h.title}`} onClick={() => deleteCalcHistory(h.id).catch(reportError)}><Trash2 size={18} /></button>
          </div>
        ))}
      </section>
      <ConfirmSheet open={clear} title="Clear saved results?" text="This removes all saved calculator results. It cannot be undone." confirmLabel="Clear" danger onCancel={() => setClear(false)} onConfirm={async () => { setClear(false); try { for (const h of list) await deleteCalcHistory(h.id); } catch (e) { reportError(e); } }} />
    </main>
  );
}
