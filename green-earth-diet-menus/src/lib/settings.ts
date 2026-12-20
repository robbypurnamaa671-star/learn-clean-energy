// Lightweight preferences in LocalStorage. Structured records live in IndexedDB.
import { useSyncExternalStore } from 'react';

export type Region = 'north-temperate' | 'south-temperate' | 'generic';
export interface AppSettings {
  theme: 'system' | 'light' | 'dark';
  onboarded: boolean;
  currency: string;
  units: 'metric' | 'us';
  /** Personal hydration goal in ml; null until the user sets one. */
  waterGoalMl: number | null;
  /** Optional personal calorie reference for the tracker; null hides it. */
  calorieTarget: number | null;
  trackFiber: boolean;
  region: Region;
  weekStart: 0 | 1;
  budgetWeekly: number | null;
  budgetMonthly: number | null;
  budgetPerMeal: number | null;
  notifyWater: boolean;
  notifyPlanning: boolean;
  notifyExpiry: boolean;
  /** Daily reminder time, "HH:MM". */
  reminderTime: string;
  /** Days before an expiry date to start showing "use soon". */
  expiryWarnDays: number;
}

const KEY = 'ged.settings.v1';
export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  onboarded: false,
  currency: 'USD',
  units: 'metric',
  waterGoalMl: null,
  calorieTarget: null,
  trackFiber: true,
  region: 'north-temperate',
  weekStart: 1,
  budgetWeekly: null,
  budgetMonthly: null,
  budgetPerMeal: null,
  notifyWater: false,
  notifyPlanning: false,
  notifyExpiry: false,
  reminderTime: '09:00',
  expiryWarnDays: 3,
};

export const CURRENCIES = ['USD', 'EUR', 'GBP', 'IDR', 'INR', 'JPY', 'CNY', 'AUD', 'CAD', 'NZD', 'SGD', 'MYR', 'PHP', 'THB', 'VND', 'BRL', 'MXN', 'ZAR', 'NGN', 'KES', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'KRW', 'TRY', 'AED', 'SAR', 'EGP'];

export function sanitizeSettings(v: unknown): AppSettings {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const D = DEFAULT_SETTINGS;
  const numOrNull = (x: unknown, min: number, max: number) => (typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max ? x : null);
  const b = (x: unknown, d: boolean) => (typeof x === 'boolean' ? x : d);
  return {
    theme: o.theme === 'light' || o.theme === 'dark' || o.theme === 'system' ? o.theme : D.theme,
    onboarded: o.onboarded === true,
    currency: typeof o.currency === 'string' && /^[A-Z]{3}$/.test(o.currency) ? o.currency : D.currency,
    units: o.units === 'us' ? 'us' : 'metric',
    waterGoalMl: numOrNull(o.waterGoalMl, 250, 8000),
    calorieTarget: numOrNull(o.calorieTarget, 800, 6000),
    trackFiber: b(o.trackFiber, D.trackFiber),
    region: o.region === 'south-temperate' || o.region === 'generic' ? o.region : 'north-temperate',
    weekStart: o.weekStart === 0 ? 0 : 1,
    budgetWeekly: numOrNull(o.budgetWeekly, 0, 1e9),
    budgetMonthly: numOrNull(o.budgetMonthly, 0, 1e9),
    budgetPerMeal: numOrNull(o.budgetPerMeal, 0, 1e9),
    notifyWater: b(o.notifyWater, false),
    notifyPlanning: b(o.notifyPlanning, false),
    notifyExpiry: b(o.notifyExpiry, false),
    reminderTime: typeof o.reminderTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(o.reminderTime) ? o.reminderTime : D.reminderTime,
    expiryWarnDays: typeof o.expiryWarnDays === 'number' && o.expiryWarnDays >= 1 && o.expiryWarnDays <= 14 ? Math.round(o.expiryWarnDays) : D.expiryWarnDays,
  };
}

function read(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? sanitizeSettings(JSON.parse(raw)) : { ...DEFAULT_SETTINGS };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

let current = read();
const subs = new Set<() => void>();

export function getSettings() {
  return current;
}
export function setSettings(patch: Partial<AppSettings>) {
  current = sanitizeSettings({ ...current, ...patch });
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    /* storage full or unavailable: keep in memory */
  }
  subs.forEach((s) => s());
}
export function resetSettings() {
  setSettings({ ...DEFAULT_SETTINGS });
}
export function useSettings(): AppSettings {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb);
      return () => subs.delete(cb);
    },
    () => current,
  );
}

export function resolvedTheme(s: AppSettings): 'light' | 'dark' {
  if (s.theme !== 'system') return s.theme;
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Formats money in the user's currency. */
export function money(n: number | null | undefined, currency = current.currency) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency, maximumFractionDigits: currency === 'JPY' || currency === 'IDR' || currency === 'KRW' || currency === 'VND' ? 0 : 2 }).format(n);
  } catch {
    return `${currency} ${n.toFixed(2)}`;
  }
}

export function formatWater(ml: number, units = current.units) {
  if (units === 'us') return `${Math.round(ml / 29.5735)} fl oz`;
  return ml >= 1000 ? `${(ml / 1000).toLocaleString(undefined, { maximumFractionDigits: 2 })} L` : `${Math.round(ml)} ml`;
}
