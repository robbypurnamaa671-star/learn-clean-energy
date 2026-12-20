import { Navigate, useParams } from 'react-router-dom';
import { CAREERS } from '../../content/discover';
import { BookmarkButton, TopBar } from '../../components/ui';
import { Icon } from '../../components/Icon';

export default function CareerDetail() {
  const { id = '' } = useParams();
  const c = CAREERS.find((x) => x.id === id);
  if (!c) return <Navigate to="/explore/careers" replace />;
  const block = (title: string, items: string[]) => (
    <>
      <h2>{title}</h2>
      <ul>{items.map((x) => <li key={x}>{x}</li>)}</ul>
    </>
  );
  return (
    <main className="screen">
      <TopBar title={c.name} fallback="/explore/careers" actions={<BookmarkButton kind="career" refId={c.id} label={c.name} />} />
      <div className="card hero row">
        <div style={{ width: 52, height: 52, borderRadius: 16, background: 'rgba(255,255,255,.14)', display: 'grid', placeItems: 'center', color: 'var(--lime)' }}><Icon name={c.icon} size={26} /></div>
        <p style={{ margin: 0 }}>{c.description}</p>
      </div>
      <article className="article">
        {block('Typical responsibilities', c.responsibilities)}
        {block('Required knowledge', c.knowledge)}
        {block('Useful technical skills', c.skills)}
        {block('Educational pathways', c.education)}
        {block('Where you could work', c.opportunities)}
        <div className="callout">
          <div className="callout-title">Beginner learning recommendations</div>
          <ul style={{ margin: 0 }}>{c.firstSteps.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
        <p className="tiny muted">Career paths, qualifications and pay vary by country and employer. This overview is for exploration and does not guarantee employment or income.</p>
      </article>
    </main>
  );
}
