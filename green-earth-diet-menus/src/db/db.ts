// Database access layer: opening, migrations, change events and generic CRUD.
import { openDB, type IDBPDatabase } from 'idb';
import { ALL_STORES, DB_NAME, DB_VERSION, type GreenEarthDB, type StoreName, type StoreValue } from './schema';
import { ValidationError, VALIDATORS } from './validate';

let dbp: Promise<IDBPDatabase<GreenEarthDB>> | null = null;

/**
 * Migrations run in order. Each step upgrades from version (n-1) to n.
 * Never edit a released step: add a new one and bump DB_VERSION.
 */
const MIGRATIONS: ((db: IDBPDatabase<GreenEarthDB>) => void)[] = [
  // v1: initial schema
  (db) => {
    db.createObjectStore('kv', { keyPath: 'id' });
    db.createObjectStore('customRecipes', { keyPath: 'id' });
    db.createObjectStore('favorites', { keyPath: 'key' }).createIndex('kind', 'kind');
    const cooked = db.createObjectStore('cooked', { keyPath: 'id' });
    cooked.createIndex('recipeId', 'recipeId');
    cooked.createIndex('date', 'date');
    db.createObjectStore('plannedMeals', { keyPath: 'id' }).createIndex('date', 'date');
    db.createObjectStore('templates', { keyPath: 'id' });
    db.createObjectStore('consumed', { keyPath: 'id' }).createIndex('date', 'date');
    db.createObjectStore('customFoods', { keyPath: 'id' });
    db.createObjectStore('groceryLists', { keyPath: 'id' });
    db.createObjectStore('groceryItems', { keyPath: 'id' }).createIndex('listId', 'listId');
    db.createObjectStore('staples', { keyPath: 'id' });
    db.createObjectStore('inventory', { keyPath: 'id' });
    db.createObjectStore('waste', { keyPath: 'id' }).createIndex('date', 'date');
    db.createObjectStore('water', { keyPath: 'id' }).createIndex('date', 'date');
    db.createObjectStore('expenses', { keyPath: 'id' }).createIndex('date', 'date');
    db.createObjectStore('articleProgress', { keyPath: 'articleId' });
    db.createObjectStore('collections', { keyPath: 'id' });
    db.createObjectStore('challengeRuns', { keyPath: 'id' });
    db.createObjectStore('calcHistory', { keyPath: 'id' });
    db.createObjectStore('prepSessions', { keyPath: 'id' });
  },
];

export function getDB() {
  if (!dbp) {
    dbp = openDB<GreenEarthDB>(DB_NAME, DB_VERSION, {
      upgrade(db, oldVersion) {
        for (let v = oldVersion; v < DB_VERSION; v++) MIGRATIONS[v](db);
      },
      blocking() {
        // A newer version of the app opened the database in another tab: let it upgrade.
        dbp?.then((d) => d.close());
        dbp = null;
      },
    }).catch((e) => {
      dbp = null;
      throw e;
    });
  }
  return dbp;
}

// ---------------- change events ----------------
type Listener = (stores: StoreName[]) => void;
const listeners = new Set<Listener>();
export function onDataChange(fn: Listener) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
let pending = new Set<StoreName>();
let scheduled = false;
export function emitChange(...stores: StoreName[]) {
  stores.forEach((s) => pending.add(s));
  if (scheduled) return;
  scheduled = true;
  queueMicrotask(() => {
    scheduled = false;
    const s = [...pending];
    pending = new Set();
    listeners.forEach((l) => l(s));
  });
}

// ---------------- helpers ----------------
export function uid(prefix = ''): string {
  const rnd = typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID().replace(/-/g, '').slice(0, 16) : Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  return prefix ? `${prefix}_${rnd}` : rnd;
}

export function validate<S extends StoreName>(store: S, value: unknown): asserts value is StoreValue<S> {
  if (!VALIDATORS[store](value)) throw new ValidationError(store);
}

// ---------------- generic CRUD ----------------
export async function getAll<S extends StoreName>(store: S): Promise<StoreValue<S>[]> {
  const db = await getDB();
  return (await db.getAll(store)) as StoreValue<S>[];
}

export async function getOne<S extends StoreName>(store: S, key: string): Promise<StoreValue<S> | undefined> {
  const db = await getDB();
  return (await db.get(store, key)) as StoreValue<S> | undefined;
}

export async function getByIndex<S extends 'cooked' | 'plannedMeals' | 'consumed' | 'groceryItems' | 'water' | 'waste' | 'expenses' | 'favorites'>(
  store: S,
  index: string,
  query: string | IDBKeyRange,
): Promise<StoreValue<S>[]> {
  const db = await getDB();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return (await (db as any).getAllFromIndex(store, index, query)) as StoreValue<S>[];
}

/** Date-range query on a store with a `date` index (inclusive). */
export async function getByDateRange<S extends 'cooked' | 'plannedMeals' | 'consumed' | 'water' | 'waste' | 'expenses'>(store: S, from: string, to: string) {
  return getByIndex(store, 'date', IDBKeyRange.bound(from, to));
}

const STAMPED = new Set<StoreName>(['kv', 'customRecipes', 'plannedMeals', 'templates', 'consumed', 'customFoods', 'groceryLists', 'groceryItems', 'staples', 'inventory', 'waste', 'expenses', 'collections', 'challengeRuns', 'prepSessions']);

function stamp<S extends StoreName>(store: S, value: StoreValue<S>, now: number): StoreValue<S> {
  const v = { ...value } as Record<string, unknown>;
  if (STAMPED.has(store)) {
    v.updatedAt = now;
    if (!(typeof v.createdAt === 'number' && v.createdAt > 0)) v.createdAt = now;
  } else if (store === 'articleProgress') {
    v.updatedAt = now;
  }
  validate(store, v);
  return v as StoreValue<S>;
}

/** Validates, stamps `updatedAt` (and `createdAt` when missing), then writes. */
export async function put<S extends StoreName>(store: S, value: StoreValue<S>): Promise<StoreValue<S>> {
  const v = stamp(store, value, Date.now());
  const db = await getDB();
  await db.put(store, v as never);
  emitChange(store);
  return v;
}

export async function putMany<S extends StoreName>(store: S, values: StoreValue<S>[]): Promise<void> {
  if (!values.length) return;
  const now = Date.now();
  const prepared = values.map((value) => stamp(store, value, now));
  const db = await getDB();
  const tx = db.transaction(store, 'readwrite');
  await Promise.all([...prepared.map((v) => tx.store.put(v as never)), tx.done]);
  emitChange(store);
}

export async function remove(store: StoreName, key: string) {
  const db = await getDB();
  await db.delete(store, key);
  emitChange(store);
}

export async function removeMany(store: StoreName, keys: string[]) {
  if (!keys.length) return;
  const db = await getDB();
  const tx = db.transaction(store, 'readwrite');
  await Promise.all([...keys.map((k) => tx.store.delete(k)), tx.done]);
  emitChange(store);
}

/** Wipes every store (used by "Delete all my data" and tests). */
export async function clearAllUserData() {
  const db = await getDB();
  const tx = db.transaction(ALL_STORES, 'readwrite');
  await Promise.all([...ALL_STORES.map((s) => tx.objectStore(s).clear()), tx.done]);
  emitChange(...ALL_STORES);
}
