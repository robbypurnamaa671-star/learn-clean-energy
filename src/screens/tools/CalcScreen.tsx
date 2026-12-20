import { Navigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { NumberField, TopBar } from '../../components/ui';
import { batterySize, carbonEmissions, consumption, cost, efficiencyComparison, fmt, parseNum, solarSavings, solarSize } from '../../lib/formulas';
import { usePersistentState } from '../../lib/hooks';
import { money, useSettings } from '../../lib/settings';
import { uid } from '../../lib/util';
import { CALCS } from './toolsMeta';
import { Disclaimer, FormulaCard, ResultCard, useToolTracker } from './common';

/** Parse a field; returns NaN for empty/invalid so results show “—”. */
const n = (s: string) => parseNum(s);
const ok = (...xs: number[]) => xs.every((x) => Number.isFinite(x) && x >= 0);

export default function CalcScreen() {
  const { id = '' } = useParams();
  const meta = CALCS.find((c) => c.id === id);
  if (!meta) return <Navigate to="/tools" replace />;
  return (
    <main className="screen">
      <TopBar title={meta.name} fallback="/tools" />
      <p className="page-sub">{meta.sub}.</p>
      {id === 'consumption' && <Consumption />}
      {id === 'cost' && <Cost />}
      {id === 'solar-size' && <SolarSize />}
      {id === 'solar-savings' && <SolarSavings />}
      {id === 'battery-size' && <BatterySize />}
      {id === 'carbon' && <Carbon />}
      {id === 'efficiency' && <Efficiency />}
    </main>
  );
}

function useForm<T extends Record<string, string>>(key: string, init: T) {
  const touch = useToolTracker(`calc-${key}`);
  const [v, setV] = usePersistentState<T>(`calc-${key}`, init);
  const field = (k: keyof T) => ({ value: v[k], onChange: (x: string) => { touch(); setV({ ...v, [k]: x }); } });
  return { v, field };
}

function Consumption() {
  const { v, field } = useForm('consumption', { name: 'Television', watts: '100', hours: '4', days: '30' });
  const w = n(v.watts), h = n(v.hours), d = n(v.days);
  const r = ok(w, h, d) && h <= 24 ? consumption(w, h, d) : null;
  return (
    <>
      <div className="card">
        <label className="field"><span>Appliance name</span><input className="input" value={v.name} onChange={(e) => field('name').onChange(e.target.value.slice(0, 60))} /></label>
        <NumberField label="Power consumption" unit="W" {...field('watts')} hint="Find it on the appliance label or manual." />
        <NumberField label="Daily usage" unit="hours" max={24} {...field('hours')} />
        <NumberField label="Number of operating days" unit="days" max={3660} {...field('days')} />
      </div>
      <div style={{ marginTop: 12 }}>
        <ResultCard label={`${v.name || 'Appliance'} uses over ${fmt(d, 0)} days`} value={fmt(r?.periodKwh, 2)} unit="kWh" items={[
          { k: 'Daily', v: `${fmt(r?.dailyKwh, 3)} kWh` },
          { k: 'Monthly (30 days)', v: `${fmt(r?.monthlyKwh, 2)} kWh` },
          { k: 'Annual (365 days)', v: `${fmt(r?.annualKwh, 1)} kWh` },
          { k: 'Power', v: `${fmt(w / 1000, 3)} kW` },
        ]} />
      </div>
      <FormulaCard formula={'Daily kWh = Watts × Hours ÷ 1000\nPeriod kWh = Daily kWh × Days\nMonthly = Daily × 30 · Annual = Daily × 365'} assumptions={['Assumes the appliance draws its rated power the whole time it is on.', 'Devices that cycle (fridges, AC) use less than their peak rating on average.']} />
    </>
  );
}

function Cost() {
  const s = useSettings();
  const { v, field } = useForm('cost', { kwh: '250', tariff: String(s.defaultTariff), fixed: '0' });
  const k = n(v.kwh), t = n(v.tariff), f = v.fixed.trim() === '' ? 0 : n(v.fixed);
  const energy = ok(k, t) ? cost(k, t) : null;
  const total = energy !== null && ok(f) ? energy + f : null;
  return (
    <>
      <div className="card">
        <NumberField label="Electricity used" unit="kWh" {...field('kwh')} hint="Use the Consumption calculator or your bill." />
        <NumberField label={`Tariff (price per kWh${s.currency ? `, ${s.currency}` : ''})`} unit="/kWh" {...field('tariff')} hint="Enter your own tariff from your electricity bill." />
        <NumberField label="Fixed charges for the period (optional)" {...field('fixed')} />
      </div>
      <div style={{ marginTop: 12 }}>
        <ResultCard label="Estimated cost" value={money(total, s.currency)} items={[
          { k: 'Energy charge', v: money(energy, s.currency) },
          { k: 'Fixed charges', v: money(ok(f) ? f : null, s.currency) },
        ]} />
      </div>
      <FormulaCard formula={'Cost = kWh × Tariff + Fixed charges'} assumptions={['Uses a flat tariff. Tiered, time-of-use or demand tariffs and taxes are not modelled.', 'Set your currency in Profile → Settings.']} />
    </>
  );
}

function SolarSize() {
  const { v, field } = useForm('solar-size', { daily: '10', sun: '4.5', panel: '450', eff: '80' });
  const r = solarSize({ dailyKwh: n(v.daily), sunHours: n(v.sun), panelW: n(v.panel), efficiencyPct: n(v.eff) });
  return (
    <>
      <div className="card">
        <NumberField label="Daily electricity consumption" unit="kWh/day" {...field('daily')} hint="Monthly bill kWh ÷ 30 gives a good estimate." />
        <NumberField label="Available sunlight (peak sun hours)" unit="h/day" max={12} {...field('sun')} hint="Often 3–6 h depending on location and season." />
        <NumberField label="Solar panel capacity (each)" unit="W" {...field('panel')} />
        <NumberField label="Estimated system efficiency" unit="%" max={100} {...field('eff')} hint="Typical: 75–85 %." />
      </div>
      <div style={{ marginTop: 12 }}>
        <ResultCard label="Approximate array size needed" value={fmt(r?.arrayKw, 2)} unit="kWp" items={[
          { k: 'Number of panels', v: r?.panels != null ? String(r.panels) : '—' },
          { k: 'Installed capacity', v: `${fmt(r?.installedKw, 2)} kWp` },
        ]} />
      </div>
      <FormulaCard formula={'Array (kWp) = Daily kWh ÷ (Peak sun hours × Efficiency)\nPanels = ⌈Array × 1000 ÷ Panel W⌉'} assumptions={['Sized to cover average daily use; it does not mean you will be independent of the grid.', 'Winter months have fewer sun hours, so output varies by season.', 'Roof space, shading and local rules also limit system size.']} />
      <Disclaimer>For a real installation, get a site survey and quotes from qualified installers.</Disclaimer>
    </>
  );
}

function SolarSavings() {
  const s = useSettings();
  const { v, field } = useForm('solar-savings', { kw: '3', sun: '4.5', eff: '80', tariff: String(s.defaultTariff), offset: '80', install: '' });
  const r = solarSavings({ systemKw: n(v.kw), sunHours: n(v.sun), efficiencyPct: n(v.eff), tariff: n(v.tariff), offsetPct: n(v.offset), installCost: v.install.trim() === '' ? NaN : n(v.install) });
  return (
    <>
      <div className="card">
        <NumberField label="Solar system capacity" unit="kWp" {...field('kw')} />
        <NumberField label="Peak sun hours" unit="h/day" max={12} {...field('sun')} />
        <NumberField label="System efficiency" unit="%" max={100} {...field('eff')} />
        <NumberField label={`Electricity tariff${s.currency ? ` (${s.currency})` : ''}`} unit="/kWh" {...field('tariff')} />
        <NumberField label="Share of solar energy that replaces purchased power" unit="%" max={100} {...field('offset')} hint="Energy you use yourself saves the full tariff; exported energy may earn less or nothing." />
        <NumberField label={`Installation cost (optional${s.currency ? `, ${s.currency}` : ''})`} {...field('install')} hint="Enter a real quote to estimate payback time." />
      </div>
      <div style={{ marginTop: 12 }}>
        <ResultCard label="Illustrative yearly savings" value={money(r?.annualSavings, s.currency)} items={[
          { k: 'Estimated generation', v: `${fmt(r?.annualKwh, 0)} kWh/yr` },
          { k: 'Monthly savings', v: money(r?.monthlySavings, s.currency) },
          { k: 'Simple payback', v: r?.paybackYears ? `${fmt(r.paybackYears, 1)} years` : 'Add install cost' },
          { k: 'Daily generation', v: `${fmt(r?.dailyKwh, 1)} kWh` },
        ]} />
      </div>
      <FormulaCard formula={'Annual kWh = kWp × Sun hours × Efficiency × 365\nSavings = Annual kWh × Share replaced × Tariff\nPayback (years) = Installation cost ÷ Annual savings'} assumptions={['Ignores panel degradation (≈0.5 %/year), maintenance, financing and tariff changes.', 'Export compensation rules vary widely between countries and utilities.']} />
      <Disclaimer>These are illustrative estimates, not guaranteed financial returns. Base real decisions on local quotes and current tariffs.</Disclaimer>
    </>
  );
}

type Load = { id: string; name: string; watts: string; hours: string; qty: string };

function BatterySize() {
  const touch = useToolTracker('calc-battery-size');
  const [loads, setLoads] = usePersistentState<Load[]>('calc-battery-loads', [
    { id: 'l1', name: 'LED lights', watts: '30', hours: '5', qty: '1' },
    { id: 'l2', name: 'Fridge (average)', watts: '60', hours: '12', qty: '1' },
    { id: 'l3', name: 'Wi-Fi router', watts: '10', hours: '12', qty: '1' },
  ]);
  const [p, setP] = usePersistentState('calc-battery-params', { usable: '90', eff: '90' });
  const upd = (id: string, patch: Partial<Load>) => { touch(); setLoads(loads.map((l) => (l.id === id ? { ...l, ...patch } : l))); };
  const r = batterySize({ loads: loads.map((l) => ({ watts: n(l.watts), hours: n(l.hours), quantity: n(l.qty) })), usablePct: n(p.usable), efficiencyPct: n(p.eff) });
  return (
    <>
      {loads.map((l) => (
        <div key={l.id} className="card" style={{ marginBottom: 10 }}>
          <div className="row">
            <input className="input" value={l.name} aria-label="Load name" onChange={(e) => upd(l.id, { name: e.target.value.slice(0, 60) })} />
            <button className="icon-btn ghost" aria-label={`Remove ${l.name}`} onClick={() => { touch(); setLoads(loads.filter((x) => x.id !== l.id)); }}><Trash2 size={18} /></button>
          </div>
          <div className="grid-3" style={{ marginTop: 8 }}>
            <label className="field" style={{ margin: 0 }}><span>Watts</span><input className="input" inputMode="decimal" value={l.watts} onChange={(e) => upd(l.id, { watts: e.target.value })} /></label>
            <label className="field" style={{ margin: 0 }}><span>Hours</span><input className="input" inputMode="decimal" value={l.hours} onChange={(e) => upd(l.id, { hours: e.target.value })} /></label>
            <label className="field" style={{ margin: 0 }}><span>Qty</span><input className="input" inputMode="numeric" value={l.qty} onChange={(e) => upd(l.id, { qty: e.target.value })} /></label>
          </div>
        </div>
      ))}
      <button className="btn secondary block" onClick={() => { touch(); setLoads([...loads, { id: uid(), name: 'New load', watts: '100', hours: '1', qty: '1' }]); }}><Plus size={18} /> Add a load</button>
      <div className="card" style={{ marginTop: 12 }}>
        <NumberField label="Usable battery capacity (depth of discharge)" unit="%" max={100} value={p.usable} onChange={(x) => { touch(); setP({ ...p, usable: x }); }} hint="LFP batteries often allow 80–100 %; lead-acid around 50 %." />
        <NumberField label="System efficiency (inverter + battery)" unit="%" max={100} value={p.eff} onChange={(x) => { touch(); setP({ ...p, eff: x }); }} />
      </div>
      <div style={{ marginTop: 12 }}>
        <ResultCard label="Recommended battery capacity" value={fmt(r?.requiredKwh, 2)} unit="kWh" items={[
          { k: 'Energy needed by loads', v: `${fmt(r?.energyKwh, 2)} kWh` },
          { k: 'Peak power if all on', v: `${fmt(r?.peakKw, 2)} kW` },
        ]} />
      </div>
      <FormulaCard formula={'Load energy (Wh) = Σ Watts × Hours × Qty\nBattery (kWh) = Load energy ÷ 1000 ÷ (Usable % × Efficiency %)'} assumptions={['Peak power helps choose an inverter large enough for loads running together.', 'Add a margin for battery ageing, cold temperatures and future needs.']} />
      <Disclaimer>Battery systems must be designed and installed by qualified professionals.</Disclaimer>
    </>
  );
}

function Carbon() {
  const s = useSettings();
  const { v, field } = useForm('carbon', { kwh: '250', factor: String(s.defaultEmissionFactor), period: 'month' });
  const k = n(v.kwh), f = n(v.factor);
  const r = ok(k, f) ? carbonEmissions(k, f) : null;
  const yearly = r ? (v.period === 'month' ? r.kg * 12 : v.period === 'day' ? r.kg * 365 : r.kg) : null;
  return (
    <>
      <div className="card">
        <NumberField label="Electricity used" unit="kWh" {...field('kwh')} />
        <label className="field"><span>This amount is per</span>
          <select className="select" value={v.period} onChange={(e) => field('period').onChange(e.target.value)}>
            <option value="day">Day</option><option value="month">Month</option><option value="year">Year</option>
          </select>
        </label>
        <NumberField label="Grid emissions factor" unit="kg CO₂/kWh" max={2} {...field('factor')} hint="Change this to match your country or utility. Common range: 0.02 (mostly hydro/nuclear/wind) to 0.9 (mostly coal)." />
        <div className="chips" style={{ flexWrap: 'wrap' }}>
          {[['Very clean grid', '0.05'], ['Mixed grid', '0.4'], ['Gas-heavy', '0.45'], ['Coal-heavy', '0.8']].map(([l, x]) => <button key={l} className={`chip ${v.factor === x ? 'active' : ''}`} onClick={() => field('factor').onChange(x)}>{l} · {x}</button>)}
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <ResultCard label={`Estimated emissions per ${v.period}`} value={fmt(r?.kg, 1)} unit="kg CO₂" items={[
          { k: 'Per year', v: `${fmt(yearly !== null ? yearly / 1000 : null, 2)} t CO₂` },
          { k: 'Per kWh', v: `${fmt(f * 1000, 0)} g CO₂` },
        ]} />
      </div>
      <FormulaCard formula={'Emissions (kg CO₂) = Electricity (kWh) × Emissions factor (kg CO₂/kWh)'} assumptions={['The emissions factor depends on your grid’s generation mix and changes over time and even by hour.', 'Uses an average factor; marginal emissions of extra demand can differ.', 'Preset values are rough examples, not official figures for any country.']} />
      <Disclaimer>Emissions estimates depend on the electricity generation mix and the assumptions you select. Check your utility or national grid operator for local factors.</Disclaimer>
    </>
  );
}

function Efficiency() {
  const s = useSettings();
  const { v, field } = useForm('efficiency', { oldW: '60', newW: '9', hours: '5', days: '365', qty: '6', tariff: String(s.defaultTariff) });
  const r = efficiencyComparison({ oldW: n(v.oldW), newW: n(v.newW), hoursPerDay: n(v.hours), days: n(v.days), quantity: n(v.qty), tariff: n(v.tariff) });
  const valid = r && ok(n(v.oldW), n(v.newW), n(v.hours), n(v.days), n(v.qty), n(v.tariff));
  return (
    <>
      <div className="card">
        <div className="grid-2">
          <NumberField label="Old appliance" unit="W" {...field('oldW')} />
          <NumberField label="New appliance" unit="W" {...field('newW')} />
        </div>
        <div className="grid-2">
          <NumberField label="Hours per day" unit="h" max={24} {...field('hours')} />
          <NumberField label="Days" unit="days" {...field('days')} />
        </div>
        <div className="grid-2">
          <NumberField label="Quantity" {...field('qty')} />
          <NumberField label={`Tariff${s.currency ? ` (${s.currency})` : ''}`} unit="/kWh" {...field('tariff')} />
        </div>
      </div>
      <div style={{ marginTop: 12 }}>
        <ResultCard label={valid && r.savedKwh < 0 ? 'Extra energy used' : 'Energy saved'} value={valid ? fmt(Math.abs(r.savedKwh), 1) : '—'} unit="kWh" items={[
          { k: 'Before', v: valid ? `${fmt(r.oldKwh, 1)} kWh · ${money(r.oldCost, s.currency)}` : '—' },
          { k: 'After', v: valid ? `${fmt(r.newKwh, 1)} kWh · ${money(r.newCost, s.currency)}` : '—' },
          { k: 'Cost difference', v: valid ? money(Math.abs(r.savedCost), s.currency) : '—' },
          { k: 'Reduction', v: valid ? `${fmt(r.savedPct, 0)} %` : '—' },
        ]} />
      </div>
      {valid && (r.oldKwh > 0 || r.newKwh > 0) && (
        <div className="card" style={{ marginTop: 12 }}>
          <div className="bar-chart">
            <div className="bar-row"><span>Before</span><div className="bar"><div className="sky" style={{ width: '100%' }} /></div><span className="v">{fmt(r.oldKwh, 0)}</span></div>
            <div className="bar-row"><span>After</span><div className="bar"><div style={{ width: `${r.oldKwh > 0 ? (r.newKwh / r.oldKwh) * 100 : 100}%` }} /></div><span className="v">{fmt(r.newKwh, 0)}</span></div>
          </div>
        </div>
      )}
      <FormulaCard formula={'kWh = Watts × Hours/day × Days × Qty ÷ 1000\nSaved = Old kWh − New kWh · Cost saved = Saved × Tariff'} assumptions={['Assumes the same usage pattern before and after the upgrade.', 'Does not include the purchase price of the new appliance.']} />
    </>
  );
}
