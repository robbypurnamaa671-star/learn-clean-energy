import { Link } from 'react-router-dom';
import { ChevronRight, Footprints } from 'lucide-react';
import { CAREERS, FIRST_STEPS } from '../../content/discover';
import { TopBar } from '../../components/ui';
import { Icon } from '../../components/Icon';

export default function Careers() {
  return (
    <main className="screen">
      <TopBar title="Clean Energy Careers" fallback="/explore" />
      <p className="page-sub">The energy transition needs many kinds of people: technicians, engineers, analysts, educators and entrepreneurs.</p>
      {CAREERS.map((c) => (
        <Link key={c.id} to={`/explore/careers/${c.id}`} className="list-item pressable">
          <div className="thumb"><Icon name={c.icon} size={22} /></div>
          <div className="grow"><div className="title">{c.name}</div><div className="sub">{c.description}</div></div>
          <ChevronRight size={18} className="muted" />
        </Link>
      ))}
      <section className="section">
        <div className="section-head"><h2>Your First Steps</h2></div>
        {FIRST_STEPS.map((s, i) => (
          <div key={s.title} className="card" style={{ marginBottom: 8 }}>
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <span className="tag" style={{ minWidth: 26, justifyContent: 'center' }}>{i + 1}</span>
              <div><div className="card-title">{s.title}</div><p className="small muted" style={{ margin: 0 }}>{s.text}</p></div>
            </div>
          </div>
        ))}
        <p className="tiny muted row" style={{ gap: 6 }}><Footprints size={14} /> Requirements and opportunities vary by country. This guide does not promise salaries or jobs.</p>
      </section>
    </main>
  );
}
