import { useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { Segmented, Sheet, Slider, TopBar } from '../../components/ui';
import { Illustration } from '../../illustrations/Illustration';
import { applianceDailyKwh, batterySimulation, fmt, hydroPower, solarSimulation, windPowerFraction, windSimulation, parseNum, type Appliance } from '../../lib/formulas';
import { usePersistentState } from '../../lib/hooks';
import { money, useSettings } from '../../lib/settings';
import { uid } from '../../lib/util';
import { APPLIANCE_PRESETS, SIMS } from './toolsMeta';
import { Disclaimer, FormulaCard, ResultCard, useToolTracker } from './common';
import { Battery, Svg, C } from '../../illustrations/parts';

export default function SimScreen() {
  const { id = '' } = useParams();
  const meta = SIMS.find((s) => s.id === id);
  if (!meta) return <Navigate to="/tools" replace />;
  return (
    <main className="screen">
      <TopBar title={`${meta.name} Simulator`} fallback="/tools" />
      {id === 'solar' && <SolarSim />}
      {id === 'wind' && <WindSim />}
      {id === 'hydro' && <HydroSim />}
      {id === 'battery' && <BatterySim />}
      {id === 'home' && <HomeSim />}
    </main>
  );
}

function SolarSim() {
  const touch = useToolTracker('sim-solar');
  const [v, setV] = usePersistentState('sim-solar', { irradiance: 800, capacity: 3, hours: 5, eff: 80 });
  const set = (p: Partial<typeof v>) => { touch(); setV({ ...v, ...p }); };
  const r = solarSimulation({ irradiance: v.irradiance, capacityKw: v.capacity, hours: v.hours, efficiencyPct: v.eff })!;
  return (
    <>
      <div style={{ opacity: 0.45 + (v.irradiance / 1100) * 0.55 }}><Illustration name="solar" /></div>
      <div className="card" style={{ marginTop: 12 }}>
        <Slider label="Sunlight intensity" value={v.irradiance} min={0} max={1100} step={50} unit="W/m²" onChange={(x) => set({ irradiance: x })} />
        <Slider label="Panel capacity" value={v.capacity} min={0.1} max={20} step={0.1} unit="kWp" format={(x) => x.toFixed(1)} onChange={(x) => set({ capacity: x })} />
        <Slider label="Sun exposure duration" value={v.hours} min={0} max={12} step={0.5} unit="hours" onChange={(x) => set({ hours: x })} />
        <Slider label="System efficiency" value={v.eff} min={50} max={100} step={1} unit="%" onChange={(x) => set({ eff: x })} />
      </div>
      <ResultCard label="Estimated electricity generated" value={fmt(r.energyKwh, 2)} unit="kWh" items={[
        { k: 'Power output now', v: `${fmt(r.powerKw, 2)} kW` },
        { k: 'If every day were like this, per month', v: `${fmt(r.monthlyKwh, 0)} kWh` },
      ]} />
      <FormulaCard formula={'Power (kW) = Capacity (kWp) × Irradiance ÷ 1000 W/m² × Efficiency\nEnergy (kWh) = Power (kW) × Hours'} assumptions={[
        'Panel capacity (kWp) is rated at 1,000 W/m² (Standard Test Conditions).',
        'System efficiency covers inverter, wiring, temperature and dirt losses (typically 75–85 %).',
        'Assumes constant sunlight intensity for the chosen hours. Real sunlight changes through the day.',
      ]} />
      <Disclaimer>Real output depends on location, season, panel angle, shading and temperature. Professional tools use hourly weather data.</Disclaimer>
    </>
  );
}

function WindSim() {
  const touch = useToolTracker('sim-wind');
  const [v, setV] = usePersistentState('sim-wind', { speed: 8, capacity: 2000, hours: 24 });
  const set = (p: Partial<typeof v>) => { touch(); setV({ ...v, ...p }); };
  const r = windSimulation({ windSpeed: v.speed, ratedKw: v.capacity, hours: v.hours })!;
  const statusText = { 'below-cut-in': 'Too little wind: below cut-in speed (3 m/s).', ramping: 'Generating: output rises steeply with wind speed.', rated: 'At rated power: the turbine limits its output.', 'cut-out': 'Shut down for safety: above cut-out speed (25 m/s).' }[r.status];
  const pts = Array.from({ length: 61 }, (_, i) => `${20 + i * 4.6},${120 - windPowerFraction(i / 2) * 95}`).join(' ');
  return (
    <>
      <Illustration name="wind" />
      <div className="card" style={{ marginTop: 12 }}>
        <Slider label="Wind speed" value={v.speed} min={0} max={30} step={0.5} unit="m/s" onChange={(x) => set({ speed: x })} />
        <Slider label="Turbine capacity" value={v.capacity} min={5} max={15000} step={5} unit="kW" onChange={(x) => set({ capacity: x })} />
        <Slider label="Operating duration" value={v.hours} min={1} max={168} step={1} unit="hours" onChange={(x) => set({ hours: x })} />
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <div className="small bold" style={{ marginBottom: 6 }}>Simplified power curve</div>
        <div className="illus" style={{ color: 'var(--text)' }}>
          <Svg label="Power curve with current wind speed marker" h={140}>
            <rect width="320" height="140" fill={C.sky2} />
            <line x1="20" y1="120" x2="300" y2="120" stroke={C.dark} /><polyline points={pts} fill="none" stroke={C.green} strokeWidth="3" />
            <circle cx={20 + v.speed * 9.2} cy={120 - r.fraction * 95} r="6" fill={C.coral} stroke="#fff" strokeWidth="2" />
            <text x="300" y="134" textAnchor="end" fontSize="9" fill={C.dark}>wind speed (0–30 m/s)</text>
          </Svg>
        </div>
        <p className="small" style={{ margin: '8px 0 0' }}>{statusText}</p>
      </div>
      <ResultCard label="Estimated energy output" value={fmt(r.energyKwh, 0)} unit="kWh" items={[
        { k: 'Power output', v: `${fmt(r.powerKw, 1)} kW` },
        { k: 'Share of rated power', v: `${fmt(r.fraction * 100, 0)} %` },
      ]} />
      <FormulaCard formula={'Power in wind = ½ × ρ × A × v³\nModel output = Capacity × f(v), where\nf(v) = 0 below 3 m/s · (v³ − 3³)/(12³ − 3³) up to 12 m/s · 1 up to 25 m/s · 0 above\nEnergy (kWh) = Power (kW) × Hours'} assumptions={[
        'Uses a generic power curve: cut-in 3 m/s, rated 12 m/s, cut-out 25 m/s.',
        'Assumes the wind speed stays constant for the whole duration.',
        'Because power depends on v³, doubling wind speed gives about 8× more power in the wind.',
      ]} />
      <Disclaimer>This model is simplified. Real turbine output depends on the specific turbine’s power curve, air density, turbulence, wind variability and availability.</Disclaimer>
    </>
  );
}

function HydroSim() {
  const touch = useToolTracker('sim-hydro');
  const [v, setV] = usePersistentState('sim-hydro', { flow: 2, head: 20, eff: 85 });
  const set = (p: Partial<typeof v>) => { touch(); setV({ ...v, ...p }); };
  const r = hydroPower({ flow: v.flow, head: v.head, efficiencyPct: v.eff })!;
  return (
    <>
      <Illustration name="hydro-dam" />
      <div className="card" style={{ marginTop: 12 }}>
        <Slider label="Water flow rate (Q)" value={v.flow} min={0} max={50} step={0.1} unit="m³/s" format={(x) => x.toFixed(1)} onChange={(x) => set({ flow: x })} />
        <Slider label="Water head (H)" value={v.head} min={0} max={300} step={1} unit="m" onChange={(x) => set({ head: x })} />
        <Slider label="System efficiency (η)" value={v.eff} min={50} max={95} step={1} unit="%" onChange={(x) => set({ eff: x })} />
      </div>
      <ResultCard label="Estimated power" value={r.kw >= 1000 ? fmt(r.kw / 1000, 2) : fmt(r.kw, 1)} unit={r.kw >= 1000 ? 'MW' : 'kW'} items={[
        { k: 'Energy per day (24 h)', v: `${fmt(r.dailyKwh, 0)} kWh` },
        { k: 'Power in watts', v: `${fmt(r.watts, 0)} W` },
      ]} />
      <FormulaCard formula={'P (W) = ρ × g × Q × H × η\nρ = 1000 kg/m³ · g = 9.81 m/s² · Q in m³/s · H in m'} assumptions={[
        'Head is the net vertical drop after pipe friction losses.',
        'Efficiency combines turbine and generator (large plants reach 85–95 %).',
        'Assumes steady flow; real rivers vary by season.',
      ]} />
      <Disclaimer>Real hydropower projects need environmental assessment, water rights and engineering studies.</Disclaimer>
    </>
  );
}

function BatterySim() {
  const touch = useToolTracker('sim-battery');
  const [v, setV] = usePersistentState('sim-battery', { capacity: 10, charge: 80, load: 500, usable: 90 });
  const set = (p: Partial<typeof v>) => { touch(); setV({ ...v, ...p }); };
  const r = batterySimulation({ capacityKwh: v.capacity, chargePct: v.charge, loadW: v.load, usablePct: v.usable })!;
  const h = r.runtimeH ?? 0;
  return (
    <>
      <div className="illus" style={{ display: 'grid', placeItems: 'center', padding: 16 }}>
        <Svg label={`Battery at ${v.charge} percent`} h={120}>
          <rect width="320" height="120" fill={C.sky2} />
          <Battery x={140} y={20} s={1.2} level={v.charge / 100} />
        </Svg>
      </div>
      <div className="card" style={{ marginTop: 12 }}>
        <Slider label="Battery capacity" value={v.capacity} min={0.5} max={100} step={0.5} unit="kWh" onChange={(x) => set({ capacity: x })} />
        <Slider label="Initial charge" value={v.charge} min={0} max={100} step={1} unit="%" onChange={(x) => set({ charge: x })} />
        <Slider label="Energy consumption rate" value={v.load} min={10} max={5000} step={10} unit="W" onChange={(x) => set({ load: x })} />
        <Slider label="Usable capacity (depth of discharge)" value={v.usable} min={50} max={100} step={1} unit="%" onChange={(x) => set({ usable: x })} />
      </div>
      <ResultCard label="Estimated operating time" value={h >= 48 ? fmt(h / 24, 1) : fmt(h, 1)} unit={h >= 48 ? 'days' : 'hours'} items={[
        { k: 'Stored energy', v: `${fmt(r.storedKwh, 2)} kWh` },
        { k: 'Available to use', v: `${fmt(r.availableKwh, 2)} kWh` },
      ]} />
      <FormulaCard formula={'Stored (kWh) = Capacity × Charge %\nAvailable (kWh) = Stored − Capacity × (1 − Usable %)\nRuntime (h) = Available × 1000 ÷ Load (W)'} assumptions={[
        'Usable capacity keeps a reserve to protect battery life.',
        'Ignores inverter losses (often 5–10 %) and changes in load.',
        'Battery capacity also fades slowly with age and temperature.',
      ]} />
    </>
  );
}

const newAppliance = (name: string, watts: number, hours: number): Appliance => ({ id: uid(), name, watts, hoursPerDay: hours, quantity: 1 });

function HomeSim() {
  const touch = useToolTracker('sim-home');
  const settings = useSettings();
  const [list, setList] = usePersistentState<Appliance[]>('sim-home-list', [newAppliance('LED bulb', 9, 5), newAppliance('Refrigerator (average draw)', 60, 24), newAppliance('Television', 100, 4)]);
  const [tariff, setTariff] = usePersistentState('sim-home-tariff', { value: String(settings.defaultTariff) });
  const [adding, setAdding] = useState(false);
  const [custom, setCustom] = useState({ name: '', watts: '', hours: '' });
  const [view, setView] = useState<'day' | 'month'>('day');

  const update = (id: string, p: Partial<Appliance>) => { touch(); setList(list.map((a) => (a.id === id ? { ...a, ...p } : a))); };
  const daily = list.reduce((s, a) => s + applianceDailyKwh(a), 0);
  const t = parseNum(tariff.value);
  const maxKwh = Math.max(...list.map(applianceDailyKwh), 0.0001);
  const mult = view === 'day' ? 1 : 30;

  return (
    <>
      <ResultCard label="Estimated household electricity" value={fmt(daily * mult, 2)} unit={view === 'day' ? 'kWh / day' : 'kWh / month'} items={[
        { k: view === 'day' ? 'Per month (30 days)' : 'Per day', v: `${fmt(view === 'day' ? daily * 30 : daily, 1)} kWh` },
        { k: 'Est. cost per month', v: Number.isFinite(t) ? money(daily * 30 * t, settings.currency) : '—' },
      ]} />
      <div style={{ marginTop: 12 }}><Segmented label="Period" options={[{ value: 'day', label: 'Daily' }, { value: 'month', label: 'Monthly' }]} value={view} onChange={setView} /></div>

      <label className="field" style={{ marginTop: 12 }}>
        <span>Electricity tariff (price per kWh{settings.currency ? `, ${settings.currency}` : ''})</span>
        <input className="input" inputMode="decimal" value={tariff.value} onChange={(e) => setTariff({ value: e.target.value })} />
      </label>

      <div className="section-head" style={{ marginTop: 8 }}><h2>Appliances ({list.length})</h2><button className="link-btn" onClick={() => setAdding(true)}><Plus size={14} /> Add</button></div>
      {list.length === 0 && <div className="card muted small">Add appliances to estimate your home’s electricity use.</div>}
      {list.map((a) => {
        const kwh = applianceDailyKwh(a);
        return (
          <div key={a.id} className="card" style={{ marginBottom: 10 }}>
            <div className="row between">
              <input className="input" style={{ fontWeight: 700, minHeight: 38, padding: '6px 10px' }} value={a.name} aria-label="Appliance name" onChange={(e) => update(a.id, { name: e.target.value.slice(0, 60) })} />
              <button className="icon-btn ghost" aria-label={`Remove ${a.name}`} onClick={() => { touch(); setList(list.filter((x) => x.id !== a.id)); }}><Trash2 size={18} /></button>
            </div>
            <div className="grid-3" style={{ marginTop: 8 }}>
              <label className="field" style={{ margin: 0 }}><span>Watts</span><input className="input" type="number" min={0} step="any" value={a.watts} onChange={(e) => update(a.id, { watts: Math.max(0, parseNum(e.target.value) || 0) })} /></label>
              <label className="field" style={{ margin: 0 }}><span>Hours/day</span><input className="input" type="number" min={0} max={24} step="any" value={a.hoursPerDay} onChange={(e) => update(a.id, { hoursPerDay: Math.min(24, Math.max(0, parseNum(e.target.value) || 0)) })} /></label>
              <label className="field" style={{ margin: 0 }}><span>Quantity</span><input className="input" type="number" min={0} step={1} value={a.quantity} onChange={(e) => update(a.id, { quantity: Math.max(0, Math.round(parseNum(e.target.value) || 0)) })} /></label>
            </div>
            <div className="bar-row" style={{ marginTop: 10, gridTemplateColumns: '1fr 90px' }}>
              <div className="bar"><div style={{ width: `${(kwh / maxKwh) * 100}%` }} /></div>
              <span className="v">{fmt(kwh * mult, 2)} kWh</span>
            </div>
          </div>
        );
      })}

      <FormulaCard formula={'Daily kWh = Watts × Hours per day × Quantity ÷ 1000\nMonthly kWh = Daily kWh × 30\nCost = kWh × Tariff'} assumptions={[
        'Wattages are typical values; check the label on your own appliances.',
        'Fridges and air conditioners cycle on and off, so use their average draw.',
        'Tariffs often include fixed charges and tiers not modelled here.',
      ]} />

      <Sheet open={adding} onClose={() => setAdding(false)} title="Add an appliance">
        <div className="chips" style={{ flexWrap: 'wrap' }}>
          {APPLIANCE_PRESETS.map((p) => (
            <button key={p.name} className="chip" onClick={() => { touch(); setList([...list, newAppliance(p.name, p.watts, p.hours)]); setAdding(false); }}>
              {p.name} · {p.watts} W
            </button>
          ))}
        </div>
        <div className="section-head" style={{ marginTop: 16 }}><h2 style={{ fontSize: '1rem' }}>Or add your own</h2></div>
        <label className="field"><span>Name</span><input className="input" value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} /></label>
        <div className="grid-2">
          <label className="field"><span>Watts</span><input className="input" inputMode="decimal" value={custom.watts} onChange={(e) => setCustom({ ...custom, watts: e.target.value })} /></label>
          <label className="field"><span>Hours/day</span><input className="input" inputMode="decimal" value={custom.hours} onChange={(e) => setCustom({ ...custom, hours: e.target.value })} /></label>
        </div>
        <button className="btn block" disabled={!custom.name.trim() || !(parseNum(custom.watts) >= 0) || !(parseNum(custom.hours) >= 0 && parseNum(custom.hours) <= 24)} onClick={() => {
          touch();
          setList([...list, newAppliance(custom.name.trim().slice(0, 60), parseNum(custom.watts), parseNum(custom.hours))]);
          setCustom({ name: '', watts: '', hours: '' });
          setAdding(false);
        }}>Add appliance</button>
      </Sheet>
    </>
  );
}
