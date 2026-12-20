import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, RotateCcw, Sun, Type } from 'lucide-react';
import { ConfirmSheet, NumberField, Segmented, TopBar } from '../../components/ui';
import { DEFAULT_SETTINGS, setSettings, useSettings } from '../../lib/settings';
import { clearAllUserData } from '../../db/db';
import { toast } from '../../components/Toast';

export default function Settings() {
  const s = useSettings();
  const nav = useNavigate();
  const [tariff, setTariff] = useState(String(s.defaultTariff));
  const [factor, setFactor] = useState(String(s.defaultEmissionFactor));
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmAgain, setConfirmAgain] = useState(false);

  return (
    <main className="screen">
      <TopBar title="Settings" fallback="/profile" />

      <section className="card">
        <div className="row bold" style={{ marginBottom: 10 }}>{s.theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />} Appearance</div>
        <Segmented label="Theme" value={s.theme} onChange={(theme) => setSettings({ theme })} options={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
        <div className="row bold" style={{ margin: '16px 0 10px' }}><Type size={18} /> Text size</div>
        <Segmented label="Text size" value={s.textSize} onChange={(textSize) => setSettings({ textSize })} options={[{ value: 'normal', label: 'Normal' }, { value: 'large', label: 'Large' }]} />
      </section>

      <section className="card">
        <div className="bold" style={{ marginBottom: 10 }}>Calculator defaults</div>
        <label className="field">
          <span>Currency symbol or code (optional)</span>
          <input className="input" value={s.currency} maxLength={4} placeholder="e.g. $, €, Rp, ₹" onChange={(e) => setSettings({ currency: e.target.value })} />
        </label>
        <NumberField label="Default electricity tariff (per kWh)" value={tariff} onChange={(v) => { setTariff(v); const n = Number(v.replace(',', '.')); if (Number.isFinite(n) && n >= 0) setSettings({ defaultTariff: n }); }} hint="Used as the starting value in calculators. Check your bill for your real tariff." />
        <NumberField label="Default grid emissions factor" unit="kg CO₂/kWh" max={5} value={factor} onChange={(v) => { setFactor(v); const n = Number(v.replace(',', '.')); if (Number.isFinite(n) && n >= 0 && n <= 5) setSettings({ defaultEmissionFactor: n }); }} />
        <button className="btn ghost sm" onClick={() => { setSettings({ currency: DEFAULT_SETTINGS.currency, defaultTariff: DEFAULT_SETTINGS.defaultTariff, defaultEmissionFactor: DEFAULT_SETTINGS.defaultEmissionFactor }); setTariff(String(DEFAULT_SETTINGS.defaultTariff)); setFactor(String(DEFAULT_SETTINGS.defaultEmissionFactor)); }}>Restore defaults</button>
      </section>

      <section className="card">
        <div className="bold" style={{ marginBottom: 6 }}>Onboarding</div>
        <p className="small muted">See the welcome screens again.</p>
        <button className="btn outline sm" onClick={() => { setSettings({ onboarded: false }); nav('/onboarding', { replace: true }); }}>Show onboarding</button>
      </section>

      <section className="card">
        <div className="bold" style={{ marginBottom: 6, color: 'var(--danger)' }}>Reset learning data</div>
        <p className="small muted">Deletes all progress, quiz history, notes, bookmarks and badges from this device. Consider exporting a backup first.</p>
        <button className="btn danger sm" onClick={() => setConfirmReset(true)}><RotateCcw size={16} /> Reset everything</button>
      </section>

      <ConfirmSheet open={confirmReset} title="Reset all learning data?" text="Your progress, notes, quiz history, bookmarks and badges will be permanently deleted from this device." confirmLabel="Continue" danger onCancel={() => setConfirmReset(false)} onConfirm={() => { setConfirmReset(false); setConfirmAgain(true); }} />
      <ConfirmSheet open={confirmAgain} title="Are you absolutely sure?" text="This cannot be undone unless you have a backup file." confirmLabel="Yes, delete everything" danger onCancel={() => setConfirmAgain(false)} onConfirm={async () => {
        setConfirmAgain(false);
        await clearAllUserData();
        try { Object.keys(localStorage).filter((k) => k.startsWith('lce.inputs.')).forEach((k) => localStorage.removeItem(k)); } catch { /* ignore */ }
        toast('All learning data was reset');
        nav('/', { replace: true });
      }} />
    </main>
  );
}
