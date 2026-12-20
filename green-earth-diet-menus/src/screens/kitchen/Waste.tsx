import { useState } from 'react';
import { Download, Lightbulb, Plus, Recycle } from 'lucide-react';
import { WASTE_REASON_LABEL, type WasteReason, type WasteRecord } from '../../db/schema';
import type { Unit } from '../../content/types';
import { addDays, dayKey, fmtDay, startOfWeek, startOfMonth, addMonths, daysInMonth } from '../../lib/dates';
import { useLive } from '../../lib/hooks';
import { money, useSettings } from '../../lib/settings';
import { formatAmount, parseNum, UNIT_PICK_LABEL, UNITS } from '../../lib/units';
import { shareTextFile } from '../../lib/platform';
import { wasteCsv } from '../../lib/exports';
import { deleteWaste, inRange, listWaste, saveWaste } from '../../services/tracking';
import { matchIngredient, normalize } from '../../services/grocery';
import { IngredientInput } from '../../components/actions';
import { BarChart, ConfirmSheet, DateField, Empty, KV, Loading, Notice, NumberField, Segmented, SelectField, Sheet, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

const ADVICE: Record<WasteReason, string> = {
  expired: 'Check dates when you unpack shopping and move older items to the front. Freeze food before its date if you will not use it in time.',
  spoiled: 'Review how it was stored: many fruits and vegetables last longer in the right place. See "Storing food properly" in Learn.',
  overcooked: 'Use timers and check food a few minutes early. Slightly overcooked vegetables can still go into soups or sauces.',
  'too-much': 'Use the serving stepper on recipes to cook the right amount, and freeze extra portions on the day.',
  forgotten: 'Keep a "use first" shelf in the fridge and add items to the Kitchen inventory with dates so reminders can help.',
  other: 'Look for patterns: the same items going to waste usually point to an easy fix in shopping or storage.',
};

export default function Waste() {
  const s = useSettings();
  const data = useLive(listWaste, [], ['waste']);
  const [edit, setEdit] = useState<WasteRecord | 'new' | null>(null);
  const [period, setPeriod] = useState<'week' | 'month'>('week');
  if (!data.value) return <main className="screen"><TopBar title="Food waste" /><Loading /></main>;
  const list = data.value;
  const today = dayKey();
  const cost = list.reduce((t, w) => t + (w.cost ?? 0), 0);
  const counts = new Map<string, { name: string; n: number }>();
  list.forEach((w) => { const k = w.ingredientId ?? normalize(w.item); const c = counts.get(k); counts.set(k, { name: c?.name ?? w.item, n: (c?.n ?? 0) + 1 }); });
  const top = [...counts.values()].sort((a, b) => b.n - a.n).slice(0, 5);
  const reasons = (Object.keys(WASTE_REASON_LABEL) as WasteReason[]).map((r) => ({ r, n: list.filter((w) => w.reason === r).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);
  const wk = startOfWeek(today, s.weekStart);
  const mo = startOfMonth(today);
  const trend = period === 'week'
    ? Array.from({ length: 8 }, (_, i) => addDays(wk, (i - 7) * 7)).map((w) => ({ label: fmtDay(w, { day: 'numeric', month: 'numeric' }), title: `Week of ${fmtDay(w)}`, value: inRange(list, w, addDays(w, 6)).length }))
    : Array.from({ length: 6 }, (_, i) => addMonths(mo, i - 5)).map((m) => ({ label: fmtDay(m, { month: 'short' }), title: fmtDay(m, { month: 'long', year: 'numeric' }), value: inRange(list, m, addDays(m, daysInMonth(m) - 1)).length }));

  return (
    <main className="screen">
      <TopBar title="Food waste" actions={<button className="icon-btn" aria-label="Export waste records as CSV" disabled={!list.length} onClick={async () => { try { const r = await shareTextFile('green-earth-food-waste.csv', await wasteCsv(s.currency), 'text/csv'); if (r !== 'cancelled') toast('Exported'); } catch (e) { reportError(e); } }}><Download size={19} /></button>} />
      <p className="small muted">Logging honestly, without guilt, is the fastest way to spot patterns and save money.</p>
      {list.length === 0 ? (
        <Empty icon={<Recycle size={28} />} title="No food waste logged" text="When food gets thrown away, log it here (or with 'Throw away' in your Kitchen). Patterns appear after a few entries." action={<button className="btn" onClick={() => setEdit('new')}>Log food waste</button>} />
      ) : (
        <>
          <div className="grid-2">
            <div className="stat"><div className="num">{list.length}</div><div className="lbl">Records</div></div>
            <div className="stat"><div className="num">{money(cost)}</div><div className="lbl">Estimated money lost</div></div>
          </div>
          <section className="section card">
            <div className="row between" style={{ marginBottom: 8 }}><h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Trend</h2>
              <div style={{ width: 170 }}><Segmented label="Trend period" value={period} onChange={setPeriod} options={[{ value: 'week', label: 'Weekly' }, { value: 'month', label: 'Monthly' }]} /></div></div>
            <BarChart label="Food waste records" data={trend} />
          </section>
          <section className="section card">
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, marginBottom: 6 }}>Most often wasted</h2>
            {top.map((t) => <KV key={t.name} k={t.name} v={`${t.n}×`} />)}
            <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '14px 0 6px' }}>Common reasons</h2>
            {reasons.map((x) => <KV key={x.r} k={WASTE_REASON_LABEL[x.r]} v={`${x.n}×`} />)}
          </section>
          {reasons[0] && (
            <section className="section card tint">
              <div className="row bold"><Lightbulb size={18} /> Ideas for next time</div>
              <p className="small" style={{ margin: '6px 0 0' }}>{ADVICE[reasons[0].r]}</p>
              {reasons[1] && <p className="small" style={{ margin: '6px 0 0' }}>{ADVICE[reasons[1].r]}</p>}
            </section>
          )}
          <Notice>Money figures are only the costs you entered. The app does not estimate environmental savings, because those depend on many factors it cannot measure.</Notice>
          <section className="section">
            <div className="section-head"><h2>History</h2></div>
            {list.slice(0, 100).map((w) => (
              <button key={w.id} className="list-item" onClick={() => setEdit(w)}>
                <div className="grow">
                  <div className="title">{w.item}{w.qty !== null ? <span className="muted"> · {formatAmount(w.qty, w.unit)}</span> : null}</div>
                  <div className="sub">{fmtDay(w.date)} · {WASTE_REASON_LABEL[w.reason]}{w.notes ? ` · ${w.notes}` : ''}</div>
                </div>
                {w.cost !== null && <b>{money(w.cost)}</b>}
              </button>
            ))}
          </section>
        </>
      )}
      <button className="fab" aria-label="Log food waste" onClick={() => setEdit('new')}><Plus size={26} /></button>
      {edit && <WasteSheet item={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
    </main>
  );
}

function WasteSheet({ item, onClose }: { item: WasteRecord | null; onClose: () => void }) {
  const s = useSettings();
  const [name, setName] = useState(item?.item ?? '');
  const [ingredientId, setIngredientId] = useState(item?.ingredientId);
  const [qty, setQty] = useState(item?.qty != null ? String(item.qty) : '');
  const [unit, setUnit] = useState<Unit>(item?.unit ?? 'piece');
  const [date, setDate] = useState(item?.date ?? dayKey());
  const [reason, setReason] = useState<WasteReason>(item?.reason ?? 'spoiled');
  const [cost, setCost] = useState(item?.cost != null ? String(item.cost) : '');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [del, setDel] = useState(false);
  const q = parseNum(qty);
  const c = parseNum(cost);
  const valid = name.trim() && date && (qty.trim() === '' || (q !== null && q > 0)) && (cost.trim() === '' || (c !== null && c >= 0));
  return (
    <Sheet open onClose={onClose} title={item ? 'Edit record' : 'Log food waste'}>
      <IngredientInput label="Food item" value={name} required onChange={(v) => { setName(v); setIngredientId(undefined); }} onPick={(i) => setIngredientId(i.id)} />
      <div className="grid-2">
        <NumberField label="Quantity" value={qty} onChange={setQty} min={0} />
        <SelectField label="Unit" value={unit} onChange={setUnit} options={UNITS.map((u) => ({ value: u, label: UNIT_PICK_LABEL[u] }))} />
      </div>
      <DateField label="Date" value={date} onChange={setDate} required max={dayKey()} />
      <SelectField label="Reason" value={reason} onChange={setReason} options={(Object.keys(WASTE_REASON_LABEL) as WasteReason[]).map((r) => ({ value: r, label: WASTE_REASON_LABEL[r] }))} />
      <NumberField label="Estimated purchase cost" value={cost} onChange={setCost} unit={s.currency} />
      <TextField label="Notes" value={notes} onChange={setNotes} max={300} />
      <button className="btn block" disabled={!valid} onClick={async () => { try { const ingId = ingredientId ?? matchIngredient(name)?.id; await saveWaste({ id: item?.id, createdAt: item?.createdAt, item: name.trim(), ...(ingId ? { ingredientId: ingId } : {}), qty: qty.trim() ? q : null, unit, date, reason, cost: cost.trim() ? c : null, notes: notes.trim() }); toast('Saved'); onClose(); } catch (e) { reportError(e); } }}>Save</button>
      {item && <button className="btn ghost block danger-text" style={{ marginTop: 8 }} onClick={() => setDel(true)}>Delete record</button>}
      <ConfirmSheet open={del} title="Delete record?" text="This waste record will be removed." confirmLabel="Delete" danger onCancel={() => setDel(false)} onConfirm={async () => { if (item) await deleteWaste(item.id).catch(reportError); setDel(false); onClose(); }} />
    </Sheet>
  );
}
