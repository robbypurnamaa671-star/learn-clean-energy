import { useCallback, useEffect, useRef, useState } from 'react';
import type { Recipe } from '../content/types';
import { onDataChange } from '../db/db';
import type { StoreName } from '../db/schema';
import { getAllRecipes, getRecipeMap } from '../services/recipes';

/**
 * Loads data and reloads it whenever one of the given stores changes (any store if none given).
 * Keeps the previous value while reloading so screens do not flash.
 */
export function useLive<T>(fn: () => Promise<T>, deps: unknown[], stores?: StoreName[]) {
  const [state, setState] = useState<{ loading: boolean; value?: T; error?: string }>({ loading: true });
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const storesKey = stores?.join(',') ?? '*';
  const run = useCallback(() => fnRef.current(), []);
  useEffect(() => {
    let live = true;
    const load = () =>
      run().then(
        (value) => live && setState({ loading: false, value }),
        (e) => {
          console.error(e);
          if (live) setState((s) => ({ ...s, loading: false, error: 'Something went wrong while loading your data.' }));
        },
      );
    setState((s) => ({ ...s, loading: true }));
    load();
    const off = onDataChange((changed) => {
      if (storesKey === '*' || changed.some((c) => storesKey.split(',').includes(c))) load();
    });
    return () => {
      live = false;
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, storesKey]);
  return state;
}

export function useRecipeMap() {
  return useLive<Record<string, Recipe>>(getRecipeMap, [], ['customRecipes']).value;
}
export function useAllRecipes() {
  return useLive<Recipe[]>(getAllRecipes, [], ['customRecipes']).value;
}

/** Persist simple form inputs between visits (calculators), in LocalStorage. */
export function usePersistentState<T>(key: string, initial: T) {
  const fullKey = `ged.inputs.${key}`;
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(fullKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(initial)) return (Array.isArray(parsed) ? parsed : initial) as T;
        if (parsed && typeof parsed === 'object' && typeof initial === 'object') return { ...(initial as object), ...parsed } as T;
        if (typeof parsed === typeof initial) return parsed as T;
      }
    } catch {
      /* ignore */
    }
    return initial;
  });
  useEffect(() => {
    try {
      localStorage.setItem(fullKey, JSON.stringify(v));
    } catch {
      /* ignore */
    }
  }, [fullKey, v]);
  return [v, setV] as const;
}
