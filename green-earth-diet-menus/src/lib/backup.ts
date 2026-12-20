// Full JSON backup and restore of everything the user has saved on this device.
import { emitChange, getDB } from '../db/db';
import { ALL_STORES, DB_VERSION, KEY_PATH, type StoreName, type StoreValue } from '../db/schema';
import { VALIDATORS } from '../db/validate';
import { getSettings, sanitizeSettings, setSettings, type AppSettings } from './settings';

export const BACKUP_APP_ID = 'green-earth-diet-menus';
export const BACKUP_FORMAT = 1;
const MAX_BYTES = 40 * 1024 * 1024;

export type BackupData = { [S in StoreName]: StoreValue<S>[] };
export interface BackupFile {
  app: typeof BACKUP_APP_ID;
  format: number;
  schemaVersion: number;
  exportedAt: string;
  settings: AppSettings;
  data: BackupData;
}

export async function createBackup(): Promise<BackupFile> {
  const db = await getDB();
  const entries = await Promise.all(ALL_STORES.map(async (s) => [s, await db.getAll(s)] as const));
  return {
    app: BACKUP_APP_ID,
    format: BACKUP_FORMAT,
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    settings: { ...getSettings(), onboarded: true },
    data: Object.fromEntries(entries) as unknown as BackupData,
  };
}

export type ValidationResult =
  | { ok: true; backup: BackupFile; counts: Partial<Record<StoreName, number>>; skipped: number }
  | { ok: false; error: string };

/**
 * Checks a parsed backup. The structure must be right; individual records that fail
 * validation are skipped (and counted) so one damaged entry does not block a restore.
 * A store that is present but not an array, or where most records are invalid, fails the whole file.
 */
export function validateBackup(raw: unknown): ValidationResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { ok: false, error: 'This file is not a Green Earth Diet Menus backup.' };
  const o = raw as Record<string, unknown>;
  if (o.app !== BACKUP_APP_ID) return { ok: false, error: 'This file is not a Green Earth Diet Menus backup.' };
  if (typeof o.format !== 'number' || o.format > BACKUP_FORMAT) return { ok: false, error: 'This backup was made by a newer version of the app. Please update the app first.' };
  if (typeof o.schemaVersion === 'number' && o.schemaVersion > DB_VERSION) return { ok: false, error: 'This backup was made by a newer version of the app. Please update the app first.' };
  const d = o.data;
  if (!d || typeof d !== 'object' || Array.isArray(d)) return { ok: false, error: 'The backup has no data section, so it may be damaged.' };
  const data = {} as Record<StoreName, unknown[]>;
  const counts: Partial<Record<StoreName, number>> = {};
  let skipped = 0;
  for (const s of ALL_STORES) {
    const list = (d as Record<string, unknown>)[s];
    if (list === undefined) {
      data[s] = [];
      continue;
    }
    if (!Array.isArray(list) || list.length > 200000) return { ok: false, error: `The "${s}" section of this backup is damaged.` };
    const good = list.filter((x) => VALIDATORS[s](x));
    const bad = list.length - good.length;
    if (list.length >= 5 && bad / list.length > 0.5) return { ok: false, error: `Most records in the "${s}" section are invalid, so the backup looks corrupted.` };
    skipped += bad;
    // drop duplicate keys inside the file
    const seen = new Set<string>();
    data[s] = good.filter((x) => {
      const k = String((x as Record<string, unknown>)[KEY_PATH[s]]);
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    counts[s] = data[s].length;
  }
  return {
    ok: true,
    backup: {
      app: BACKUP_APP_ID,
      format: o.format,
      schemaVersion: typeof o.schemaVersion === 'number' ? o.schemaVersion : DB_VERSION,
      exportedAt: typeof o.exportedAt === 'string' ? o.exportedAt.slice(0, 40) : '',
      settings: sanitizeSettings(o.settings),
      data: data as unknown as BackupData,
    },
    counts,
    skipped,
  };
}

export function parseBackupText(text: string): ValidationResult {
  if (text.length > MAX_BYTES) return { ok: false, error: 'This file is too large to be a backup from this app.' };
  if (!text.trim()) return { ok: false, error: 'This file is empty.' };
  try {
    return validateBackup(JSON.parse(text));
  } catch {
    return { ok: false, error: 'This file could not be read. It may be damaged or not a JSON backup from this app.' };
  }
}

/**
 * Restores a validated backup in ONE transaction, so if anything fails the database is left exactly as it was.
 * - merge: keeps current data; records with the same id are replaced only if the backup copy is newer.
 * - replace: clears current data first (the UI asks the user to confirm).
 */
export async function restoreBackup(b: BackupFile, mode: 'merge' | 'replace', includeSettings = true) {
  const db = await getDB();
  const tx = db.transaction(ALL_STORES, 'readwrite');
  try {
    if (mode === 'replace') for (const s of ALL_STORES) await tx.objectStore(s).clear();
    for (const s of ALL_STORES) {
      const os = tx.objectStore(s);
      for (const rec of b.data[s] as unknown as Record<string, unknown>[]) {
        if (mode === 'merge') {
          const cur = (await os.get(String(rec[KEY_PATH[s]]))) as Record<string, unknown> | undefined;
          if (cur && Number(cur.updatedAt ?? cur.createdAt ?? 0) > Number(rec.updatedAt ?? rec.createdAt ?? 0)) continue;
        }
        await os.put(rec as never);
      }
    }
    await tx.done;
  } catch (e) {
    try {
      tx.abort();
    } catch {
      /* already finished */
    }
    throw e;
  }
  if (includeSettings) setSettings({ ...b.settings, onboarded: true });
  emitChange(...ALL_STORES);
}

export function backupFileName() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `green-earth-backup-${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}.json`;
}
