import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, ChevronRight } from 'lucide-react';
import { getBookmarks } from '../../db/db';
import { useAsync } from '../../lib/hooks';
import { Empty, Loading, TopBar } from '../../components/ui';
import { sourceById } from '../../content/sources';
import { techById } from '../../content/technologies';
import { lessonById } from '../../content/lessons';
import { glossaryById } from '../../content/glossary';
import { CAREERS, ENV_TOPICS, FACTS } from '../../content/discover';
import type { Bookmark as BM } from '../../db/schema';

const KIND_LABEL: Record<BM['kind'], string> = { source: 'Energy sources', tech: 'Technologies', lesson: 'Lessons', glossary: 'Glossary', fact: 'Facts', career: 'Careers', env: 'Environment' };

function resolve(b: BM): { title: string; to: string } | null {
  switch (b.kind) {
    case 'source': { const x = sourceById(b.refId); return x ? { title: x.name, to: `/explore/sources/${x.id}` } : null; }
    case 'tech': { const x = techById(b.refId); return x ? { title: x.name, to: `/explore/tech/${x.id}` } : null; }
    case 'lesson': { const x = lessonById(b.refId); return x ? { title: x.title, to: `/learn/lesson/${x.id}` } : null; }
    case 'glossary': { const x = glossaryById(b.refId); return x ? { title: x.term, to: `/learn/glossary/${x.id}` } : null; }
    case 'fact': { const x = FACTS.find((f) => f.id === b.refId); return x ? { title: x.title, to: '/explore/facts' } : null; }
    case 'career': { const x = CAREERS.find((f) => f.id === b.refId); return x ? { title: x.name, to: `/explore/careers/${x.id}` } : null; }
    case 'env': { const x = ENV_TOPICS.find((f) => f.id === b.refId); return x ? { title: x.title, to: `/explore/environment/${x.id}` } : null; }
  }
}

export default function Saved() {
  const bm = useAsync(() => getBookmarks(), []);
  const [kind, setKind] = useState<'all' | BM['kind']>('all');
  if (!bm.value) return <Loading />;
  const items = bm.value.map((b) => ({ b, r: resolve(b) })).filter((x) => x.r && (kind === 'all' || x.b.kind === kind));
  const kinds = Array.from(new Set(bm.value.map((b) => b.kind)));
  return (
    <main className="screen">
      <TopBar title="Saved topics" fallback="/profile" />
      {kinds.length > 1 && (
        <div className="chips" style={{ marginBottom: 12 }}>
          <button className={`chip ${kind === 'all' ? 'active' : ''}`} onClick={() => setKind('all')}>All</button>
          {kinds.map((k) => <button key={k} className={`chip ${kind === k ? 'active' : ''}`} onClick={() => setKind(k)}>{KIND_LABEL[k]}</button>)}
        </div>
      )}
      {items.length === 0 ? (
        <Empty icon={<Bookmark size={28} />} title="Nothing saved yet" text="Tap the bookmark icon on lessons, energy sources, technologies or glossary terms to keep them here." action={<Link to="/explore" className="btn secondary">Start exploring</Link>} />
      ) : (
        items.map(({ b, r }) => (
          <Link key={b.key} to={r!.to} className="list-item pressable">
            <div className="grow"><div className="title">{r!.title}</div><div className="sub">{KIND_LABEL[b.kind]}</div></div>
            <ChevronRight size={18} className="muted" />
          </Link>
        ))
      )}
    </main>
  );
}
