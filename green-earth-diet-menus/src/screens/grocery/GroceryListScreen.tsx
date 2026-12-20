import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Check, CheckCheck, Download, Eraser, MoreVertical, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { getIngredient } from '../../content/ingredients';
import { GROCERY_CATEGORIES, type GroceryCategory, type Unit } from '../../content/types';
import { getOne } from '../../db/db';
import type { GroceryItem } from '../../db/schema';
import { useLive } from '../../lib/hooks';
import { money, useSettings } from '../../lib/settings';
import { formatAmount, parseNum, toSystem, UNIT_PICK_LABEL, UNITS } from '../../lib/units';
import { shareTextFile } from '../../lib/platform';
import { groceryCsv } from '../../lib/exports';
import { addItems, clearPurchased, deleteGroceryList, itemsFor, listStaples, matchIngredient, removeItem, renameGroceryList, saveStaple, setAllPurchased, updateItem, addStaplesToList } from '../../services/grocery';
import { saveInventoryItem } from '../../services/tracking';
import { IngredientInput } from '../../components/actions';
import { ConfirmSheet, Empty, Loading, NumberField, SelectField, Sheet, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';
import { dayKey } from '../../lib/dates';

export default function GroceryListScreen() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const settings = useSettings();
  const data = useLive(async () => ({ list: await getOne('groceryLists', id), items: await itemsFor(id) }), [id], ['groceryLists', 'groceryItems']);
  const [edit, setEdit] = useState<GroceryItem | 'new' | null>(null);
  const [menu, setMenu] = useState(false);
  const [rename, setRename] = useState(false);
  const [name, setName] = useState('');
  const [del, setDel] = useState(false);
  const [staples, setStaples] = useState(false);
  const [pantry, setPantry] = useState(false);

  const groups = useMemo(() => {
    const items = data.value?.items ?? [];
    return GROCERY_CATEGORIES.map((c) => ({ ...c, items: items.filter((i) => i.category === c.id).sort((a, b) => Number(a.purchased) - Number(b.purchased) || a.name.localeCompare(b.name)) })).filter((g) => g.items.length);
  }, [data.value]);

  if (!data.value) return <main className="screen"><Loading /></main>;
  const { list, items } = data.value;
  if (!list) return <main className="screen"><TopBar title="List" fallback="/grocery" /><Empty title="List not found" action={<Link to="/grocery" className="btn">Back to lists</Link>} /></main>;
  const left = items.filter((i) => !i.purchased);
  const bought = items.filter((i) => i.purchased);
  const est = items.reduce((s, i) => s + (i.price ?? 0), 0);
  const estLeft = left.reduce((s, i) => s + (i.price ?? 0), 0);
  const priced = items.some((i) => i.price !== null);

  return (
    <main className="screen">
      <TopBar title={list.name} fallback="/grocery" actions={<button className="icon-btn" aria-label="List options" onClick={() => setMenu(true)}><MoreVertical size={20} /></button>} />
      <div className="card tint row between">
        <div>
          <div className="bold">{left.length} to buy · {bought.length} done</div>
          {priced && <div className="small muted">Estimated total {money(est)}{bought.length ? ` · ${money(estLeft)} left` : ''}</div>}
        </div>
        <button className="btn sm" onClick={() => setEdit('new')}><Plus size={16} /> Item</button>
      </div>
      {items.length === 0 ? (
        <Empty title="This list is empty" text="Add items yourself, from your staples, or generate them from your meal plan." action={<div className="row wrap" style={{ justifyContent: 'center' }}><button className="btn" onClick={() => setEdit('new')}>Add an item</button><button className="btn outline" onClick={() => setStaples(true)}>Add staples</button></div>} />
      ) : groups.map((g) => (
        <section key={g.id}>
          <div className="cat-head"><span>{g.label}</span><span>{g.items.filter((i) => !i.purchased).length}/{g.items.length}</span></div>
          {g.items.map((i) => {
            const q = i.qty !== null ? toSystem(i.qty, i.unit, settings.units) : null;
            return (
              <div key={i.id} className={`check-row ${i.purchased ? 'done' : ''}`}>
                <button className="box" aria-label={i.purchased ? `Mark ${i.name} as not purchased` : `Mark ${i.name} as purchased`} aria-pressed={i.purchased} onClick={() => updateItem(i.id, { purchased: !i.purchased }).catch(reportError)} style={{ cursor: 'pointer' }}>
                  <Check size={16} />
                </button>
                <button className="label" style={{ background: 'none', border: 0, textAlign: 'left', padding: 0, color: 'inherit' }} onClick={() => setEdit(i)}>
                  <span className="bold">{i.name}</span>{q ? <span className="muted"> · {formatAmount(q.qty, q.unit)}</span> : null}
                  {(i.price !== null || i.notes || i.sources?.length) && (
                    <div className="sub">{[i.price !== null ? money(i.price) : '', i.notes, i.sources?.length ? `for ${i.sources.slice(0, 2).join(', ')}${i.sources.length > 2 ? '…' : ''}` : ''].filter(Boolean).join(' · ')}</div>
                  )}
                </button>
                <button className="icon-btn ghost" aria-label={`Edit ${i.name}`} onClick={() => setEdit(i)}><Pencil size={16} /></button>
              </div>
            );
          })}
        </section>
      ))}
      {bought.length > 0 && (
        <div className="row-actions">
          <button className="btn outline sm" onClick={() => setPantry(true)}>Move bought items to kitchen</button>
          <button className="btn outline sm" onClick={async () => { const n = await clearPurchased(list.id).catch(reportError); if (n) toast(`Cleared ${n} completed item${n === 1 ? '' : 's'}`); }}><Eraser size={15} /> Clear completed</button>
        </div>
      )}
      <button className="fab" aria-label="Add item" onClick={() => setEdit('new')}><Plus size={26} /></button>

      {edit && <ItemSheet listId={list.id} item={edit === 'new' ? null : edit} onClose={() => setEdit(null)} />}
      <Sheet open={menu} onClose={() => setMenu(false)} title="List options">
        <div className="stack">
          <button className="btn outline block" onClick={() => { setMenu(false); setStaples(true); }}><Star size={16} /> Add from staples</button>
          <button className="btn outline block" onClick={async () => { await setAllPurchased(list.id, left.length > 0).catch(reportError); setMenu(false); }}><CheckCheck size={16} /> {left.length ? 'Mark all purchased' : 'Mark all not purchased'}</button>
          <button className="btn outline block" disabled={!items.length} onClick={async () => { try { const r = await shareTextFile(`${list.name.replace(/[^\w-]+/g, '-').slice(0, 40) || 'grocery'}.csv`, groceryCsv(list.name, items, settings.currency), 'text/csv'); if (r !== 'cancelled') toast(r === 'shared' ? 'Exported' : 'CSV downloaded'); } catch (e) { reportError(e); } setMenu(false); }}><Download size={16} /> Export as CSV</button>
          <button className="btn outline block" onClick={() => { setName(list.name); setRename(true); setMenu(false); }}><Pencil size={16} /> Rename list</button>
          <button className="btn outline block danger-text" onClick={() => { setDel(true); setMenu(false); }}><Trash2 size={16} /> Delete list</button>
        </div>
      </Sheet>
      <Sheet open={rename} onClose={() => setRename(false)} title="Rename list">
        <TextField label="Name" value={name} onChange={setName} required max={80} />
        <button className="btn block" disabled={!name.trim()} onClick={async () => { await renameGroceryList(list.id, name).catch(reportError); setRename(false); }}>Save</button>
      </Sheet>
      <ConfirmSheet open={del} title="Delete this list?" text={`"${list.name}" and its ${items.length} items will be deleted.`} confirmLabel="Delete list" danger onCancel={() => setDel(false)} onConfirm={async () => { try { await deleteGroceryList(list.id); toast('List deleted'); nav('/grocery', { replace: true }); } catch (e) { reportError(e); } }} />
      <AddStaplesSheet open={staples} onClose={() => setStaples(false)} listId={list.id} />
      <ConfirmSheet open={pantry} title="Add bought items to your kitchen?" text={`${bought.length} purchased item${bought.length === 1 ? '' : 's'} will be added to your Kitchen inventory (with today's date) and removed from this list. You can add expiry dates there.`} confirmLabel="Move to kitchen" onCancel={() => setPantry(false)} onConfirm={async () => {
        try {
          for (const i of bought) {
            const ing = i.ingredientId ? getIngredient(i.ingredientId) : undefined;
            const loc = ing && ['vegetables', 'fruits', 'dairy-eggs', 'animal-protein', 'plant-protein'].includes(ing.group) && !/(canned|dry|frozen)/i.test(ing.name) ? 'fridge' : ing?.name.includes('frozen') ? 'freezer' : 'pantry';
            await saveInventoryItem({ name: i.name, ...(i.ingredientId ? { ingredientId: i.ingredientId } : {}), qty: i.qty ?? 1, unit: i.qty === null ? 'piece' : i.unit, purchaseDate: dayKey(), expiryDate: null, location: loc, notes: '' });
          }
          await clearPurchased(list.id);
          toast('Added to your kitchen');
        } catch (e) { reportError(e); }
        setPantry(false);
      }} />
    </main>
  );
}

function ItemSheet({ listId, item, onClose }: { listId: string; item: GroceryItem | null; onClose: () => void }) {
  const [name, setName] = useState(item?.name ?? '');
  const [ingredientId, setIngredientId] = useState<string | undefined>(item?.ingredientId);
  const [qty, setQty] = useState(item?.qty !== null && item?.qty !== undefined ? String(item.qty) : '');
  const [unit, setUnit] = useState<Unit>(item?.unit ?? 'piece');
  const [cat, setCat] = useState<GroceryCategory>(item?.category ?? 'other');
  const [price, setPrice] = useState(item?.price !== null && item?.price !== undefined ? String(item.price) : '');
  const [notes, setNotes] = useState(item?.notes ?? '');
  const [del, setDel] = useState(false);
  const q = parseNum(qty);
  const p = parseNum(price);
  const valid = name.trim().length > 0 && (qty.trim() === '' || (q !== null && q > 0)) && (price.trim() === '' || (p !== null && p >= 0));
  const save = async (andStaple = false) => {
    try {
      const patch = { name: name.trim(), ingredientId, qty: qty.trim() === '' ? null : q, unit, category: cat, price: price.trim() === '' ? null : p, notes: notes.trim() };
      if (item) await updateItem(item.id, patch);
      else {
        const res = await addItems(listId, [{ ...patch, ingredientId: ingredientId ?? matchIngredient(name)?.id }]);
        toast(res.merged ? 'Combined with an existing item' : 'Item added');
      }
      if (andStaple) { await saveStaple({ name: patch.name, ingredientId, qty: patch.qty, unit, category: cat }); toast('Saved to staples'); }
      onClose();
    } catch (e) { reportError(e); }
  };
  return (
    <Sheet open onClose={onClose} title={item ? 'Edit item' : 'Add item'}>
      <IngredientInput label="Item" value={name} required onChange={(v) => { setName(v); setIngredientId(undefined); }} onPick={(ing) => { setIngredientId(ing.id); setCat(ing.grocery); }} />
      <div className="grid-2">
        <NumberField label="Quantity" value={qty} onChange={setQty} min={0} />
        <SelectField label="Unit" value={unit} onChange={setUnit} options={UNITS.map((u) => ({ value: u, label: UNIT_PICK_LABEL[u] }))} />
      </div>
      <SelectField label="Category" value={cat} onChange={setCat} options={GROCERY_CATEGORIES.map((c) => ({ value: c.id, label: c.label }))} />
      <NumberField label="Estimated price" value={price} onChange={setPrice} min={0} hint="Your own estimate, used for list totals and budget planning." />
      <TextField label="Notes" value={notes} onChange={setNotes} max={300} placeholder="e.g. ripe, loose not bagged" />
      <div className="grid-2">
        <button className="btn outline" disabled={!valid} onClick={() => save(true)}><Star size={15} /> Save + staple</button>
        <button className="btn" disabled={!valid} onClick={() => save()}>{item ? 'Save' : 'Add'}</button>
      </div>
      {item && <button className="btn ghost block danger-text" style={{ marginTop: 8 }} onClick={() => setDel(true)}><Trash2 size={15} /> Remove item</button>}
      <ConfirmSheet open={del} title="Remove item?" text={`Remove "${item?.name}" from this list?`} confirmLabel="Remove" danger onCancel={() => setDel(false)} onConfirm={async () => { if (item) await removeItem(item.id).catch(reportError); setDel(false); onClose(); }} />
    </Sheet>
  );
}

function AddStaplesSheet({ open, onClose, listId }: { open: boolean; onClose: () => void; listId: string }) {
  const staples = useLive(listStaples, [open], ['staples']);
  const [sel, setSel] = useState<string[]>([]);
  return (
    <Sheet open={open} onClose={onClose} title="Add from staples">
      {!staples.value?.length ? (
        <p className="small muted">No staples yet. When adding or editing an item, tap "Save + staple" to keep it here.</p>
      ) : (
        <>
          <div className="list-scroll">
            {staples.value.map((s) => {
              const on = sel.includes(s.id);
              return (
                <button key={s.id} className={`check-row ${on ? 'done' : ''}`} aria-pressed={on} onClick={() => setSel(on ? sel.filter((x) => x !== s.id) : [...sel, s.id])}>
                  <span className="box">✓</span>
                  <span className="label" style={{ textDecoration: 'none', color: 'var(--text)' }}>{s.name}<div className="sub">{s.qty !== null ? formatAmount(s.qty, s.unit) : ''}</div></span>
                </button>
              );
            })}
          </div>
          <button className="btn block" style={{ marginTop: 12 }} disabled={!sel.length} onClick={async () => { try { const r = await addStaplesToList(listId, sel); toast(`${r.created + r.merged} item${r.created + r.merged === 1 ? '' : 's'} added`); setSel([]); onClose(); } catch (e) { reportError(e); } }}>Add {sel.length || ''} to list</button>
        </>
      )}
    </Sheet>
  );
}
