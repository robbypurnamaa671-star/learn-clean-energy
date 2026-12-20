import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Search, X } from 'lucide-react';
import { GLOSSARY } from '../../content/glossary';
import { Empty, TopBar } from '../../components/ui';

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export default function Glossary() {
  const [q, setQ] = useState('');
  const [letter, setLetter] = useState<string | null>(null);
  const sorted = useMemo(() => [...GLOSSARY].sort((a, b) => a.term.localeCompare(b.term)), []);
  const available = new Set(sorted.map((t) => t.term[0].toUpperCase()));
  const list = sorted.filter((t) => {
    const s = q.trim().toLowerCase();
    if (s) return [t.term, t.simple, t.detail].join(' ').toLowerCase().includes(s);
    return !letter || t.term[0].toUpperCase() === letter;
  });
  const groups = list.reduce<Record<string, typeof list>>((acc, t) => {
    const k = t.term[0].toUpperCase();
    (acc[k] ||= []).push(t);
    return acc;
  }, {});

  return (
    <main className="screen">
      <TopBar title="Energy glossary" fallback="/learn" />
      <div className="search">
        <Search size={18} className="muted" />
        <input placeholder={`Search ${GLOSSARY.length} terms`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search glossary" />
        {q && <button className="icon-btn ghost" aria-label="Clear search" onClick={() => setQ('')}><X size={16} /></button>}
      </div>
      {!q && (
        <div className="alpha-bar" role="group" aria-label="Browse alphabetically">
          <button className={!letter ? 'active' : ''} onClick={() => setLetter(null)} style={{ width: 'auto', padding: '0 10px' }}>All</button>
          {LETTERS.map((l) => <button key={l} disabled={!available.has(l)} className={letter === l ? 'active' : ''} onClick={() => setLetter(l)}>{l}</button>)}
        </div>
      )}
      {list.length === 0 ? <Empty title="No terms found" text="Try another word." /> : Object.entries(groups).map(([k, items]) => (
        <section key={k} style={{ marginBottom: 12 }}>
          <div className="tiny bold muted" style={{ margin: '8px 4px' }}>{k}</div>
          {items.map((t) => (
            <Link key={t.id} to={`/learn/glossary/${t.id}`} className="list-item pressable">
              <div className="grow"><div className="title">{t.term}</div><div className="sub">{t.simple}</div></div>
              <ChevronRight size={18} className="muted" />
            </Link>
          ))}
        </section>
      ))}
    </main>
  );
}
