import { Link } from 'react-router-dom';
import { BookA, BookOpen, Calculator, ChevronRight, Compass, Cpu, Flame, HelpCircle, Leaf, NotebookPen, Quote, SlidersHorizontal, Sparkles, Briefcase, CheckCircle2 } from 'lucide-react';
import { useUserData, useAsync } from '../lib/hooks';
import { Loading, ProgressBar, Ring } from '../components/ui';
import { Illustration } from '../illustrations/Illustration';
import { ENERGY_SOURCES, sourceById } from '../content/sources';
import { TECHNOLOGIES, techById } from '../content/technologies';
import { FACTS, INSPIRATIONS } from '../content/discover';
import { LEARNING_PATHS, LESSONS, lessonById } from '../content/lessons';
import { glossaryById } from '../content/glossary';
import { getRecent } from '../db/db';
import { activeChallenges, challengeStatus, completedLessonIds } from '../lib/progress';
import { dayKey, pickDaily } from '../lib/util';
import { Icon } from '../components/Icon';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function Home() {
  const { data, error } = useUserData();
  const recent = useAsync(() => getRecent(6), []);
  if (error) return <main className="screen"><p className="muted">{error}</p></main>;
  if (!data) return <Loading />;

  const { all, profile, xp, level, streak } = data;
  const today = dayKey();
  const done = completedLessonIds(all.lessons);
  const totalQ = all.attempts.reduce((s, a) => s + a.total, 0);
  const correctQ = all.attempts.reduce((s, a) => s + a.score, 0);
  const accuracy = totalQ ? Math.round((correctQ / totalQ) * 100) : null;
  const overall = (done.size / LESSONS.length) * 100;

  // Recommended: in-progress lessons first, then next lessons in path order
  const inProgress = all.lessons.filter((l) => l.status === 'in-progress').sort((a, b) => b.updatedAt - a.updatedAt).map((l) => l.lessonId);
  const nextInPaths = LEARNING_PATHS.flatMap((p) => p.lessonIds).filter((id) => !done.has(id));
  const recommended = Array.from(new Set([...inProgress, ...nextInPaths])).slice(0, 4).map((id) => lessonById(id)!).filter(Boolean);

  // Energy of the day alternates between sources and technologies
  const featuredPool = [...ENERGY_SOURCES.filter((s) => s.category === 'renewable').map((s) => ({ kind: 'source' as const, id: s.id })), ...TECHNOLOGIES.map((t) => ({ kind: 'tech' as const, id: t.id }))];
  const featured = pickDaily(featuredPool, 'feature' + today);
  const fs = featured.kind === 'source' ? sourceById(featured.id)! : null;
  const ft = featured.kind === 'tech' ? techById(featured.id)! : null;
  const fact = pickDaily(FACTS.filter((f) => f.kind === 'fact' || f.kind === 'innovation'), 'fact' + today);
  const inspiration = pickDaily(INSPIRATIONS, 'insp' + today);
  const challenges = activeChallenges().daily.map((c) => ({ c, s: challengeStatus(c, all) }));

  return (
    <main className="screen">
      <header className="row between" style={{ marginBottom: 14 }}>
        <div>
          <div className="muted small">{greeting()}</div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800 }}>{profile?.displayName ? `Hi, ${profile.displayName}` : 'Welcome, energy explorer'}</h1>
        </div>
        <Link to="/profile/challenges" className="tag amber" style={{ padding: '6px 10px', fontSize: '0.8rem', textDecoration: 'none' }} aria-label={`Learning streak ${streak.current} days`}>
          <Flame size={14} /> {streak.current} day{streak.current === 1 ? '' : 's'}
        </Link>
      </header>

      {/* Your Learning Journey */}
      <section className="card hero" aria-labelledby="journey">
        <div className="row" style={{ gap: 16 }}>
          <Ring value={level.pct} size={78} stroke={8} color="var(--lime)" track="rgba(255,255,255,.18)">
            <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>LEVEL</div>
            <div style={{ fontSize: '1.4rem', lineHeight: 1 }}>{level.level}</div>
          </Ring>
          <div className="grow">
            <h2 id="journey" style={{ fontSize: '0.8rem', textTransform: 'uppercase', letterSpacing: '.06em', opacity: 0.8 }}>Your Learning Journey</h2>
            <div style={{ fontWeight: 800, fontSize: '1.15rem' }}>{level.name}</div>
            <div className="muted small">{level.next ? `${xp} XP · ${level.toNext} XP to ${level.next.name}` : `${xp} XP · Highest level reached`}</div>
          </div>
        </div>
        <div className="grid-3" style={{ marginTop: 16 }}>
          <div><div style={{ fontWeight: 800, fontSize: '1.2rem' }}>{done.size}<span className="muted small">/{LESSONS.length}</span></div><div className="muted tiny">Lessons</div></div>
          <div><div style={{ fontWeight: 800, fontSize: '1.2rem' }}>{accuracy === null ? '—' : `${accuracy}%`}</div><div className="muted tiny">Quiz accuracy</div></div>
          <div><div style={{ fontWeight: 800, fontSize: '1.2rem' }}>{streak.best}</div><div className="muted tiny">Best streak</div></div>
        </div>
        <div style={{ marginTop: 14 }}>
          <div className="row between tiny muted" style={{ marginBottom: 6 }}><span>Overall progress</span><span>{Math.round(overall)}%</span></div>
          <ProgressBar value={overall} label="Overall learning progress" />
        </div>
      </section>

      {/* Recommended */}
      <section className="section">
        <div className="section-head"><h2>{inProgress.length ? 'Continue learning' : 'Recommended lessons'}</h2><Link to="/learn">All paths</Link></div>
        {recommended.length === 0 ? (
          <div className="card tint"><div className="row"><CheckCircle2 color="var(--primary)" /><div>You have completed every lesson. Amazing work! Try an advanced quiz to test yourself.</div></div></div>
        ) : (
          <div className="hscroll">
            {recommended.map((l) => {
              const prog = all.lessons.find((p) => p.lessonId === l.id);
              return (
                <Link key={l.id} to={`/learn/lesson/${l.id}`} className="card pressable" style={{ width: 230, textDecoration: 'none', color: 'inherit' }}>
                  <span className="tag sky">{LEARNING_PATHS.find((p) => p.id === l.pathId)?.level}</span>
                  <div className="card-title" style={{ marginTop: 8 }}>{l.title}</div>
                  <div className="muted small" style={{ minHeight: 40 }}>{l.minutes} min read · {l.objectives.length} goals</div>
                  <ProgressBar value={prog?.progress ?? 0} label="Reading progress" />
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Energy of the Day */}
      <section className="section">
        <div className="section-head"><h2>Energy of the Day</h2></div>
        <Link to={fs ? `/explore/sources/${fs.id}` : `/explore/tech/${ft!.id}`} className="card pressable" style={{ display: 'block', padding: 0, overflow: 'hidden', textDecoration: 'none', color: 'inherit' }}>
          <Illustration name={fs ? fs.illustration : ft!.illustration} />
          <div style={{ padding: 16 }}>
            <span className="tag">{fs ? fs.classification : 'Clean technology'}</span>
            <div className="card-title" style={{ marginTop: 8, fontSize: '1.15rem' }}>{fs ? fs.name : ft!.name}</div>
            <p className="muted small" style={{ margin: 0 }}>{fs ? fs.tagline : ft!.summary}</p>
          </div>
        </Link>
      </section>

      {/* Daily fact + inspiration */}
      <section className="section grid-auto" style={{ gridTemplateColumns: '1fr' }}>
        <div className="card sky">
          <div className="row small bold" style={{ color: 'var(--accent)' }}><Sparkles size={16} /> Daily clean energy fact</div>
          <div className="card-title" style={{ marginTop: 6 }}>{fact.title}</div>
          <p className="small" style={{ margin: 0 }}>{fact.text}</p>
        </div>
        <div className="card tint">
          <div className="row small bold" style={{ color: 'var(--primary)' }}><Quote size={16} /> Today’s inspiration</div>
          <p style={{ margin: '6px 0 0', fontWeight: 600 }}>{inspiration}</p>
        </div>
      </section>

      {/* Challenges */}
      <section className="section">
        <div className="section-head"><h2>Today’s challenges</h2><Link to="/profile/challenges">View all</Link></div>
        <div className="card">
          {challenges.map(({ c, s }) => (
            <Link key={c.id} to={c.to} className="row" style={{ padding: '8px 0', textDecoration: 'none', color: 'inherit' }}>
              <div className="tile-icon" style={{ width: 36, height: 36, borderRadius: 10, background: s.done ? 'var(--primary)' : 'var(--surface-tint)', color: s.done ? 'var(--on-primary)' : 'var(--primary)', display: 'grid', placeItems: 'center' }}>
                {s.done ? <CheckCircle2 size={18} /> : <Icon name={c.icon} size={18} />}
              </div>
              <div className="grow">
                <div className="bold small" style={{ textDecoration: s.done ? 'line-through' : undefined, opacity: s.done ? 0.7 : 1 }}>{c.title}</div>
                <ProgressBar value={(s.value / c.target) * 100} label={c.title} />
              </div>
              <span className="tiny muted">{s.done ? 'Done' : `${s.value}/${c.target}`}</span>
            </Link>
          ))}
          <p className="tiny muted" style={{ margin: '8px 0 0' }}>Challenges reset daily. Missing a day is fine: learning is not a race.</p>
        </div>
      </section>

      {/* Quick access */}
      <section className="section">
        <div className="section-head"><h2>Quick access</h2></div>
        <div className="grid-auto">
          {[
            { to: '/explore/sources', label: 'Energy sources', sub: `${ENERGY_SOURCES.length} sources`, icon: <Compass size={20} /> },
            { to: '/explore/tech', label: 'Technologies', sub: `${TECHNOLOGIES.length} technologies`, icon: <Cpu size={20} />, tone: 'sky' },
            { to: '/learn/quizzes', label: 'Quizzes', sub: 'Test yourself', icon: <HelpCircle size={20} />, tone: 'amber' },
            { to: '/learn/glossary', label: 'Glossary', sub: 'Key terms', icon: <BookA size={20} /> },
            { to: '/tools', label: 'Simulations', sub: 'Play with energy', icon: <SlidersHorizontal size={20} />, tone: 'sky' },
            { to: '/tools#calculators', label: 'Calculators', sub: 'Estimate usage', icon: <Calculator size={20} />, tone: 'amber' },
            { to: '/explore/environment', label: 'Environment', sub: 'Impact center', icon: <Leaf size={20} /> },
            { to: '/profile/journal', label: 'Journal', sub: 'Your notes', icon: <NotebookPen size={20} />, tone: 'sky' },
            { to: '/explore/careers', label: 'Careers', sub: 'Future paths', icon: <Briefcase size={20} />, tone: 'amber' },
          ].map((t) => (
            <Link key={t.to} to={t.to} className="tile pressable">
              <span className={`tile-icon ${t.tone ?? ''}`}>{t.icon}</span>
              <span className="tile-label">{t.label}</span>
              <span className="tile-sub">{t.sub}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Recently viewed */}
      <section className="section">
        <div className="section-head"><h2>Recently viewed</h2></div>
        {!recent.value || recent.value.length === 0 ? (
          <div className="card"><div className="row muted small"><BookOpen size={18} /> Topics you open will appear here for quick return.</div></div>
        ) : (
          recent.value.map((r) => {
            const meta =
              r.kind === 'source' ? { t: sourceById(r.refId)?.name, to: `/explore/sources/${r.refId}`, sub: 'Energy source' } :
              r.kind === 'tech' ? { t: techById(r.refId)?.name, to: `/explore/tech/${r.refId}`, sub: 'Technology' } :
              r.kind === 'lesson' ? { t: lessonById(r.refId)?.title, to: `/learn/lesson/${r.refId}`, sub: 'Lesson' } :
              r.kind === 'glossary' ? { t: glossaryById(r.refId)?.term, to: `/learn/glossary/${r.refId}`, sub: 'Glossary' } : null;
            if (!meta?.t) return null;
            return (
              <Link key={r.key} to={meta.to} className="list-item">
                <div className="grow"><div className="title">{meta.t}</div><div className="sub">{meta.sub}</div></div>
                <ChevronRight size={18} className="muted" />
              </Link>
            );
          })
        )}
      </section>
    </main>
  );
}
