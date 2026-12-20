import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Sprout } from 'lucide-react';
import { ENV_TOPICS } from '../../content/discover';
import { TopBar } from '../../components/ui';
import { Icon } from '../../components/Icon';

export default function EnvHub() {
  return (
    <main className="screen">
      <TopBar title="Environmental Impact" fallback="/explore" />
      <p className="page-sub">How energy and the environment are connected, explained without exaggeration.</p>
      <Link to="/explore/environment/actions" className="card hero pressable row" style={{ textDecoration: 'none' }}>
        <div className="tile-icon" style={{ background: 'rgba(255,255,255,.15)', color: 'var(--lime)', width: 48, height: 48, borderRadius: 14, display: 'grid', placeItems: 'center' }}><Sprout size={24} /></div>
        <div className="grow"><div className="card-title">Small Actions, Big Impact</div><div className="small muted">Practical ways to use energy more wisely.</div></div>
        <ArrowRight size={18} />
      </Link>
      <section className="section">
        {ENV_TOPICS.map((t) => (
          <Link key={t.id} to={`/explore/environment/${t.id}`} className="list-item pressable">
            <div className="thumb"><Icon name={t.icon} size={22} /></div>
            <div className="grow"><div className="title">{t.title}</div><div className="sub">{t.summary}</div></div>
            <ChevronRight size={18} className="muted" />
          </Link>
        ))}
      </section>
    </main>
  );
}
