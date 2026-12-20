import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { CALCS, SIMS } from './toolsMeta';
import { Icon } from '../../components/Icon';

export default function ToolsHub() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash === '#calculators') document.getElementById('calculators')?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);
  return (
    <main className="screen">
      <h1 className="page-title">Tools</h1>
      <p className="page-sub">Play with simplified simulations and practical calculators. Everything runs on your device.</p>
      <section>
        <div className="section-head"><h2>Energy simulations</h2></div>
        <div className="grid-auto">
          {SIMS.map((s) => (
            <Link key={s.id} to={`/tools/sim/${s.id}`} className="tile pressable">
              <span className={`tile-icon ${s.tone}`}><Icon name={s.icon} /></span>
              <span className="tile-label">{s.name}</span>
              <span className="tile-sub">{s.sub}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="section" id="calculators">
        <div className="section-head"><h2>Calculator toolkit</h2></div>
        {CALCS.map((c) => (
          <Link key={c.id} to={`/tools/calc/${c.id}`} className="list-item pressable">
            <div className="thumb"><Icon name={c.icon} size={22} /></div>
            <div className="grow"><div className="title">{c.name}</div><div className="sub">{c.sub}</div></div>
            <ChevronRight size={18} className="muted" />
          </Link>
        ))}
      </section>
      <p className="tiny muted center" style={{ marginTop: 16 }}>Results are educational estimates, not engineering designs or financial advice.</p>
    </main>
  );
}
