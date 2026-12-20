// Reusable action sheets: add a recipe to the plan or to a grocery list, and ingredient name input.
import { useEffect, useId, useMemo, useState } from 'react';
import { INGREDIENTS } from '../content/ingredients';
import type { Ingredient, Recipe } from '../content/types';
import { SLOTS, type Slot } from '../db/schema';
import { addDays, dayKey, fmtDay } from '../lib/dates';
import { addPlannedMeal } from '../services/planner';
import { addItems, createGroceryList, itemsFromRecipes, listGroceryLists } from '../services/grocery';
import { formatAmount, toSystem } from '../lib/units';
import { useSettings } from '../lib/settings';
import { getIngredient } from '../content/ingredients';
import { reportError, toast } from './Toast';
import { Link } from 'react-router-dom';
import type { CollectionItemKind } from '../db/schema';
import { listCollections, toggleInCollection } from '../services/misc';
import { useLive } from '../lib/hooks';
import { DateField, SelectField, Sheet, Stepper } from './ui';

export function defaultSlotFor(r: Recipe): Slot {
  return r.category === 'snack' ? 'afternoon-snack' : r.category;
}

export function AddToPlanSheet({ open, onClose, recipe, initialDate, initialSlot, initialServings }: { open: boolean; onClose: () => void; recipe: Recipe; initialDate?: string; initialSlot?: Slot; initialServings?: number }) {
  const [date, setDate] = useState(initialDate ?? dayKey());
  const [slot, setSlot] = useState<Slot>(initialSlot ?? defaultSlotFor(recipe));
  const [servings, setServings] = useState(initialServings ?? recipe.servings);
  useEffect(() => {
    if (open) {
      setDate(initialDate ?? dayKey());
      setSlot(initialSlot ?? defaultSlotFor(recipe));
      setServings(initialServings ?? recipe.servings);
    }
  }, [open, recipe, initialDate, initialSlot, initialServings]);
  const quick = [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(dayKey(), i));
  return (
    <Sheet open={open} onClose={onClose} title="Add to meal plan">
      <p className="muted small">{recipe.name}</p>
      <div className="chips" style={{ marginBottom: 12 }}>
        {quick.map((d, i) => (
          <button key={d} className={`chip ${date === d ? 'active' : ''}`} onClick={() => setDate(d)}>
            {i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : fmtDay(d, { weekday: 'short', day: 'numeric' })}
          </button>
        ))}
      </div>
      <DateField label="Date" value={date} onChange={(v) => v && setDate(v)} required />
      <SelectField label="Meal" value={slot} onChange={setSlot} options={SLOTS.map((s) => ({ value: s.id, label: s.label }))} />
      <div className="row between" style={{ marginBottom: 16 }}>
        <div>
          <div className="bold small">Servings to prepare</div>
          <div className="tiny muted">Used for grocery quantities</div>
        </div>
        <Stepper value={servings} onChange={setServings} min={1} max={20} label="servings" />
      </div>
      <button
        className="btn block"
        onClick={async () => {
          try {
            await addPlannedMeal({ date, slot, recipeId: recipe.id, servings });
            toast(`Added to ${fmtDay(date)}`);
            onClose();
          } catch (e) {
            reportError(e);
          }
        }}
      >
        Add to plan
      </button>
    </Sheet>
  );
}

export function AddToGrocerySheet({ open, onClose, recipe, servings, haveIds }: { open: boolean; onClose: () => void; recipe: Recipe; servings: number; haveIds?: Set<string> }) {
  const settings = useSettings();
  const [lists, setLists] = useState<{ id: string; name: string }[] | null>(null);
  const [listId, setListId] = useState('new');
  const [skip, setSkip] = useState<Set<string>>(new Set());
  useEffect(() => {
    if (!open) return;
    setSkip(new Set(haveIds ?? []));
    listGroceryLists().then((l) => {
      setLists(l);
      setListId(l[0]?.id ?? 'new');
    }, reportError);
  }, [open, haveIds]);
  const items = useMemo(() => itemsFromRecipes([{ recipe, servings }]), [recipe, servings]);
  return (
    <Sheet open={open} onClose={onClose} title="Add ingredients to grocery list">
      <p className="muted small">
        {recipe.name} · {servings} serving{servings === 1 ? '' : 's'}. Untick anything you already have.
      </p>
      {lists && (
        <SelectField label="List" value={listId} onChange={setListId} options={[...lists.map((l) => ({ value: l.id, label: l.name })), { value: 'new', label: '+ New list' }]} />
      )}
      <div className="list-scroll" style={{ marginBottom: 12 }}>
        {items.map((it) => {
          const id = it.ingredientId ?? it.name;
          const on = !skip.has(id);
          const q = it.qty !== null ? toSystem(it.qty, it.unit, settings.units) : null;
          return (
            <button key={id} className={`check-row ${on ? '' : 'done'}`} onClick={() => setSkip((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; })} aria-pressed={on}>
              <span className="box" style={on ? { background: 'var(--primary)', borderColor: 'var(--primary)', color: 'var(--on-primary)' } : undefined}>✓</span>
              <span className="label">
                {it.name}
                <div className="sub">{q ? formatAmount(q.qty, q.unit) : ''}{haveIds?.has(id) ? ' · in your kitchen' : ''}</div>
              </span>
            </button>
          );
        })}
      </div>
      <button
        className="btn block"
        disabled={items.every((i) => skip.has(i.ingredientId ?? i.name))}
        onClick={async () => {
          try {
            let target = listId;
            if (target === 'new') target = (await createGroceryList(`Shopping ${fmtDay(dayKey(), { month: 'short', day: 'numeric' })}`)).id;
            const res = await addItems(target, items.filter((i) => !skip.has(i.ingredientId ?? i.name)));
            toast(`${res.created} added${res.merged ? `, ${res.merged} combined with existing items` : ''}`);
            onClose();
          } catch (e) {
            reportError(e);
          }
        }}
      >
        Add to list
      </button>
    </Sheet>
  );
}

/** Text input with suggestions from the ingredient library. Free text is always allowed. */
export function IngredientInput({ label, value, onChange, onPick, required }: { label: string; value: string; onChange: (v: string) => void; onPick?: (i: Ingredient) => void; required?: boolean }) {
  const id = useId();
  const [focus, setFocus] = useState(false);
  const matches = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (q.length < 2) return [];
    return INGREDIENTS.filter((i) => i.id !== 'water' && (i.name.toLowerCase().includes(q) || i.aliases?.some((a) => a.includes(q)))).slice(0, 6);
  }, [value]);
  const exact = matches.length === 1 && matches[0].name.toLowerCase() === value.trim().toLowerCase();
  return (
    <>
      <label className="field" htmlFor={id}>
        <span>
          {label}
          {required ? '' : ' (optional)'}
        </span>
        <input id={id} className="input" value={value} maxLength={120} autoComplete="off" onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} onChange={(e) => onChange(e.target.value)} />
      </label>
      {focus && matches.length > 0 && !exact && (
        <div className="ac-list" role="listbox" aria-label="Ingredient suggestions">
          {matches.map((m) => (
            <button
              key={m.id}
              role="option"
              aria-selected={false}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                onChange(m.name);
                onPick?.(m);
                setFocus(false);
              }}
            >
              {m.name}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

export function ingredientDisplayName(id: string) {
  return getIngredient(id)?.name ?? id;
}

/** Add or remove a recipe, article or ingredient from the user's own collections. */
export function CollectionSheet({ open, onClose, kind, refId }: { open: boolean; onClose: () => void; kind: CollectionItemKind; refId: string }) {
  const cols = useLive(listCollections, [], ['collections']);
  return (
    <Sheet open={open} onClose={onClose} title="Save to a collection">
      {!cols.value?.length ? (
        <p className="small muted">You have no collections yet. <Link to="/collections" onClick={onClose}>Create one</Link>.</p>
      ) : (
        cols.value.map((c) => {
          const on = c.items.some((i) => i.kind === kind && i.refId === refId);
          return (
            <button key={c.id} className={`check-row ${on ? 'done' : ''}`} style={{ textDecoration: 'none' }} aria-pressed={on} onClick={async () => { try { const v = await toggleInCollection(c.id, kind, refId); toast(v ? `Added to ${c.name}` : `Removed from ${c.name}`); } catch (e) { reportError(e); } }}>
              <span className="box">✓</span>
              <span className="label" style={{ textDecoration: 'none', color: 'var(--text)' }}>{c.name}<div className="sub">{c.items.length} item{c.items.length === 1 ? '' : 's'}</div></span>
            </button>
          );
        })
      )}
      <Link to="/collections" className="btn outline block" style={{ marginTop: 12 }} onClick={onClose}>Manage collections</Link>
    </Sheet>
  );
}
