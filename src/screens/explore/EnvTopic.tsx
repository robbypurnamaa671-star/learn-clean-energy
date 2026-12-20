import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Scale } from 'lucide-react';
import { ENV_TOPICS } from '../../content/discover';
import { BookmarkButton, TopBar } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { markViewed } from '../../db/db';

export default function EnvTopic() {
  const { id = '' } = useParams();
  const t = ENV_TOPICS.find((x) => x.id === id);
  useEffect(() => {
    if (t) markViewed('env', t.id);
  }, [t]);
  if (!t) return <Navigate to="/explore/environment" replace />;
  const idx = ENV_TOPICS.indexOf(t);
  const next = ENV_TOPICS[(idx + 1) % ENV_TOPICS.length];
  return (
    <main className="screen">
      <TopBar title={t.title} fallback="/explore/environment" actions={<BookmarkButton kind="env" refId={t.id} label={t.title} />} />
      <div className="card tint row">
        <div className="tile-icon" style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--surface)', color: 'var(--primary)', display: 'grid', placeItems: 'center' }}><Icon name={t.icon} size={24} /></div>
        <div className="bold">{t.summary}</div>
      </div>
      <article className="article">
        {t.body.map((p, i) => <p key={i} style={{ marginTop: i === 0 ? 16 : undefined }}>{p}</p>)}
        <h2>Key points</h2>
        <ul>{t.points.map((p) => <li key={p}>{p}</li>)}</ul>
        {t.nuance && (
          <div className="callout amber">
            <div className="callout-title"><Scale size={16} /> Keeping it accurate</div>
            {t.nuance}
          </div>
        )}
      </article>
      <Link to={`/explore/environment/${next.id}`} className="btn secondary block" style={{ marginTop: 16 }}>Next: {next.title}</Link>
    </main>
  );
}
