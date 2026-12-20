import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, Globe2, Moon, Ruler, Sun, Trash2, Wallet } from 'lucide-react';
import { clearAllUserData } from '../../db/db';
import { ensurePermission, notificationsSupported, syncReminders } from '../../lib/notifications';
import { REGION_LABEL } from '../../lib/seasons';
import { CURRENCIES, DEFAULT_SETTINGS, formatWater, money, setSettings, useSettings, type AppSettings, type Region } from '../../lib/settings';
import { parseNum } from '../../lib/units';
import { listInventory } from '../../services/tracking';
import { ConfirmSheet, NumberField, Segmented, SelectField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

function Switch({ label, checked, onChange, sub }: { label: string; checked: boolean; onChange: (v: boolean) => void; sub?: string }) {
  return (
    <label className="row between" style={{ padding: '8px 0', gap: 12 }}>
      <span className="grow"><span className="small bold">{label}</span>{sub && <div className="tiny muted">{sub}</div>}</span>
      <span className="switch"><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} /><span /></span>
    </label>
  );
}

/** Number input that saves to settings when the value is valid, and clears the setting when emptied. */
function SettingNumber({ label, k, min, max, unit, hint, integer }: { label: string; k: 'calorieTarget' | 'budgetWeekly' | 'budgetMonthly' | 'budgetPerMeal'; min: number; max: number; unit?: string; hint?: string; integer?: boolean }) {
  const s = useSettings();
  const [v, setV] = useState(s[k] === null ? '' : String(s[k]));
  return (
    <NumberField
      label={label}
      value={v}
      unit={unit}
      min={min}
      max={max}
      hint={hint}
      integer={integer}
      onChange={(x) => {
        setV(x);
        if (x.trim() === '') return setSettings({ [k]: null } as Partial<AppSettings>);
        const n = parseNum(x);
        if (n !== null && n >= min && n <= max && (!integer || Number.isInteger(n))) setSettings({ [k]: n } as Partial<AppSettings>);
      }}
    />
  );
}

export default function Settings() {
  const s = useSettings();
  const nav = useNavigate();
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmAgain, setConfirmAgain] = useState(false);
  const [canNotify, setCanNotify] = useState<boolean | null>(null);
  useEffect(() => {
    notificationsSupported().then(setCanNotify, () => setCanNotify(false));
  }, []);

  const setNotify = async (patch: Partial<AppSettings>) => {
    const turningOn = Object.values(patch).some((x) => x === true);
    if (turningOn) {
      const p = await ensurePermission();
      if (p === 'denied') {
        toast('Notifications are blocked. Allow them for this app in Android settings.');
        return;
      }
    }
    setSettings(patch);
    try {
      await syncReminders(await listInventory());
    } catch (e) {
      reportError(e);
    }
  };

  return (
    <main className="screen">
      <TopBar title="Settings" fallback="/profile" />

      <section className="card">
        <div className="row bold" style={{ marginBottom: 10 }}>{s.theme === 'dark' ? <Moon size={18} /> : <Sun size={18} />} Appearance</div>
        <Segmented label="Theme" value={s.theme} onChange={(theme) => setSettings({ theme })} options={[{ value: 'system', label: 'System' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' }]} />
      </section>

      <section className="card">
        <div className="row bold" style={{ marginBottom: 10 }}><Ruler size={18} /> Units & region</div>
        <div className="field"><span>Measurements</span>
          <Segmented label="Measurement system" value={s.units} onChange={(units) => setSettings({ units })} options={[{ value: 'metric', label: 'Metric (g, ml)' }, { value: 'us', label: 'US (oz, cups)' }]} />
        </div>
        <SelectField<Region> label="Climate region (for ingredient seasons)" value={s.region} onChange={(region) => setSettings({ region })} options={(Object.keys(REGION_LABEL) as Region[]).map((r) => ({ value: r, label: REGION_LABEL[r] }))} />
        <div className="field"><span>Week starts on</span>
          <Segmented label="Week starts on" value={String(s.weekStart) as '0' | '1'} onChange={(x) => setSettings({ weekStart: x === '0' ? 0 : 1 })} options={[{ value: '1', label: 'Monday' }, { value: '0', label: 'Sunday' }]} />
        </div>
      </section>

      <section className="card">
        <div className="row bold" style={{ marginBottom: 10 }}><Wallet size={18} /> Money</div>
        <SelectField label="Currency" value={s.currency} onChange={(currency) => setSettings({ currency })} options={CURRENCIES.map((c) => ({ value: c, label: `${c} (${money(1234.5, c)})` }))} />
        <SettingNumber label="Weekly grocery budget" k="budgetWeekly" min={0} max={1e9} unit={s.currency} />
        <SettingNumber label="Monthly grocery budget" k="budgetMonthly" min={0} max={1e9} unit={s.currency} />
        <SettingNumber label="Budget per meal" k="budgetPerMeal" min={0} max={1e9} unit={s.currency} />
      </section>

      <section className="card">
        <div className="bold" style={{ marginBottom: 10 }}>Tracking</div>
        <SettingNumber label="Personal calorie reference" k="calorieTarget" min={800} max={6000} unit="kcal" integer hint="Shown in the Nutrition tracker only. Leave empty to hide it. The Energy calculator gives an estimate." />
        <Switch label="Show fiber" checked={s.trackFiber} onChange={(trackFiber) => setSettings({ trackFiber })} />
        <div className="row between small" style={{ padding: '8px 0' }}>
          <span>Water goal: <b>{s.waterGoalMl ? formatWater(s.waterGoalMl) : 'not set'}</b></span>
          <Link to="/water">Change</Link>
        </div>
        <NumberField label='Show "use soon" this many days before a date' value={String(s.expiryWarnDays)} onChange={(x) => { const n = parseNum(x); if (n !== null && Number.isInteger(n) && n >= 1 && n <= 14) setSettings({ expiryWarnDays: n }); }} min={1} max={14} integer required unit="days" />
      </section>

      <section className="card">
        <div className="row bold" style={{ marginBottom: 6 }}><Bell size={18} /> Reminders</div>
        {canNotify === false ? (
          <p className="small muted">Reminders work in the Android app. They are not available in a web browser.</p>
        ) : (
          <>
            <p className="tiny muted">On-device notifications only. Permission is asked when you turn one on.</p>
            <Switch label="Water reminder" sub="Once a day at the time below" checked={s.notifyWater} onChange={(v) => setNotify({ notifyWater: v })} />
            <Switch label="Weekly planning reminder" sub="Sundays at the time below" checked={s.notifyPlanning} onChange={(v) => setNotify({ notifyPlanning: v })} />
            <Switch label="Food date reminders" sub="For kitchen items with a date coming up" checked={s.notifyExpiry} onChange={(v) => setNotify({ notifyExpiry: v })} />
            <label className="field"><span>Reminder time</span>
              <input className="input" type="time" value={s.reminderTime} onChange={(e) => { if (/^\d{2}:\d{2}$/.test(e.target.value)) setNotify({ reminderTime: e.target.value }); }} />
            </label>
          </>
        )}
      </section>

      <section className="card">
        <div className="row bold" style={{ marginBottom: 6 }}><Globe2 size={18} /> Getting started</div>
        <p className="small muted">See the welcome screens and food preference questions again.</p>
        <button className="btn outline sm" onClick={() => { setSettings({ onboarded: false }); nav('/onboarding', { replace: true }); }}>Show onboarding</button>
        <button className="btn ghost sm" style={{ marginLeft: 8 }} onClick={() => { const keep = { onboarded: s.onboarded }; setSettings({ ...DEFAULT_SETTINGS, ...keep }); toast('Settings restored to defaults'); }}>Restore default settings</button>
      </section>

      <section className="card">
        <div className="bold" style={{ marginBottom: 6, color: 'var(--danger)' }}>Delete all data</div>
        <p className="small muted">Permanently deletes your meal plans, recipes, lists, logs, records and preferences from this device. Export a backup first if you might want them later.</p>
        <button className="btn danger sm" onClick={() => setConfirmReset(true)}><Trash2 size={16} /> Delete everything</button>
      </section>

      <ConfirmSheet open={confirmReset} title="Delete all your data?" text="Everything you have saved in Green Earth Diet Menus on this device will be permanently deleted." confirmLabel="Continue" danger onCancel={() => setConfirmReset(false)} onConfirm={() => { setConfirmReset(false); setConfirmAgain(true); }} />
      <ConfirmSheet
        open={confirmAgain}
        title="Are you absolutely sure?"
        text="This cannot be undone unless you have a backup file."
        confirmLabel="Yes, delete everything"
        danger
        onCancel={() => setConfirmAgain(false)}
        onConfirm={async () => {
          setConfirmAgain(false);
          try {
            await clearAllUserData();
            try {
              Object.keys(localStorage).filter((k) => k.startsWith('ged.')).forEach((k) => localStorage.removeItem(k));
            } catch {
              /* ignore */
            }
            setSettings({ ...DEFAULT_SETTINGS });
            await syncReminders([]);
            toast('All data was deleted');
            nav('/onboarding', { replace: true });
          } catch (e) {
            reportError(e);
          }
        }}
      />
    </main>
  );
}
