import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Columns3, Leaf, Newspaper } from 'lucide-react';
import { ENERGY_SOURCES } from '../../content/sources';
import { TECH_CATEGORIES, TECHNOLOGIES } from '../../content/technologies';
import { Illustration } from '../../illustrations/Illustration';
import { Icon } from '../../components/Icon';

export default function ExploreHub() {
  const renewables = ENERGY_SOURCES.filter((s) => s.category === 'renewable');
  return (
    <main className="screen">
      <h1 className="page-title">Explore</h1>
      <p className="page-sub">Discover energy sources, clean technologies and how energy shapes our planet.</p>

      <section>
        <div className="section-head"><h2>Energy sources</h2><Link to="/explore/sources">See all {ENERGY_SOURCES.length}</Link></div>
        <div className="hscroll">
          {renewables.map((s) => (
            <Link key={s.id} to={`/explore/sources/${s.id}`} className="card pressable" style={{ width: 200, padding: 0, overflow: 'hidden', textDecoration: 'none', color: 'inherit' }}>
              <Illustration name={s.illustration} />
              <div style={{ padding: 12 }}>
                <div className="card-title">{s.name}</div>
                <div className="tiny muted">{s.classification}</div>
              </div>
            </Link>
          ))}
          <Link to="/explore/sources?cat=non-renewable" className="card pressable tint" style={{ width: 160, display: 'grid', placeItems: 'center', textAlign: 'center', textDecoration: 'none', color: 'inherit' }}>
            <div><div className="card-title">Non-renewable sources</div><div className="small muted">Coal, oil, gas, nuclear</div><ArrowRight size={18} style={{ marginTop: 6 }} /></div>
          </Link>
        </div>
      </section>

      <section className="section">
        <Link to="/explore/compare" className="card sky pressable row" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="tile-icon sky" style={{ width: 44, height: 44, borderRadius: 12, display: 'grid', placeItems: 'center', background: 'var(--surface)' }}><Columns3 size={22} color="var(--accent)" /></div>
          <div className="grow"><div className="card-title">Compare energy sources</div><div className="small muted">Emissions, reliability, land use and more, side by side.</div></div>
          <ArrowRight size={18} />
        </Link>
      </section>

      <section className="section">
        <div className="section-head"><h2>Clean energy technology</h2><Link to="/explore/tech">All {TECHNOLOGIES.length}</Link></div>
        <div className="grid-auto">
          {TECH_CATEGORIES.map((c) => (
            <Link key={c.id} to={`/explore/tech?cat=${c.id}`} className="tile pressable">
              <span className="tile-icon sky"><Icon name={c.icon} /></span>
              <span className="tile-label">{c.name}</span>
              <span className="tile-sub">{TECHNOLOGIES.filter((t) => t.category === c.id).length} topics</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Planet & discovery</h2></div>
        {[
          { to: '/explore/environment', icon: <Leaf size={22} />, t: 'Environmental Impact Center', s: 'Climate, pollution, lifecycle impacts and Small Actions, Big Impact.' },
          { to: '/explore/facts', icon: <Newspaper size={22} />, t: 'Facts & Milestones', s: 'History, innovations and the global energy transition.' },
          { to: '/explore/careers', icon: <Briefcase size={22} />, t: 'Clean Energy Careers', s: 'Explore jobs and your first steps toward them.' },
        ].map((x) => (
          <Link key={x.to} to={x.to} className="list-item pressable">
            <div className="thumb">{x.icon}</div>
            <div className="grow"><div className="title">{x.t}</div><div className="sub">{x.s}</div></div>
            <ArrowRight size={18} className="muted" />
          </Link>
        ))}
      </section>
    </main>
  );
}
