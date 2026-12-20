import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Heart, Search, X } from 'lucide-react';
import { ENERGY_SOURCES } from '../../content/sources';
import { Illustration } from '../../illustrations/Illustration';
import { DifficultyTag, Empty, TopBar } from '../../components/ui';
import { useAsync } from '../../lib/hooks';
import { getBookmarks } from '../../db/db';

type Cat = 'all' | 'renewable' | 'non-renewable' | 'saved';

export default function SourcesList() {
  const [params, setParams] = useSearchParams();
  const cat = (params.get('cat') as Cat) || 'all';
  const [q, setQ] = useState('');
  const [diff, setDiff] = useState<'all' | 'beginner' | 'intermediate' | 'advanced'>('all');
  const saved = useAsync(() => getBookmarks(), []);
  const savedIds = new Set((saved.value ?? []).filter((b) => b.kind === 'source').map((b) => b.refId));

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return ENERGY_SOURCES.filter((x) => (cat === 'all' || cat === 'saved' || x.category === cat) && (cat !== 'saved' || savedIds.has(x.id)) && (diff === 'all' || x.difficulty === diff) && (!s || [x.name, x.tagline, x.intro, x.classification].join(' ').toLowerCase().includes(s)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, cat, diff, saved.value]);

  const setCat = (c: Cat) => setParams(c === 'all' ? {} : { cat: c }, { replace: true });

  return (
    <main className="screen">
      <TopBar title="Energy sources" fallback="/explore" />
      <div className="search">
        <Search size={18} className="muted" />
        <input placeholder="Search energy sources" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search energy sources" />
        {q && <button className="icon-btn ghost" aria-label="Clear search" onClick={() => setQ('')}><X size={16} /></button>}
      </div>
      <div className="chips" role="group" aria-label="Category">
        {(['all', 'renewable', 'non-renewable', 'saved'] as Cat[]).map((c) => (
          <button key={c} className={`chip ${cat === c ? 'active' : ''}`} onClick={() => setCat(c)}>
            {c === 'all' ? 'All' : c === 'renewable' ? 'Renewable' : c === 'non-renewable' ? 'Non-renewable' : <><Heart size={12} /> Favorites</>}
          </button>
        ))}
      </div>
      <div className="chips" role="group" aria-label="Difficulty" style={{ marginTop: 6 }}>
        {(['all', 'beginner', 'intermediate', 'advanced'] as const).map((d) => (
          <button key={d} className={`chip ${diff === d ? 'active' : ''}`} onClick={() => setDiff(d)}>
            {d === 'all' ? 'Any level' : d[0].toUpperCase() + d.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ marginTop: 12 }}>
        {list.length === 0 ? (
          <Empty title={cat === 'saved' ? 'No favorites yet' : 'No matches'} text={cat === 'saved' ? 'Tap the bookmark icon on any energy source to save it here.' : 'Try a different search or filter.'} />
        ) : (
          list.map((s) => (
            <Link key={s.id} to={`/explore/sources/${s.id}`} className="list-item pressable">
              <div className="thumb" style={{ width: 72, height: 56 }}><Illustration name={s.illustration} /></div>
              <div className="grow">
                <div className="title">{s.name}</div>
                <div className="sub">{s.tagline}</div>
                <div className="row" style={{ gap: 6, marginTop: 4 }}>
                  <span className={`tag ${s.category === 'renewable' ? '' : 'grey'}`}>{s.classification}</span>
                  <DifficultyTag d={s.difficulty} />
                </div>
              </div>
              <ChevronRight size={18} className="muted" />
            </Link>
          ))
        )}
      </div>
    </main>
  );
}
