// Lightweight preferences in LocalStorage. Structured data lives in IndexedDB.
import { useSyncExternalStore } from 'react';

export interface AppSettings {
  theme: 'system' | 'light' | 'dark';
  textSize: 'normal' | 'large';
  onboarded: boolean;
  currency: string;
  defaultTariff: number;
  defaultEmissionFactor: number;
  reduceMotion: boolean;
}

const KEY = 'lce.settings.v1';
export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  textSize: 'normal',
  onboarded: false,
  currency: '',
  defaultTariff: 0.15,
  defaultEmissionFactor: 0.45,
  reduceMotion: false,
};

function read(): AppSettings {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    return sanitizeSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function sanitizeSettings(v: unknown): AppSettings {
  const o = (v && typeof v === 'object' ? v : {}) as Record<string, unknown>;
  const num = (x: unknown, d: number, min: number, max: number) => (typeof x === 'number' && Number.isFinite(x) && x >= min && x <= max ? x : d);
  return {
    theme: o.theme === 'light' || o.theme === 'dark' || o.theme === 'system' ? o.theme : DEFAULT_SETTINGS.theme,
    textSize: o.textSize === 'large' ? 'large' : 'normal',
    onboarded: o.onboarded === true,
    currency: typeof o.currency === 'string' ? o.currency.slice(0, 4) : '',
    defaultTariff: num(o.defaultTariff, DEFAULT_SETTINGS.defaultTariff, 0, 100000),
    defaultEmissionFactor: num(o.defaultEmissionFactor, DEFAULT_SETTINGS.defaultEmissionFactor, 0, 5),
    reduceMotion: o.reduceMotion === true,
  };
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

export function money(n: number | null | undefined, currency: string) {
  if (n === null || n === undefined || !Number.isFinite(n)) return '—';
  const v = n.toLocaleString(undefined, { maximumFractionDigits: 2, minimumFractionDigits: n < 100 ? 2 : 0 });
  return currency ? `${currency} ${v}` : v;
}
