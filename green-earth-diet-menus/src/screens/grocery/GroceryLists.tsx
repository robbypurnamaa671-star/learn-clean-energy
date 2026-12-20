import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, ListPlus, ShoppingBasket, Star, Trash2, Wallet } from 'lucide-react';
import { getAll } from '../../db/db';
import { GROCERY_CATEGORIES } from '../../content/types';
import { fmtDateTime } from '../../lib/dates';
import { useLive } from '../../lib/hooks';
import { money, useSettings } from '../../lib/settings';
import { UNIT_PICK_LABEL, UNITS } from '../../lib/units';
import { createGroceryList, deleteStaple, listGroceryLists, listStaples, saveStaple } from '../../services/grocery';
import { ConfirmSheet, Empty, FavoriteButton, Loading, NumberField, SelectField, Sheet, TextField } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';
import type { GroceryCategory, Unit } from '../../content/types';
import { parseNum } from '../../lib/units';

export default function GroceryLists() {
  const settings = useSettings();
  const data = useLive(async () => {
    const [lists, items, favs] = await Promise.all([listGroceryLists(), getAll('groceryItems'), getAll('favorites')]);
    const fav = new Set(favs.filter((f) => f.kind === 'grocery-list').map((f) => f.refId));
    return {
      lists: [...lists].sort((a, b) => Number(fav.has(b.id)) - Number(fav.has(a.id))),
      stats: Object.fromEntries(lists.map((l) => {
        const its = items.filter((i) => i.listId === l.id);
        return [l.id, { total: its.length, left: its.filter((i) => !i.purchased).length, price: its.reduce((s, i) => s + (i.price ?? 0), 0), priced: its.some((i) => i.price !== null) }];
      })),
    };
  }, [], ['groceryLists', 'groceryItems', 'favorites']);
  const [newOpen, setNewOpen] = useState(false);
  const [name, setName] = useState('');
  const [staplesOpen, setStaplesOpen] = useState(false);

  return (
    <main className="screen">
      <h1 className="page-title">Grocery</h1>
      <p className="page-sub">Shopping lists, saved staples and your food budget.</p>
      <div className="grid-3" style={{ marginBottom: 16 }}>
        <button className="tile pressable" onClick={() => { setName(''); setNewOpen(true); }}><span className="tile-icon"><ListPlus size={20} /></span><span className="tile-label">New list</span></button>
        <Link className="tile pressable" to="/planner?view=week"><span className="tile-icon"><CalendarDays size={20} /></span><span className="tile-label">From plan</span></Link>
        <Link className="tile pressable" to="/budget"><span className="tile-icon sky"><Wallet size={20} /></span><span className="tile-label">Budget</span></Link>
      </div>
      <div className="section-head"><h2>Your lists</h2><button className="link-btn" onClick={() => setStaplesOpen(true)}><Star size={14} /> Staples</button></div>
      {!data.value ? <Loading /> : data.value.lists.length === 0 ? (
        <Empty icon={<ShoppingBasket size={28} />} title="No shopping lists yet" text="Create a list, or generate one from your meal plan in the Planner." action={<button className="btn" onClick={() => setNewOpen(true)}>Create a list</button>} />
      ) : data.value.lists.map((l) => {
        const st = data.value!.stats[l.id];
        return (
          <Link key={l.id} to={`/grocery/${l.id}`} className="list-item">
            <div className="thumb"><ShoppingBasket size={24} /></div>
            <div className="grow">
              <div className="title">{l.name}</div>
              <div className="sub">{st.total ? `${st.left} of ${st.total} left to buy` : 'Empty'}{st.priced ? ` · est. ${money(st.price, settings.currency)}` : ''} · {fmtDateTime(l.updatedAt)}</div>
            </div>
            <FavoriteButton kind="grocery-list" refId={l.id} label={l.name} className="icon-btn ghost" />
          </Link>
        );
      })}

      <Sheet open={newOpen} onClose={() => setNewOpen(false)} title="New shopping list">
        <TextField label="List name" value={name} onChange={setName} required max={80} placeholder="e.g. Weekly shop" />
        <button className="btn block" disabled={!name.trim()} onClick={async () => { try { const l = await createGroceryList(name); setNewOpen(false); window.location.hash = `#/grocery/${l.id}`; } catch (e) { reportError(e); } }}>Create</button>
      </Sheet>
      <StaplesSheet open={staplesOpen} onClose={() => setStaplesOpen(false)} />
    </main>
  );
}

export function StaplesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const staples = useLive(listStaples, [open], ['staples']);
  const [name, setName] = useState('');
  const [qty, setQty] = useState('');
  const [unit, setUnit] = useState<Unit>('piece');
  const [cat, setCat] = useState<GroceryCategory>('pantry');
  const [del, setDel] = useState<string | null>(null);
  return (
    <Sheet open={open} onClose={onClose} title="Frequently purchased staples">
      <p className="small muted">Save items you buy often, then add them to any list in one tap.</p>
      <div className="list-scroll" style={{ maxHeight: '30vh' }}>
        {staples.value?.length ? staples.value.map((s) => (
          <div key={s.id} className="check-row">
            <span className="label">{s.name}<div className="sub">{s.qty ?? ''} {s.qty !== null ? UNIT_PICK_LABEL[s.unit] : ''} · used {s.uses}×</div></span>
            <button className="icon-btn ghost" aria-label={`Delete ${s.name}`} onClick={() => setDel(s.id)}><Trash2 size={17} /></button>
          </div>
        )) : <p className="small muted">No staples saved yet.</p>}
      </div>
      <h3 className="bold" style={{ margin: '14px 0 8px' }}>Add a staple</h3>
      <TextField label="Item" value={name} onChange={setName} required max={120} />
      <div className="grid-2">
        <NumberField label="Quantity" value={qty} onChange={setQty} min={0} />
        <SelectField label="Unit" value={unit} onChange={setUnit} options={UNITS.map((u) => ({ value: u, label: UNIT_PICK_LABEL[u] }))} />
      </div>
      <SelectField label="Category" value={cat} onChange={setCat} options={GROCERY_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))} />
      <button className="btn block" disabled={!name.trim() || (qty.trim() !== '' && parseNum(qty) === null)} onClick={async () => { try { await saveStaple({ name: name.trim(), qty: parseNum(qty), unit, category: cat }); toast('Staple saved'); setName(''); setQty(''); } catch (e) { reportError(e); } }}>Save staple</button>
      <ConfirmSheet open={!!del} title="Delete staple?" text="It will be removed from your saved staples." confirmLabel="Delete" danger onCancel={() => setDel(null)} onConfirm={async () => { if (del) await deleteStaple(del).catch(reportError); setDel(null); }} />
    </Sheet>
  );
}


