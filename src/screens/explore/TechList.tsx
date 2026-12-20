import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { TECH_CATEGORIES, TECHNOLOGIES } from '../../content/technologies';
import { Illustration } from '../../illustrations/Illustration';
import { DifficultyTag, Empty, TopBar } from '../../components/ui';

export default function TechList() {
  const [params, setParams] = useSearchParams();
  const cat = params.get('cat') ?? 'all';
  const [q, setQ] = useState('');
  const [diff, setDiff] = useState('all');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return TECHNOLOGIES.filter((t) => (cat === 'all' || t.category === cat) && (diff === 'all' || t.difficulty === diff) && (!s || [t.name, t.summary, t.what].join(' ').toLowerCase().includes(s)));
  }, [q, cat, diff]);
  const cats = cat === 'all' ? TECH_CATEGORIES : TECH_CATEGORIES.filter((c) => c.id === cat);

  return (
    <main className="screen">
      <TopBar title="Technology library" fallback="/explore" />
      <div className="search">
        <Search size={18} className="muted" />
        <input placeholder="Search technologies" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search technologies" />
        {q && <button className="icon-btn ghost" aria-label="Clear search" onClick={() => setQ('')}><X size={16} /></button>}
      </div>
      <div className="chips">
        <button className={`chip ${cat === 'all' ? 'active' : ''}`} onClick={() => setParams({}, { replace: true })}>All</button>
        {TECH_CATEGORIES.map((c) => <button key={c.id} className={`chip ${cat === c.id ? 'active' : ''}`} onClick={() => setParams({ cat: c.id }, { replace: true })}>{c.name.replace(' Technologies', '').replace(' Systems', '')}</button>)}
      </div>
      <div className="chips" style={{ marginTop: 6 }}>
        {['all', 'beginner', 'intermediate', 'advanced'].map((d) => <button key={d} className={`chip ${diff === d ? 'active' : ''}`} onClick={() => setDiff(d)}>{d === 'all' ? 'Any level' : d[0].toUpperCase() + d.slice(1)}</button>)}
      </div>
      {list.length === 0 ? <Empty title="No matches" text="Try a different search or filter." /> : cats.map((c) => {
        const items = list.filter((t) => t.category === c.id);
        if (!items.length) return null;
        return (
          <section key={c.id} className="section">
            <div className="section-head"><h2>{c.name}</h2></div>
            <p className="small muted" style={{ marginTop: -6 }}>{c.description}</p>
            {items.map((t) => (
              <Link key={t.id} to={`/explore/tech/${t.id}`} className="list-item pressable">
                <div className="thumb" style={{ width: 72, height: 56 }}><Illustration name={t.illustration} /></div>
                <div className="grow"><div className="title">{t.name}</div><div className="sub">{t.summary}</div><div style={{ marginTop: 4 }}><DifficultyTag d={t.difficulty} /></div></div>
                <ChevronRight size={18} className="muted" />
              </Link>
            ))}
          </section>
        );
      })}
    </main>
  );
}
