import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, ChevronRight, Lightbulb, MapPin, XCircle } from 'lucide-react';
import { sourceById } from '../../content/sources';
import { techById } from '../../content/technologies';
import { lessonById } from '../../content/lessons';
import { Illustration } from '../../illustrations/Illustration';
import { BookmarkButton, DifficultyTag, TopBar } from '../../components/ui';
import { markViewed } from '../../db/db';
import { trackView } from '../../lib/engine';

export default function SourceDetail() {
  const { id = '' } = useParams();
  const s = sourceById(id);
  useEffect(() => {
    if (!s) return;
    markViewed('source', s.id);
    trackView('source_view', s.id);
  }, [s]);
  if (!s) return <Navigate to="/explore/sources" replace />;

  return (
    <main className="screen">
      <TopBar title={s.name} fallback="/explore/sources" actions={<BookmarkButton kind="source" refId={s.id} label={s.name} />} />
      <Illustration name={s.illustration} />
      <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>
        <span className={`tag ${s.category === 'renewable' ? '' : 'grey'}`}>{s.category === 'renewable' ? 'Renewable' : 'Non-renewable'}</span>
        <span className="tag sky">{s.classification}</span>
        <DifficultyTag d={s.difficulty} />
      </div>
      <article className="article">
        <p style={{ fontSize: '1.08rem', marginTop: 12 }}><strong>{s.tagline}</strong> {s.intro}</p>

        <div className="callout">
          <div className="callout-title"><Lightbulb size={16} /> In simple words</div>
          {s.beginner}
        </div>

        <h2>How it works</h2>
        <ol style={{ paddingLeft: 20 }}>{s.howItWorks.map((x, i) => <li key={i}>{x}</li>)}</ol>

        <h2>The science behind it</h2>
        <p>{s.science}</p>

        <h2>Main components</h2>
        <dl className="term-list">{s.components.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.desc}</dd></div>)}</dl>

        <h2>How electricity is generated</h2>
        <ul>{s.electricity.map((x, i) => <li key={i}>{x}</li>)}</ul>

        <h2>Advantages and disadvantages</h2>
        <div className="pros-cons">
          <div className="card tint"><div className="card-title">Advantages</div><ul>{s.advantages.map((x) => <li key={x}><CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: 3 }} />{x}</li>)}</ul></div>
          <div className="card"><div className="card-title">Disadvantages</div><ul>{s.disadvantages.map((x) => <li key={x}><XCircle size={16} color="var(--danger)" style={{ flexShrink: 0, marginTop: 3 }} />{x}</li>)}</ul></div>
        </div>

        <h2>Environmental impact</h2>
        <p>{s.environment}</p>

        <h2>Efficiency</h2>
        <p>{s.efficiency}</p>

        <div className="callout amber">
          <div className="callout-title"><MapPin size={16} /> Where does it fit?</div>
          {s.suitability}
        </div>

        <h2>Typical applications</h2>
        <div className="row wrap" style={{ gap: 6 }}>{s.applications.map((a) => <span key={a} className="tag grey">{a}</span>)}</div>

        <h2>Real-world examples</h2>
        {s.examples.map((e) => <div key={e.name} className="card" style={{ marginBottom: 8 }}><div className="card-title">{e.name}</div><div className="small muted">{e.desc}</div></div>)}

        <h2>Interesting facts</h2>
        <ul>{s.facts.map((f) => <li key={f}>{f}</li>)}</ul>

        <p className="tiny muted" style={{ display: 'flex', gap: 6 }}><AlertTriangle size={14} /> Figures are rounded educational values; real performance varies by site and technology.</p>
      </article>

      {(s.relatedLessons.length > 0 || s.relatedTech.length > 0) && (
        <section className="section">
          <div className="section-head"><h2>Keep learning</h2></div>
          {s.relatedLessons.map((id) => { const l = lessonById(id); return l && <Link key={id} to={`/learn/lesson/${id}`} className="list-item"><div className="grow"><div className="title">{l.title}</div><div className="sub">Lesson · {l.minutes} min</div></div><ChevronRight size={18} /></Link>; })}
          {s.relatedTech.map((id) => { const t = techById(id); return t && <Link key={id} to={`/explore/tech/${id}`} className="list-item"><div className="grow"><div className="title">{t.name}</div><div className="sub">Technology</div></div><ChevronRight size={18} /></Link>; })}
          <Link to="/explore/compare" className="btn secondary block" style={{ marginTop: 12 }}>Compare with other sources</Link>
        </section>
      )}
    </main>
  );
}
