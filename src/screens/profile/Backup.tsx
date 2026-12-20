import { useRef, useState } from 'react';
import { Download, FileText, ShieldCheck, Upload } from 'lucide-react';
import { ConfirmSheet, Segmented, Sheet, TopBar } from '../../components/ui';
import { createBackup, notesToMarkdown, parseBackupText, restoreBackup, type BackupFile } from '../../lib/backup';
import { shareTextFile } from '../../lib/platform';
import { getNotes } from '../../db/db';
import { toast } from '../../components/Toast';
import { evaluate } from '../../lib/engine';
import { dayKey } from '../../lib/util';

export default function Backup() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<{ backup: BackupFile; summary: Record<string, number> } | null>(null);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [confirmReplace, setConfirmReplace] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const doExport = async () => {
    setBusy(true);
    try {
      const b = await createBackup();
      const r = await shareTextFile(`learn-clean-energy-backup-${dayKey()}.json`, JSON.stringify(b, null, 2), 'application/json');
      if (r !== 'cancelled') toast(r === 'downloaded' ? 'Backup downloaded' : 'Backup ready to save');
    } catch (e) {
      console.error(e);
      toast('Export failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const doExportNotes = async () => {
    const notes = await getNotes();
    if (!notes.length) return toast('You have no notes to export yet');
    try {
      await shareTextFile(`learning-journal-${dayKey()}.md`, notesToMarkdown(notes), 'text/markdown');
    } catch (e) {
      console.error(e);
      toast('Export failed. Please try again.');
    }
  };

  const onFile = async (f: File | undefined) => {
    setError(null);
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) return setError('This file is too large to be a backup.');
    const text = await f.text();
    const res = parseBackupText(text);
    if (!res.ok) return setError(res.error);
    setMode('merge');
    setPending({ backup: res.backup, summary: res.summary });
  };

  const apply = async () => {
    if (!pending) return;
    setBusy(true);
    try {
      await restoreBackup(pending.backup, mode);
      await evaluate();
      toast('Backup restored');
      setPending(null);
    } catch (e) {
      console.error(e);
      setError('The backup could not be restored. Your existing data was not changed.');
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <main className="screen">
      <TopBar title="Backup & restore" fallback="/profile" />
      <div className="callout sky">
        <div className="callout-title"><ShieldCheck size={16} /> Your data stays with you</div>
        <p className="small" style={{ margin: 0 }}>Learn Clean Energy has no account and no cloud. Everything is stored on this device, so export a backup regularly, for example before changing phones.</p>
      </div>

      <section className="card">
        <div className="card-title">Export a backup</div>
        <p className="small muted">Includes learning progress, completed lessons, quiz history, bookmarks, notes, achievements, challenges and preferences, as a JSON file.</p>
        <button className="btn block" disabled={busy} onClick={doExport}><Download size={18} /> Export backup (JSON)</button>
        <button className="btn outline block" style={{ marginTop: 8 }} onClick={doExportNotes}><FileText size={18} /> Export journal as Markdown</button>
      </section>

      <section className="card">
        <div className="card-title">Restore from a backup</div>
        <p className="small muted">Choose a JSON file exported from this app. You will see what it contains before anything changes.</p>
        <input ref={fileRef} type="file" accept="application/json,.json" style={{ display: 'none' }} onChange={(e) => onFile(e.target.files?.[0])} />
        <button className="btn secondary block" disabled={busy} onClick={() => fileRef.current?.click()}><Upload size={18} /> Choose backup file</button>
        {error && <div className="callout amber small" role="alert" style={{ marginTop: 10 }}>{error}</div>}
      </section>

      <Sheet open={!!pending} onClose={() => setPending(null)} title="Restore this backup?">
        {pending && (
          <>
            <p className="small muted">Exported {pending.backup.exportedAt ? new Date(pending.backup.exportedAt).toLocaleString() : 'at an unknown time'}.</p>
            <div className="grid-3" style={{ marginBottom: 12 }}>
              <div className="stat"><div className="num">{pending.summary.lessons}</div><div className="lbl">Lessons</div></div>
              <div className="stat"><div className="num">{pending.summary.quizzes}</div><div className="lbl">Quizzes</div></div>
              <div className="stat"><div className="num">{pending.summary.notes}</div><div className="lbl">Notes</div></div>
              <div className="stat"><div className="num">{pending.summary.bookmarks}</div><div className="lbl">Saved</div></div>
              <div className="stat"><div className="num">{pending.summary.badges}</div><div className="lbl">Badges</div></div>
            </div>
            <Segmented label="Restore mode" value={mode} onChange={setMode} options={[{ value: 'merge', label: 'Merge (safe)' }, { value: 'replace', label: 'Replace all' }]} />
            <p className="small muted" style={{ marginTop: 8 }}>
              {mode === 'merge' ? 'Combines the backup with your current data. Nothing on this device is deleted; where both have the same item, the newer one is kept.' : 'Deletes everything currently on this device and replaces it with the backup.'}
            </p>
            <button className={`btn block ${mode === 'replace' ? 'danger' : ''}`} disabled={busy} onClick={() => (mode === 'replace' ? setConfirmReplace(true) : apply())}>
              {mode === 'merge' ? 'Merge backup' : 'Replace my data'}
            </button>
          </>
        )}
      </Sheet>
      <ConfirmSheet open={confirmReplace} title="Replace all current data?" text="Your current progress, notes and history on this device will be deleted and replaced by the backup." confirmLabel="Replace" danger onCancel={() => setConfirmReplace(false)} onConfirm={() => { setConfirmReplace(false); apply(); }} />
    </main>
  );
}
