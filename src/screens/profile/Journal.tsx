import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { NotebookPen, Plus, Search, Star, X } from 'lucide-react';
import { getNotes } from '../../db/db';
import { useAsync } from '../../lib/hooks';
import { Empty, Loading, TopBar } from '../../components/ui';
import { relativeDay } from '../../lib/util';
import { NOTE_CATEGORIES } from './NoteEditor';

export default function Journal() {
  const notes = useAsync(() => getNotes(), []);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const [favOnly, setFavOnly] = useState(false);
  const [order, setOrder] = useState<'new' | 'old'>('new');

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    const l = (notes.value ?? []).filter((n) => (cat === 'all' || n.category === cat) && (!favOnly || n.favorite) && (!s || [n.title, n.content, n.topic, n.tags.join(' ')].join(' ').toLowerCase().includes(s)));
    return order === 'new' ? l : [...l].reverse();
  }, [notes.value, q, cat, favOnly, order]);

  if (notes.loading && !notes.value) return <Loading />;
  const groups = list.reduce<{ label: string; items: typeof list }[]>((acc, n) => {
    const d = new Date(n.createdAt);
    const label = d.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
    const g = acc.find((x) => x.label === label);
    if (g) g.items.push(n);
    else acc.push({ label, items: [n] });
    return acc;
  }, []);

  return (
    <main className="screen">
      <TopBar title="Learning journal" fallback="/profile" actions={<Link to="/profile/journal/new" className="icon-btn" aria-label="New note"><Plus size={20} /></Link>} />
      {(notes.value?.length ?? 0) > 0 && (
        <>
          <div className="search">
            <Search size={18} className="muted" />
            <input placeholder="Search notes" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notes" />
            {q && <button className="icon-btn ghost" aria-label="Clear search" onClick={() => setQ('')}><X size={16} /></button>}
          </div>
          <div className="chips">
            <button className={`chip ${favOnly ? 'active' : ''}`} onClick={() => setFavOnly(!favOnly)}><Star size={12} /> Favorites</button>
            <button className={`chip ${cat === 'all' ? 'active' : ''}`} onClick={() => setCat('all')}>All</button>
            {NOTE_CATEGORIES.map((c) => <button key={c.value} className={`chip ${cat === c.value ? 'active' : ''}`} onClick={() => setCat(c.value)}>{c.label}</button>)}
            <button className="chip" onClick={() => setOrder(order === 'new' ? 'old' : 'new')}>{order === 'new' ? 'Newest first' : 'Oldest first'}</button>
          </div>
        </>
      )}
      {notes.value?.length === 0 ? (
        <Empty icon={<NotebookPen size={28} />} title="Your journal is empty" text="Write down concepts, observations, questions for later research or facts you found interesting." action={<Link to="/profile/journal/new" className="btn"><Plus size={18} /> Write your first note</Link>} />
      ) : list.length === 0 ? (
        <Empty title="No matching notes" text="Try a different search or filter." />
      ) : (
        groups.map((g) => (
          <section key={g.label} style={{ marginTop: 12 }}>
            <div className="tiny bold muted" style={{ margin: '0 4px 6px' }}>{g.label.toUpperCase()}</div>
            {g.items.map((n) => (
              <Link key={n.id} to={`/profile/journal/${n.id}`} className="card pressable" style={{ display: 'block', textDecoration: 'none', color: 'inherit', marginBottom: 8 }}>
                <div className="row between">
                  <div className="card-title" style={{ margin: 0 }}>{n.title}</div>
                  {n.favorite && <Star size={16} fill="var(--amber)" color="var(--amber)" />}
                </div>
                <p className="small muted" style={{ margin: '4px 0 8px', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{n.content || 'No content'}</p>
                <div className="row wrap" style={{ gap: 6 }}>
                  <span className="tag sky">{NOTE_CATEGORIES.find((c) => c.value === n.category)?.label}</span>
                  {n.topic && <span className="tag grey">{n.topic}</span>}
                  {n.tags.map((t) => <span key={t} className="tag grey">#{t}</span>)}
                  <span className="tiny muted" style={{ marginLeft: 'auto' }}>{relativeDay(n.createdAt)}</span>
                </div>
              </Link>
            ))}
          </section>
        ))
      )}
    </main>
  );
}
