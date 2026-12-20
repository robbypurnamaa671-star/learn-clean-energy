import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, FolderPlus, Lightbulb, RotateCcw } from 'lucide-react';
import { ARTICLE_BY_ID } from '../../content/articles';
import { ARTICLE_CATEGORY_LABEL } from '../../content/types';
import { getOne } from '../../db/db';
import { useLive } from '../../lib/hooks';
import { resetArticleProgress, saveArticleProgress } from '../../services/misc';
import { CollectionSheet } from '../../components/actions';
import { Empty, FavoriteButton, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function ArticleScreen() {
  const { id = '' } = useParams();
  const a = ARTICLE_BY_ID[id];
  const prog = useLive(() => getOne('articleProgress', id), [id], ['articleProgress']);
  const [pct, setPct] = useState(0);
  const [colOpen, setColOpen] = useState(false);
  const saved = useRef(0);

  useEffect(() => {
    window.scrollTo(0, 0);
    saved.current = 0;
    setPct(0);
  }, [id]);

  useEffect(() => {
    if (!a) return;
    let t: number | undefined;
    const onScroll = () => {
      const el = document.documentElement;
      const max = el.scrollHeight - window.innerHeight;
      const p = max <= 0 ? 100 : Math.min(100, (window.scrollY / max) * 100);
      setPct(p);
      // Save at most every 10% so IndexedDB is not hit on every scroll frame.
      if (p - saved.current >= 10 || (p >= 95 && saved.current < 95)) {
        saved.current = p;
        window.clearTimeout(t);
        t = window.setTimeout(() => saveArticleProgress(id, p).catch(() => undefined), 300);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(t);
    };
  }, [a, id]);

  if (!a) return <main className="screen"><TopBar title="Article" fallback="/learn" /><Empty title="Article not found" action={<Link className="btn" to="/learn">Back to Learn</Link>} /></main>;
  const p = prog.value;
  return (
    <main className="screen">
      <div className="reading-progress" aria-hidden="true"><div style={{ width: `${pct}%` }} /></div>
      <TopBar
        title=""
        fallback="/learn"
        actions={
          <div className="row" style={{ gap: 4 }}>
            <button className="icon-btn" aria-label="Save to a collection" onClick={() => setColOpen(true)}><FolderPlus size={19} /></button>
            <FavoriteButton kind="article" refId={a.id} label={a.title} />
          </div>
        }
      />
      <article className="article">
        <span className="tag sky">{ARTICLE_CATEGORY_LABEL[a.category]}</span>
        <h1 className="page-title" style={{ marginTop: 8 }}>{a.title}</h1>
        <p className="small muted">{a.minutes} min read{p?.completed ? ' · You have read this' : ''}</p>
        <p style={{ fontSize: '1.05rem' }}>{a.intro}</p>
        {a.sections.map((s, i) => (
          <section key={i}>
            {s.h && <h2>{s.h}</h2>}
            {s.p?.map((t, j) => <p key={j}>{t}</p>)}
            {s.list && <ul>{s.list.map((t, j) => <li key={j}>{t}</li>)}</ul>}
            {s.example && <div className="callout sky"><div className="callout-title"><Lightbulb size={16} /> Example</div><div className="small">{s.example}</div></div>}
          </section>
        ))}
        <div className="callout">
          <div className="callout-title">Key takeaways</div>
          <ul style={{ margin: 0 }}>{a.takeaways.map((t) => <li key={t} className="small">{t}</li>)}</ul>
        </div>
      </article>

      <div className="row" style={{ gap: 8, marginTop: 8 }}>
        {p?.completed ? (
          <button className="btn outline" onClick={async () => { try { await resetArticleProgress(a.id); saved.current = 0; toast('Marked as unread'); } catch (e) { reportError(e); } }}><RotateCcw size={16} /> Mark as unread</button>
        ) : (
          <button className="btn" onClick={async () => { try { await saveArticleProgress(a.id, 100, true); toast('Marked as read'); } catch (e) { reportError(e); } }}><CheckCircle2 size={16} /> Mark as read</button>
        )}
      </div>

      {a.related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>Keep reading</h2></div>
          {a.related.map((rid) => ARTICLE_BY_ID[rid]).filter(Boolean).map((r) => (
            <Link key={r.id} to={`/learn/${r.id}`} className="list-item">
              <div className="grow"><div className="title">{r.title}</div><div className="sub">{r.minutes} min read · {ARTICLE_CATEGORY_LABEL[r.category]}</div></div>
            </Link>
          ))}
        </section>
      )}
      <p className="notice">General educational information, not medical, dietary or professional advice. Environmental impacts vary by place, season and production method.</p>
      <CollectionSheet open={colOpen} onClose={() => setColOpen(false)} kind="article" refId={a.id} />
    </main>
  );
}
