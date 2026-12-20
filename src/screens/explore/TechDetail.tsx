import { useEffect } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Rocket, XCircle } from 'lucide-react';
import { TECH_CATEGORIES, TECHNOLOGIES, techById } from '../../content/technologies';
import { lessonById } from '../../content/lessons';
import { Illustration } from '../../illustrations/Illustration';
import { BookmarkButton, DifficultyTag, TopBar } from '../../components/ui';
import { markViewed } from '../../db/db';
import { trackView } from '../../lib/engine';

export default function TechDetail() {
  const { id = '' } = useParams();
  const t = techById(id);
  useEffect(() => {
    if (!t) return;
    markViewed('tech', t.id);
    trackView('tech_view', t.id);
  }, [t]);
  if (!t) return <Navigate to="/explore/tech" replace />;
  const cat = TECH_CATEGORIES.find((c) => c.id === t.category);
  const siblings = TECHNOLOGIES.filter((x) => x.category === t.category && x.id !== t.id);

  return (
    <main className="screen">
      <TopBar title={t.name} fallback="/explore/tech" actions={<BookmarkButton kind="tech" refId={t.id} label={t.name} />} />
      <Illustration name={t.illustration} />
      <div className="row wrap" style={{ gap: 6, marginTop: 12 }}>
        <span className="tag sky">{cat?.name}</span>
        <DifficultyTag d={t.difficulty} />
      </div>
      <article className="article">
        <h2>What is it?</h2>
        <p>{t.what}</p>
        <h2>How it works</h2>
        <ol style={{ paddingLeft: 20 }}>{t.how.map((x, i) => <li key={i}>{x}</li>)}</ol>
        <h2>Major components</h2>
        <dl className="term-list">{t.components.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.desc}</dd></div>)}</dl>
        <h2>Where it is used</h2>
        <div className="row wrap" style={{ gap: 6 }}>{t.whereUsed.map((w) => <span key={w} className="tag grey">{w}</span>)}</div>
        <h2>Benefits and limitations</h2>
        <div className="pros-cons">
          <div className="card tint"><div className="card-title">Benefits</div><ul>{t.benefits.map((x) => <li key={x}><CheckCircle2 size={16} color="var(--success)" style={{ flexShrink: 0, marginTop: 3 }} />{x}</li>)}</ul></div>
          <div className="card"><div className="card-title">Limitations</div><ul>{t.limitations.map((x) => <li key={x}><XCircle size={16} color="var(--danger)" style={{ flexShrink: 0, marginTop: 3 }} />{x}</li>)}</ul></div>
        </div>
        <h2>Today</h2>
        <p>{t.today}</p>
        <div className="callout sky">
          <div className="callout-title"><Rocket size={16} /> Future potential</div>
          {t.future}
        </div>
      </article>
      {t.relatedLessons.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>Related lessons</h2></div>
          {t.relatedLessons.map((lid) => { const l = lessonById(lid); return l && <Link key={lid} to={`/learn/lesson/${lid}`} className="list-item"><div className="grow"><div className="title">{l.title}</div><div className="sub">{l.minutes} min</div></div><ChevronRight size={18} /></Link>; })}
        </section>
      )}
      {siblings.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>More in {cat?.name}</h2></div>
          <div className="hscroll">
            {siblings.map((s) => (
              <Link key={s.id} to={`/explore/tech/${s.id}`} className="card pressable" style={{ width: 180, padding: 0, overflow: 'hidden', textDecoration: 'none', color: 'inherit' }}>
                <Illustration name={s.illustration} />
                <div style={{ padding: 10 }} className="small bold">{s.name}</div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
