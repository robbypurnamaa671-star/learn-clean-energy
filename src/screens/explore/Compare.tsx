import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Info } from 'lucide-react';
import { ENERGY_SOURCES } from '../../content/sources';
import { TopBar } from '../../components/ui';
import { Illustration } from '../../illustrations/Illustration';

const CARBON_ORDER = ['very low', 'low', 'medium', 'high', 'very high'] as const;
const CARBON_VAL: Record<string, string> = { coal: '≈820', oil: 'High*', gas: '≈490', biomass: '≈230', solar: '≈40–48', geothermal: '≈38', hydro: '≈24', nuclear: '≈12', wind: '≈11', tidal: 'Low*', wave: 'Low*' };

export default function Compare() {
  const [a, setA] = useState('solar');
  const [b, setB] = useState('coal');
  const sa = ENERGY_SOURCES.find((s) => s.id === a)!;
  const sb = ENERGY_SOURCES.find((s) => s.id === b)!;
  const sorted = [...ENERGY_SOURCES].sort((x, y) => CARBON_ORDER.indexOf(x.compare.carbon) - CARBON_ORDER.indexOf(y.compare.carbon));

  const rows: [string, (s: typeof sa) => string][] = [
    ['Type', (s) => s.classification],
    ['Lifecycle CO₂ (g/kWh)', (s) => CARBON_VAL[s.id] ?? s.compare.carbon],
    ['Availability', (s) => s.compare.availability],
    ['Controllable on demand', (s) => (s.compare.dispatchable === 'yes' ? 'Yes' : s.compare.dispatchable === 'partly' ? 'Partly' : 'No')],
    ['Land use', (s) => s.compare.landUse],
    ['Main advantage', (s) => s.advantages[0]],
    ['Main drawback', (s) => s.disadvantages[0]],
  ];

  return (
    <main className="screen">
      <TopBar title="Compare sources" fallback="/explore" />
      <p className="page-sub">Pick two energy sources to compare them side by side.</p>
      <div className="grid-2">
        {[{ v: a, set: setA, other: b }, { v: b, set: setB, other: a }].map((x, i) => (
          <label key={i} className="field">
            <span>Source {i + 1}</span>
            <select className="select" value={x.v} onChange={(e) => x.set(e.target.value)}>
              {ENERGY_SOURCES.map((s) => <option key={s.id} value={s.id} disabled={s.id === x.other}>{s.name}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="grid-2" style={{ marginBottom: 12 }}>
        <Link to={`/explore/sources/${sa.id}`}><Illustration name={sa.illustration} /></Link>
        <Link to={`/explore/sources/${sb.id}`}><Illustration name={sb.illustration} /></Link>
      </div>
      <div className="table-wrap">
        <table className="compare">
          <thead><tr><th></th><th>{sa.name}</th><th>{sb.name}</th></tr></thead>
          <tbody>{rows.map(([k, f]) => <tr key={k}><th scope="row">{k}</th><td>{f(sa)}</td><td>{f(sb)}</td></tr>)}</tbody>
        </table>
      </div>

      <section className="section">
        <div className="section-head"><h2>All sources by lifecycle emissions</h2></div>
        <div className="card">
          <div className="bar-chart">
            {sorted.map((s) => {
              const idx = CARBON_ORDER.indexOf(s.compare.carbon);
              return (
                <div key={s.id} className="bar-row">
                  <span>{s.name.replace(' Energy', '')}</span>
                  <div className="bar"><div style={{ width: `${((idx + 1) / 5) * 100}%`, background: idx >= 3 ? 'var(--danger)' : idx === 2 ? 'var(--warning)' : 'var(--primary)' }} /></div>
                  <span className="v">{s.compare.carbon}</span>
                </div>
              );
            })}
          </div>
        </div>
        <div className="callout sky" style={{ marginTop: 12 }}>
          <div className="callout-title"><Info size={16} /> How to read this</div>
          <p className="small" style={{ margin: 0 }}>Values are approximate medians from the IPCC (AR5) lifecycle assessments and include manufacturing, construction, operation and decommissioning. *Oil, tidal and wave have fewer published studies. Real values vary by technology, location and supply chain. No source is impact-free, and the best mix depends on local resources.</p>
        </div>
      </section>
    </main>
  );
}
