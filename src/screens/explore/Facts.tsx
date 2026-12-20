import { useState } from 'react';
import { CalendarClock, Info } from 'lucide-react';
import { CONTENT_REVIEWED, FACTS } from '../../content/discover';
import { BookmarkButton, TopBar } from '../../components/ui';
import type { Fact } from '../../content/types';

const KINDS: { id: Fact['kind'] | 'all'; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'history', label: 'History' },
  { id: 'milestone', label: 'Milestones' },
  { id: 'innovation', label: 'Innovations' },
  { id: 'fact', label: 'Fun facts' },
  { id: 'transition', label: 'Energy transition' },
  { id: 'concept', label: 'Concepts' },
];

export default function Facts() {
  const [k, setK] = useState<(typeof KINDS)[number]['id']>('all');
  const list = FACTS.filter((f) => k === 'all' || f.kind === k);
  return (
    <main className="screen">
      <TopBar title="Facts & Milestones" fallback="/explore" />
      <div className="callout sky">
        <div className="callout-title"><Info size={16} /> About this library</div>
        <p className="small" style={{ margin: 0 }}>This is a bundled, offline collection of educational facts, not live news. Time-sensitive statistics show when they were last reviewed (content reviewed {CONTENT_REVIEWED}).</p>
      </div>
      <div className="chips" style={{ margin: '12px 0' }}>
        {KINDS.map((x) => <button key={x.id} className={`chip ${k === x.id ? 'active' : ''}`} onClick={() => setK(x.id)}>{x.label}</button>)}
      </div>
      {list.map((f) => (
        <div key={f.id} className="card" style={{ marginBottom: 10 }}>
          <div className="row between" style={{ alignItems: 'flex-start' }}>
            <div className="grow">
              <div className="row wrap" style={{ gap: 6, marginBottom: 6 }}>
                {f.year && <span className="tag">{f.year}</span>}
                <span className="tag grey">{KINDS.find((x) => x.id === f.kind)?.label}</span>
              </div>
              <div className="card-title">{f.title}</div>
            </div>
            <BookmarkButton kind="fact" refId={f.id} label={f.title} />
          </div>
          <p className="small" style={{ margin: '6px 0 0' }}>{f.text}</p>
          {f.timeSensitive && <p className="tiny muted row" style={{ margin: '8px 0 0', gap: 4 }}><CalendarClock size={13} /> Time-sensitive figure · last reviewed {f.reviewed}</p>}
        </div>
      ))}
    </main>
  );
}
