import { useRef, useState } from 'react';
import { Download, FileSpreadsheet, ShieldCheck, Upload } from 'lucide-react';
import type { StoreName } from '../../db/schema';
import { backupFileName, createBackup, parseBackupText, restoreBackup, type BackupFile } from '../../lib/backup';
import { expensesCsv, mealPlanCsv, nutritionCsv, wasteCsv } from '../../lib/exports';
import { shareTextFile } from '../../lib/platform';
import { getSettings } from '../../lib/settings';
import { syncReminders } from '../../lib/notifications';
import { getRecipeMap } from '../../services/recipes';
import { listInventory } from '../../services/tracking';
import { ConfirmSheet, Segmented, Sheet, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

const SUMMARY: { label: string; stores: StoreName[] }[] = [
  { label: 'Meal plans', stores: ['plannedMeals', 'templates'] },
  { label: 'My recipes', stores: ['customRecipes'] },
  { label: 'Grocery items', stores: ['groceryItems', 'staples'] },
  { label: 'Kitchen items', stores: ['inventory'] },
  { label: 'Meals logged', stores: ['consumed', 'customFoods'] },
  { label: 'Expenses', stores: ['expenses'] },
  { label: 'Waste records', stores: ['waste'] },
  { label: 'Favorites', stores: ['favorites', 'collections'] },
  { label: 'Other', stores: ['water', 'cooked', 'articleProgress', 'challengeRuns', 'calcHistory', 'prepSessions', 'groceryLists', 'kv'] },
];

export default function Backup() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<{ backup: BackupFile; counts: Partial<Record<StoreName, number>>; skipped: number } | null>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [withSettings, setWithSettings] = useState(true);
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doExport = async () => {
    setBusy(true);
    try {
      const b = await createBackup();
      const r = await shareTextFile(backupFileName(), JSON.stringify(b), 'application/json');
      if (r !== 'cancelled') toast(r === 'downloaded' ? 'Backup downloaded' : 'Backup ready to save');
    } catch (e) {
      reportError(e, 'Export failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const csv = async (name: string, make: () => Promise<string>) => {
    try {
      const text = await make();
      if (text.trim().split(/\r?\n/).length <= 1) return toast('Nothing to export yet');
      const r = await shareTextFile(name, text, 'text/csv');
      if (r !== 'cancelled') toast('Exported');
    } catch (e) {
      reportError(e, 'Export failed. Please try again.');
    }
  };

  const onFile = async (f: File | undefined) => {
    setError(null);
    if (!f) return;
    try {
      if (f.size > 40 * 1024 * 1024) throw new Error('This file is too large to be a backup.');
      const res = parseBackupText(await f.text());
      if (!res.ok) return setError(res.error);
      setMode('merge');
      setWithSettings(true);
      setPending({ backup: res.backup, counts: res.counts, skipped: res.skipped });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'The file could not be read.');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const apply = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await restoreBackup(pending.backup, mode, withSettings);
      syncReminders(await listInventory()).catch(() => undefined);
      toast('Backup restored');
      setPending(null);
    } catch (e) {
      console.error(e);
      setError('The backup could not be restored. Your existing data was not changed.');
      setPending(null);
    } finally {
      setBusy(false);
    }
  };

  const cur = getSettings().currency;
  return (
    <main className="screen">
      <TopBar title="Backup & export" fallback="/profile" />
      <div className="callout sky">
        <div className="callout-title"><ShieldCheck size={16} /> Your data stays on this device</div>
        <p className="small" style={{ margin: 0 }}>There is no account and no cloud sync. If you uninstall the app or clear its data, everything is deleted. Export a backup regularly, for example before changing phones, and keep the file somewhere safe.</p>
      </div>

      <section className="card">
        <div className="card-title">Full backup (JSON)</div>
        <p className="small muted">Includes your profile, meal plans, templates, custom recipes, grocery lists, kitchen inventory, nutrition and water logs, expenses, food waste records, favorites, collections, challenges, calculator results and settings.</p>
        <button className="btn block" disabled={busy} onClick={doExport}><Download size={18} /> Export backup</button>
      </section>

      <section className="card">
        <div className="card-title">Restore from a backup</div>
        <p className="small muted">Choose a JSON file exported from Green Earth Diet Menus. The file is checked first and you will see what it contains before anything changes.</p>
        <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: 'none' }} onChange={(e) => onFile(e.target.files?.[0])} />
        <button className="btn secondary block" disabled={busy} onClick={() => fileRef.current?.click()}><Upload size={18} /> Choose backup file</button>
        {error && <div className="callout amber small" role="alert" style={{ marginTop: 10 }}>{error}</div>}
      </section>

      <section className="card">
        <div className="card-title">Spreadsheet exports (CSV)</div>
        <p className="small muted">Open these in any spreadsheet app. Grocery lists can be exported from each list.</p>
        <div className="stack" style={{ display: 'grid', gap: 8 }}>
          <button className="btn outline block" onClick={() => csv('green-earth-meal-plan.csv', async () => mealPlanCsv(await getRecipeMap()))}><FileSpreadsheet size={18} /> Meal plan</button>
          <button className="btn outline block" onClick={() => csv('green-earth-nutrition-log.csv', nutritionCsv)}><FileSpreadsheet size={18} /> Nutrition log</button>
          <button className="btn outline block" onClick={() => csv('green-earth-expenses.csv', () => expensesCsv(cur))}><FileSpreadsheet size={18} /> Expenses</button>
          <button className="btn outline block" onClick={() => csv('green-earth-food-waste.csv', () => wasteCsv(cur))}><FileSpreadsheet size={18} /> Food waste log</button>
        </div>
      </section>

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Restore this backup?">
        {pending && (
          <>
            <p className="small muted">Exported {pending.backup.exportedAt ? new Date(pending.backup.exportedAt).toLocaleString() : 'at an unknown time'}.</p>
            <div className="grid-3" style={{ marginBottom: 12 }}>
              {SUMMARY.map((g) => (
                <div key={g.label} className="stat"><div className="num">{g.stores.reduce((a, s) => a + (pending.counts[s] ?? 0), 0)}</div><div className="lbl">{g.label}</div></div>
              ))}
            </div>
            {pending.skipped > 0 && <p className="small warn-text">{pending.skipped} damaged record{pending.skipped === 1 ? '' : 's'} will be skipped.</p>}
            <Segmented label="Restore mode" value={mode} onChange={setMode} options={[{ value: 'merge', label: 'Merge (safe)' }, { value: 'replace', label: 'Replace all' }]} />
            <p className="small muted" style={{ marginTop: 8 }}>
              {mode === 'merge' ? 'Combines the backup with your current data. Nothing on this device is deleted; where both have the same item, the newer copy is kept.' : 'Deletes everything currently stored in the app and replaces it with the backup.'}
            </p>
            <label className="row between" style={{ margin: '6px 0 14px' }}>
              <span className="small">Also restore settings (currency, units, goals, reminders)</span>
              <span className="switch"><input type="checkbox" checked={withSettings} onChange={(e) => setWithSettings(e.target.checked)} /><span /></span>
            </label>
            <button className={`btn block ${mode === 'replace' ? 'danger' : ''}`} disabled={busy} onClick={() => (mode === 'replace' ? setConfirmReplace(true) : apply())}>
              {mode === 'merge' ? 'Merge backup' : 'Replace my data'}
            </button>
          </>
        )}
      </Sheet>
      <ConfirmSheet open={confirmReplace} title="Replace all current data?" text="Everything currently in the app on this device will be deleted and replaced by the backup. If you are unsure, export a backup of your current data first." confirmLabel="Replace" danger onCancel={() => setConfirmReplace(false)} onConfirm={() => { setConfirmReplace(false); apply(); }} />
    </main>
  );
}
