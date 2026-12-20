import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Lightbulb } from 'lucide-react';
import { glossaryById } from '../../content/glossary';
import { BookmarkButton, TopBar } from '../../components/ui';
import { markViewed } from '../../db/db';
import { trackView } from '../../lib/engine';

export default function GlossaryTerm() {
  const { id = '' } = useParams();
  const t = glossaryById(id);
  useEffect(() => {
    if (!t) return;
    markViewed('glossary', t.id);
    trackView('glossary_view', t.id);
  }, [t]);
  if (!t) return <Navigate to="/learn/glossary" replace />;
  return (
    <main className="screen">
      <TopBar title="Glossary" fallback="/learn/glossary" actions={<BookmarkButton kind="glossary" refId={t.id} label={t.term} />} />
      <h1 className="page-title">{t.term}</h1>
      <div className="card tint" style={{ marginTop: 8 }}>
        <div className="tiny bold muted">IN SIMPLE WORDS</div>
        <p style={{ margin: '4px 0 0', fontSize: '1.05rem', fontWeight: 600 }}>{t.simple}</p>
      </div>
      <article className="article">
        <h2>More detail</h2>
        <p>{t.detail}</p>
        <div className="callout sky">
          <div className="callout-title"><Lightbulb size={16} /> Real-world example</div>
          {t.example}
        </div>
      </article>
      {t.related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>Related concepts</h2></div>
          <div className="row wrap" style={{ gap: 8 }}>
            {t.related.map((r) => { const g = glossaryById(r); return g && <Link key={r} to={`/learn/glossary/${r}`} className="chip">{g.term}</Link>; })}
          </div>
        </section>
      )}
    </main>
  );
}
