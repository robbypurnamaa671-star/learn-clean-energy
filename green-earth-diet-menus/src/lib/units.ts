// Quantity handling: scaling, combining compatible units, and display formatting.
import type { Unit } from '../content/types';

export type Dimension = 'mass' | 'volume' | 'count';

/** Base unit factor: grams for mass, millilitres for volume. Count units only combine with themselves. */
const FACTORS: Partial<Record<Unit, { dim: 'mass' | 'volume'; f: number }>> = {
  g: { dim: 'mass', f: 1 },
  kg: { dim: 'mass', f: 1000 },
  oz: { dim: 'mass', f: 28.3495 },
  lb: { dim: 'mass', f: 453.592 },
  ml: { dim: 'volume', f: 1 },
  l: { dim: 'volume', f: 1000 },
  tsp: { dim: 'volume', f: 4.92892 },
  tbsp: { dim: 'volume', f: 14.7868 },
  cup: { dim: 'volume', f: 236.588 },
};

export const UNITS: Unit[] = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'piece', 'clove', 'slice', 'can', 'bunch', 'handful', 'pinch', 'oz', 'lb'];
export const UNIT_LABEL: Record<Unit, [string, string]> = {
  g: ['g', 'g'], kg: ['kg', 'kg'], ml: ['ml', 'ml'], l: ['l', 'l'], tsp: ['tsp', 'tsp'], tbsp: ['tbsp', 'tbsp'], cup: ['cup', 'cups'],
  piece: ['', ''], clove: ['clove', 'cloves'], slice: ['slice', 'slices'], pinch: ['pinch', 'pinches'], can: ['can', 'cans'],
  handful: ['handful', 'handfuls'], bunch: ['bunch', 'bunches'], oz: ['oz', 'oz'], lb: ['lb', 'lb'],
};
/** Labels for pickers, where "piece" must be visible. */
export const UNIT_PICK_LABEL: Record<Unit, string> = { ...Object.fromEntries(UNITS.map((u) => [u, u])), piece: 'piece(s)' } as Record<Unit, string>;

export function isUnit(u: unknown): u is Unit {
  return typeof u === 'string' && (UNITS as string[]).includes(u);
}

export function dimensionOf(u: Unit): Dimension {
  return FACTORS[u]?.dim ?? 'count';
}

/** Can a quantity in unit a be safely added to a quantity in unit b? */
export function compatible(a: Unit, b: Unit): boolean {
  if (a === b) return true;
  const fa = FACTORS[a];
  const fb = FACTORS[b];
  return !!fa && !!fb && fa.dim === fb.dim;
}

export function convert(qty: number, from: Unit, to: Unit): number | null {
  if (from === to) return qty;
  const fa = FACTORS[from];
  const fb = FACTORS[to];
  if (!fa || !fb || fa.dim !== fb.dim) return null;
  return (qty * fa.f) / fb.f;
}

/** Adds b to a. Returns null when the units cannot be combined safely. */
export function addQuantities(a: { qty: number; unit: Unit }, b: { qty: number; unit: Unit }): { qty: number; unit: Unit } | null {
  if (a.unit === b.unit) return { qty: a.qty + b.qty, unit: a.unit };
  const conv = convert(b.qty, b.unit, a.unit);
  if (conv === null) return null;
  // Keep the "larger" unit when mixing spoon and cup measures, so the total reads naturally.
  const total = a.qty + conv;
  return tidyUnit({ qty: total, unit: a.unit });
}

/** Move small-unit totals to a friendlier unit (e.g. 1500 g → 1.5 kg, 48 tsp → 1 cup). */
export function tidyUnit(q: { qty: number; unit: Unit }): { qty: number; unit: Unit } {
  const { qty, unit } = q;
  if (unit === 'g' && qty >= 1000) return { qty: qty / 1000, unit: 'kg' };
  if (unit === 'ml' && qty >= 1000) return { qty: qty / 1000, unit: 'l' };
  if (unit === 'tsp' && qty >= 3) return tidyUnit({ qty: qty / 3, unit: 'tbsp' });
  if (unit === 'tbsp' && qty >= 8) return { qty: qty / 16, unit: 'cup' };
  return q;
}

const FRACTIONS: [number, string][] = [
  [0.125, '⅛'], [0.25, '¼'], [0.333, '⅓'], [0.5, '½'], [0.667, '⅔'], [0.75, '¾'],
];

/** Kitchen-friendly number: fractions for spoon/cup/count units, sensible rounding for weights. */
export function formatQty(qty: number, unit: Unit): string {
  if (!Number.isFinite(qty) || qty <= 0) return '';
  if (unit === 'g' || unit === 'ml') {
    const r = qty >= 100 ? Math.round(qty / 5) * 5 : qty >= 10 ? Math.round(qty) : Math.round(qty * 10) / 10;
    return r.toLocaleString();
  }
  if (unit === 'kg' || unit === 'l' || unit === 'lb' || unit === 'oz') return (Math.round(qty * 100) / 100).toLocaleString();
  const whole = Math.floor(qty + 0.04);
  const frac = qty - whole;
  let best = '';
  let bestErr = 0.06;
  for (const [v, s] of FRACTIONS) {
    const err = Math.abs(frac - v);
    if (err < bestErr) {
      best = s;
      bestErr = err;
    }
  }
  if (frac < 0.06) return String(whole || (qty > 0 ? Math.round(qty * 100) / 100 : 0));
  if (best) return whole ? `${whole} ${best}` : best;
  return (Math.round(qty * 10) / 10).toLocaleString();
}

export function unitLabel(unit: Unit, qty: number) {
  const [one, many] = UNIT_LABEL[unit];
  return qty > 1.001 ? many : one;
}

export function formatAmount(qty: number, unit: Unit): string {
  if (unit === 'pinch' && qty <= 1) return 'a pinch';
  const n = formatQty(qty, unit);
  const u = unitLabel(unit, qty);
  return u ? `${n} ${u}` : n;
}

/** Convert to the user's preferred measurement system for display only. */
export function toSystem(qty: number, unit: Unit, system: 'metric' | 'us'): { qty: number; unit: Unit } {
  if (system === 'us') {
    if (unit === 'g') return qty >= 454 ? { qty: qty / 453.592, unit: 'lb' } : { qty: qty / 28.3495, unit: 'oz' };
    if (unit === 'kg') return { qty: (qty * 1000) / 453.592, unit: 'lb' };
    if (unit === 'ml') {
      if (qty >= 60) return { qty: qty / 236.588, unit: 'cup' };
      if (qty >= 14) return { qty: qty / 14.7868, unit: 'tbsp' };
      return { qty: qty / 4.92892, unit: 'tsp' };
    }
    if (unit === 'l') return { qty: (qty * 1000) / 236.588, unit: 'cup' };
  } else {
    if (unit === 'oz') return { qty: qty * 28.3495, unit: 'g' };
    if (unit === 'lb') return { qty: qty * 453.592, unit: 'g' };
    if (unit === 'cup') return { qty: qty * 236.588, unit: 'ml' };
  }
  return { qty, unit };
}

/** Parse a user-typed number ("1,5", " 2 ") into a finite number or null. */
export function parseNum(v: string | number | null | undefined): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (v === null || v === undefined) return null;
  const s = String(v).trim().replace(',', '.');
  if (s === '') return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}
