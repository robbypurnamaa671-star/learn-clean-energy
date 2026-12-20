import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Heart, Search, Sprout } from 'lucide-react';
import { ARTICLES } from '../../content/articles';
import { ARTICLE_CATEGORY_LABEL, type ArticleCategory } from '../../content/types';
import { useLive } from '../../lib/hooks';
import { allArticleProgress } from '../../services/misc';
import { listFavorites } from '../../services/recipes';
import { Empty, Loading, ProgressBar, TopBar } from '../../components/ui';

const CATS = Object.keys(ARTICLE_CATEGORY_LABEL) as ArticleCategory[];
type Filter = ArticleCategory | 'all' | 'saved' | 'unread';

export default function Learn() {
  const [q, setQ] = useState('');
  const [f, setF] = useState<Filter>('all');
  const data = useLive(async () => ({ progress: await allArticleProgress(), saved: new Set((await listFavorites('article')).map((x) => x.refId)) }), [], ['articleProgress', 'favorites']);
  const v = data.value;
  const done = v ? ARTICLES.filter((a) => v.progress[a.id]?.completed).length : 0;
  const term = q.trim().toLowerCase();
  const shown = ARTICLES.filter((a) => {
    if (f === 'saved' && !v?.saved.has(a.id)) return false;
    if (f === 'unread' && v?.progress[a.id]?.completed) return false;
    if (f !== 'all' && f !== 'saved' && f !== 'unread' && a.category !== f) return false;
    if (!term) return true;
    return (a.title + ' ' + a.intro + ' ' + a.takeaways.join(' ')).toLowerCase().includes(term);
  });
  const grouped = CATS.map((c) => ({ c, list: shown.filter((a) => a.category === c) })).filter((g) => g.list.length);

  return (
    <main className="screen">
      <TopBar title="Learn" />
      <section className="card" style={{ marginBottom: 14 }}>
        <div className="row between">
          <div className="row"><Sprout size={20} color="var(--primary)" /><b>Sustainable food basics</b></div>
          <span className="small muted">{done}/{ARTICLES.length} read</span>
        </div>
        <div style={{ marginTop: 8 }}><ProgressBar value={(done / ARTICLES.length) * 100} label="Articles read" /></div>
        <p className="tiny muted" style={{ marginTop: 8 }}>Short, practical reads. Everything is stored in the app and works offline.</p>
      </section>
      <div className="search"><Search size={18} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search articles" aria-label="Search articles" /></div>
      <div className="chips" style={{ marginBottom: 12 }}>
        <button className={`chip ${f === 'all' ? 'active' : ''}`} onClick={() => setF('all')}>All</button>
        <button className={`chip ${f === 'saved' ? 'active' : ''}`} onClick={() => setF('saved')}>Saved</button>
        <button className={`chip ${f === 'unread' ? 'active' : ''}`} onClick={() => setF('unread')}>Not finished</button>
        {CATS.map((c) => <button key={c} className={`chip ${f === c ? 'active' : ''}`} onClick={() => setF(c)}>{ARTICLE_CATEGORY_LABEL[c]}</button>)}
      </div>
      {!v ? <Loading /> : grouped.length === 0 ? (
        <Empty icon={<BookOpen size={28} />} title={f === 'saved' ? 'No saved articles yet' : 'Nothing matches'} text={f === 'saved' ? 'Tap the heart on any article to keep it here.' : 'Try another search or filter.'} />
      ) : grouped.map(({ c, list }) => (
        <section key={c} className="section">
          <div className="cat-head"><span>{ARTICLE_CATEGORY_LABEL[c]}</span><span>{list.length}</span></div>
          {list.map((a) => {
            const p = v.progress[a.id];
            return (
              <Link key={a.id} to={`/learn/${a.id}`} className="list-item">
                <div className="grow">
                  <div className="title">{a.title}</div>
                  <div className="sub">{a.minutes} min read{p?.completed ? ' · read' : p?.progress ? ` · ${p.progress}% read` : ''}</div>
                </div>
                {v.saved.has(a.id) && <Heart size={16} fill="var(--danger)" color="var(--danger)" aria-label="Saved" />}
                {p?.completed && <CheckCircle2 size={18} color="var(--primary)" aria-label="Read" />}
              </Link>
            );
          })}
        </section>
      ))}
      <Link to="/explore/ingredients" className="tile" style={{ marginTop: 16 }}>
        <span className="tile-label">Ingredient explorer</span>
        <span className="tile-sub">Nutrition, storage, seasons and recipe ideas for everyday ingredients.</span>
      </Link>
    </main>
  );
}
