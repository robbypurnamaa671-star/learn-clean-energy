import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Plus, Refrigerator, Search, Trash2 } from 'lucide-react';
import { LOCATION_LABEL, type InventoryItem, type StorageLocation, type WasteReason, WASTE_REASON_LABEL } from '../../db/schema';
import type { Unit } from '../../content/types';
import { getIngredient } from '../../content/ingredients';
import { dayKey, fmtDay } from '../../lib/dates';
import { useAllRecipes, useLive } from '../../lib/hooks';
import { money, useSettings } from '../../lib/settings';
import { formatAmount, parseNum, toSystem, UNIT_PICK_LABEL, UNITS } from '../../lib/units';
import { suggestMeals } from '../../lib/suggest';
import { syncReminders } from '../../lib/notifications';
import { deleteInventoryItem, expiryState, listInventory, saveInventoryItem, saveWaste, useInventory } from '../../services/tracking';
import { getProfile } from '../../services/misc';
import { matchIngredient } from '../../services/grocery';
import { IngredientInput } from '../../components/actions';
import { MealCard } from '../../components/recipe-bits';
import { ConfirmSheet, DateField, Empty, Loading, Notice, NumberField, SelectField, Sheet, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

const LOCS: StorageLocation[] = ['fridge', 'freezer', 'pantry', 'other'];

export default function Kitchen() {
  const s = useSettings();
  const recipes = useAllRecipes();
  const inv = useLive(async () => ({ items: await listInventory(), profile: await getProfile() }), [], ['inventory', 'kv']);
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState<StorageLocation | 'all'>('all');
  const [edit, setEdit] = useState<InventoryItem | 'new' | null>(null);
  const [use, setUse] = useState<InventoryItem | null>(null);
  const [safety, setSafety] = useState(false);

  const items = inv.value?.items ?? [];
  const soon = items.filter((i) => ['soon', 'today', 'passed'].includes(expiryState(i, s.expiryWarnDays).state));
  const ideas = useMemo(() => {
    if (!recipes || !inv.value || !soon.length) return [];
    return suggestMeals(recipes, { profile: inv.value.profile, inventory: items, favorites: new Set(), warnDays: s.expiryWarnDays }).filter((x) => x.usesExpiring.length).slice(0, 3);
  }, [recipes, inv.value, soon.length, items, s.expiryWarnDays]);
  const shown = items.filter((i) => (loc === 'all' || i.location === loc) && (!q.trim() || i.name.toLowerCase().includes(q.trim().toLowerCase())));

  return (
    <main className="screen">
      <TopBar title="Kitchen inventory" />
      <p className="small muted">Keep track of what you have, so you buy less twice and use food before it goes off.</p>

      {soon.length > 0 && (
        <section className="card" style={{ background: 'color-mix(in srgb, var(--yellow) 16%, var(--surface))', marginBottom: 14 }}>
          <div className="row between"><h2 className="row" style={{ fontSize: '1.05rem', fontWeight: 800 }}><AlertTriangle size={18} color="var(--warning)" /> Use before it expires</h2>
            <button className="link-btn" onClick={() => setSafety(true)}>Food safety</button></div>
          {soon.map((i) => {
            const e = expiryState(i, s.expiryWarnDays);
            return (
              <div key={i.id} className="inline-kv">
                <span>{i.name} <span className="muted small">· {LOCATION_LABEL[i.location]}</span></span>
                <b className={e.state === 'passed' ? 'danger-text' : 'warn-text'}>{e.state === 'passed' ? `date passed ${-e.days!}d ago: check it` : e.state === 'today' ? 'date is today' : `in ${e.days} day${e.days === 1 ? '' : 's'}`}</b>
              </div>
            );
          })}
          {ideas.length > 0 && (
            <>
              <div className="small bold" style={{ margin: '12px 0 8px' }}>Recipe ideas that use them</div>
              {ideas.map((x) => <MealCard key={x.recipe.id} recipe={x.recipe} extra={<span className="tiny muted">Uses {x.usesExpiring.join(', ').toLowerCase()}</span>} />)}
            </>
          )}
          <Notice>A passed date does not always mean food is unsafe, and an in-date food can still spoil. Follow "use by" dates strictly; for "best before" foods, check them before eating or discarding.</Notice>
        </section>
      )}

      <div className="search"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your ingredients" aria-label="Search inventory" /></div>
      <div className="chips" style={{ marginBottom: 12 }}>
        {(['all', ...LOCS] as const).map((l) => (
          <button key={l} className={`chip ${loc === l ? 'active' : ''}`} onClick={() => setLoc(l)}>{l === 'all' ? `All (${items.length})` : `${LOCATION_LABEL[l]} (${items.filter((i) => i.location === l).length})`}</button>
        ))}
      </div>

      {!inv.value ? <Loading /> : items.length === 0 ? (
        <Empty icon={<Refrigerator size={28} />} title="Your kitchen is empty here" text="Add ingredients you have at home. Then get recipe suggestions that use them and reminders before dates pass." action={<button className="btn" onClick={() => setEdit('new')}>Add an ingredient</button>} />
      ) : shown.length === 0 ? <p className="small muted center">Nothing matches.</p> : shown.map((i) => {
        const e = expiryState(i, s.expiryWarnDays);
        const qd = toSystem(i.qty, i.unit, s.units);
        return (
          <div key={i.id} className="list-item">
            <button className="grow" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0, color: 'inherit' }} onClick={() => setEdit(i)}>
              <div className="title">{i.name}</div>
              <div className="sub">{formatAmount(qd.qty, qd.unit) || '—'} · {LOCATION_LABEL[i.location]}{i.expiryDate ? ' · ' : ''}{i.expiryDate && <span className={e.state === 'passed' ? 'danger-text' : e.state === 'soon' || e.state === 'today' ? 'warn-text' : ''}>date {fmtDay(i.expiryDate)}</span>}</div>
            </button>
            <button className="btn sm secondary" onClick={() => setUse(i)}>Use</button>
          </div>
        );
      })}
      <Link to="/suggestions" className="btn outline block" style={{ marginTop: 14 }}>Find meals using what I have</Link>
      <button className="fab" aria-label="Add ingredient" onClick={() => setEdit('new')}><Plus size={26} /></button>

      {edit && <ItemSheet item={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
      {use && <UseSheet item={use} onClose={() => setUse(null)} />}
      <Sheet open={safety} onClose={() => setSafety(false)} title="Food safety basics">
        <ul className="small" style={{ paddingLeft: 18 }}>
          <li><b>"Use by"</b> dates are about safety: do not eat food after this date, even if it looks fine.</li>
          <li><b>"Best before"</b> dates are about quality: food is often fine afterwards if stored correctly. Look, smell and check texture.</li>
          <li>Discard anything with mold (except hard cheese, where a generous margin can be cut away), off smells, sliminess, bulging cans or damaged seals.</li>
          <li>Keep the fridge at or below 5 °C (41 °F); many agencies recommend about 4 °C (40 °F). Freezer at −18 °C (0 °F).</li>
          <li>Refrigerate leftovers within 1–2 hours and eat within 3–4 days. Cooked rice: within about 1 day.</li>
          <li>Freezing before the date pauses the clock. Thaw in the fridge.</li>
          <li>When in doubt, throw it out. Follow guidance from your local food safety authority.</li>
        </ul>
      </Sheet>
    </main>
  );
}

function ItemSheet({ item, onClose }: { item: InventoryItem | null; onClose: () => void }) {
  const [name, setName] = useState(item?.name ?? '');
  const [ingredientId, setIngredientId] = useState(item?.ingredientId);
  const [qty, setQty] = useState(item ? String(item.qty) : '1');
  const [unit, setUnit] = useState<Unit>(item?.unit ?? 'piece');
  const [purchase, setPurchase] = useState(item?.purchaseDate ?? dayKey());
  const [expiry, setExpiry] = useState(item?.expiryDate ?? '');
  const [location, setLocation] = useState<StorageLocation>(item?.location ?? 'fridge');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [del, setDel] = useState(false);
  const q = parseNum(qty);
  const valid = !!name.trim() && q !== null && q > 0;
  const tip = ingredientId ? getIngredient(ingredientId)?.storage : undefined;
  return (
    <Sheet open onClose={onClose} title={item ? 'Edit ingredient' : 'Add ingredient'}>
      <IngredientInput label="Ingredient" value={name} required onChange={(v) => { setName(v); setIngredientId(undefined); }} onPick={(ing) => setIngredientId(ing.id)} />
      {tip && <p className="tiny muted" style={{ marginTop: -8 }}>Storage tip: {tip}</p>}
      <div className="grid-2">
        <NumberField label="Quantity" value={qty} onChange={setQty} min={0} required />
        <SelectField label="Unit" value={unit} onChange={setUnit} options={UNITS.map((u) => ({ value: u, label: UNIT_PICK_LABEL[u] }))} />
      </div>
      <SelectField label="Stored in" value={location} onChange={setLocation} options={LOCS.map((l) => ({ value: l, label: LOCATION_LABEL[l] }))} />
      <div className="grid-2">
        <DateField label="Purchased" value={purchase} onChange={setPurchase} max={dayKey()} />
        <DateField label="Use by / best before" value={expiry} onChange={setExpiry} />
      </div>
      <TextField label="Notes" value={notes} onChange={setNotes} max={300} placeholder="e.g. opened, half left" />
      <button className="btn block" disabled={!valid} onClick={async () => {
        try {
          const ingId = ingredientId ?? matchIngredient(name)?.id;
          await saveInventoryItem({ id: item?.id, createdAt: item?.createdAt, name: name.trim(), ...(ingId ? { ingredientId: ingId } : {}), qty: q!, unit, purchaseDate: purchase || null, expiryDate: expiry || null, location, notes: notes.trim() });
          toast(item ? 'Updated' : 'Added to kitchen');
          listInventory().then(syncReminders, () => {});
          onClose();
        } catch (e) { reportError(e); }
      }}>Save</button>
      {item && <button className="btn ghost block danger-text" style={{ marginTop: 8 }} onClick={() => setDel(true)}><Trash2 size={15} /> Remove</button>}
      <ConfirmSheet open={del} title="Remove from kitchen?" text="This only removes the record. To log it as wasted food, use the Use button and choose 'Throw away'." confirmLabel="Remove" danger onCancel={() => setDel(false)} onConfirm={async () => { if (item) await deleteInventoryItem(item.id).catch(reportError); setDel(false); onClose(); }} />
    </Sheet>
  );
}

function UseSheet({ item, onClose }: { item: InventoryItem; onClose: () => void }) {
  const s = useSettings();
  const [mode, setMode] = useState<'use' | 'waste'>('use');
  const [amount, setAmount] = useState(String(item.qty));
  const [reason, setReason] = useState<WasteReason>(expiryState(item).state === 'passed' ? 'expired' : 'spoiled');
  const [cost, setCost] = useState('');
  const a = parseNum(amount);
  const c = parseNum(cost);
  const valid = a !== null && a > 0 && a <= item.qty + 1e-9 && (cost.trim() === '' || (c !== null && c >= 0));
  return (
    <Sheet open onClose={onClose} title={item.name}>
      <p className="small muted">You have {formatAmount(item.qty, item.unit)}.</p>
      <div className="segmented" style={{ marginBottom: 12 }} role="tablist" aria-label="Action">
        <button role="tab" aria-selected={mode === 'use'} className={mode === 'use' ? 'active' : ''} onClick={() => setMode('use')}>I used some</button>
        <button role="tab" aria-selected={mode === 'waste'} className={mode === 'waste' ? 'active' : ''} onClick={() => setMode('waste')}>Throw away</button>
      </div>
      <NumberField label={`Amount (${UNIT_PICK_LABEL[item.unit]})`} value={amount} onChange={setAmount} min={0} max={item.qty} required />
      <div className="row" style={{ gap: 6, marginTop: -6, marginBottom: 12 }}>
        {[0.25, 0.5, 1].map((f) => <button key={f} className="chip" onClick={() => setAmount(String(Math.round(item.qty * f * 100) / 100))}>{f === 1 ? 'All' : f === 0.5 ? 'Half' : 'A quarter'}</button>)}
      </div>
      {mode === 'waste' && (
        <>
          <SelectField label="Reason" value={reason} onChange={setReason} options={(Object.keys(WASTE_REASON_LABEL) as WasteReason[]).map((r) => ({ value: r, label: WASTE_REASON_LABEL[r] }))} />
          <NumberField label="Estimated cost" value={cost} onChange={setCost} unit={s.currency} hint={`Your estimate, e.g. ${money(1.5)}`} />
        </>
      )}
      <button className="btn block" disabled={!valid} onClick={async () => {
        try {
          if (mode === 'waste') await saveWaste({ item: item.name, ...(item.ingredientId ? { ingredientId: item.ingredientId } : {}), qty: a, unit: item.unit, date: dayKey(), reason, cost: cost.trim() ? c : null, notes: '' });
          const left = await useInventory(item.id, a!);
          toast(mode === 'waste' ? 'Logged as food waste' : left > 0 ? `${formatAmount(left, item.unit)} left` : 'All used up');
          onClose();
        } catch (e) { reportError(e); }
      }}>{mode === 'use' ? 'Update quantity' : 'Log as waste'}</button>
    </Sheet>
  );
}
