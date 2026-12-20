import { useCallback, useEffect, useRef, useState } from 'react';
import { getProfile, onDataChange } from '../db/db';
import type { UserProfile } from '../db/schema';
import { loadAll } from './engine';
import { levelFor, streaks, totalXp, type AllData } from './progress';

export interface UserData {
  all: AllData;
  profile: UserProfile | null;
  xp: number;
  level: ReturnType<typeof levelFor>;
  streak: ReturnType<typeof streaks>;
}

/** Loads all user data and refreshes whenever the database changes. */
export function useUserData() {
  const [data, setData] = useState<UserData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const live = useRef(true);
  const load = useCallback(async () => {
    try {
      const [all, profile] = await Promise.all([loadAll(), getProfile()]);
      const xp = totalXp(all.activity);
      if (live.current) setData({ all, profile, xp, level: levelFor(xp), streak: streaks(all.activity) });
    } catch (e) {
      console.error(e);
      if (live.current) setError('Your learning data could not be loaded. Please restart the app.');
    }
  }, []);
  useEffect(() => {
    live.current = true;
    load();
    const off = onDataChange(load);
    return () => {
      live.current = false;
      off();
    };
  }, [load]);
  return { data, error, reload: load };
}

/** Simple async loader. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]) {
  const [state, setState] = useState<{ loading: boolean; value?: T; error?: string }>({ loading: true });
  useEffect(() => {
    let live = true;
    setState((s) => ({ ...s, loading: true }));
    const run = () =>
      fn().then(
        (value) => live && setState({ loading: false, value }),
        (e) => {
          console.error(e);
          if (live) setState({ loading: false, error: 'Something went wrong while loading.' });
        },
      );
    run();
    const off = onDataChange(run);
    return () => {
      live = false;
      off();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return state;
}

/** Persist simple calculator inputs between visits (lightweight, in LocalStorage). */
export function usePersistentState<T>(key: string, initial: T) {
  const fullKey = `lce.inputs.${key}`;
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(fullKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(initial)) return (Array.isArray(parsed) ? parsed : initial) as T;
        if (parsed && typeof parsed === 'object' && typeof initial === 'object') return { ...(initial as object), ...parsed } as T;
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
