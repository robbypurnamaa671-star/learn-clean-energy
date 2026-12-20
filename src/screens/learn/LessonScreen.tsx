import { useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, Clock, Lightbulb, NotebookPen, Target } from 'lucide-react';
import { LEARNING_PATHS, lessonById } from '../../content/lessons';
import { Illustration } from '../../illustrations/Illustration';
import { BookmarkButton, TopBar } from '../../components/ui';
import { QuestionView } from '../../components/QuestionView';
import { completeLesson, getLessonProgress, markViewed, updateLessonReading } from '../../db/db';
import { track, trackView } from '../../lib/engine';
import { XP } from '../../lib/progress';
import type { LessonProgress } from '../../db/schema';

export default function LessonScreen() {
  const { id = '' } = useParams();
  const lesson = lessonById(id);
  const nav = useNavigate();
  const [progress, setProgress] = useState<LessonProgress | null | undefined>(undefined);
  const [readPct, setReadPct] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [justCompleted, setJustCompleted] = useState(false);
  const maxRef = useRef(0);
  const articleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lesson) return;
    let live = true;
    maxRef.current = 0;
    setAnswers({});
    setJustCompleted(false);
    getLessonProgress(lesson.id).then((p) => live && setProgress(p ?? null));
    markViewed('lesson', lesson.id);
    trackView('lesson_open', lesson.id);
    updateLessonReading(lesson.id, 0);
    return () => {
      live = false;
    };
  }, [lesson]);

  // Reading progress: how far through the article the user has scrolled.
  useEffect(() => {
    if (!lesson) return;
    let timer: number | undefined;
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.6;
      const pct = total <= 0 ? 100 : Math.min(100, Math.max(0, ((-rect.top + window.innerHeight * 0.2) / total) * 100));
      setReadPct(pct);
      if (pct > maxRef.current + 4) {
        maxRef.current = pct;
        window.clearTimeout(timer);
        timer = window.setTimeout(() => updateLessonReading(lesson.id, maxRef.current), 400);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, [lesson]);

  if (!lesson) return <Navigate to="/learn" replace />;
  const path = LEARNING_PATHS.find((p) => p.id === lesson.pathId)!;
  const idx = path.lessonIds.indexOf(lesson.id);
  const nextId = path.lessonIds[idx + 1];
  const done = progress?.status === 'completed' || justCompleted;
  const answeredAll = lesson.check.every((q) => q.id in answers);
  const correctCount = Object.values(answers).filter(Boolean).length;

  const finish = async () => {
    const first = await completeLesson(lesson.id, correctCount, lesson.check.length);
    setJustCompleted(true);
    if (first) await track('lesson_complete', lesson.id, { xp: XP.lesson + correctCount * XP.checkCorrect, dedupeKey: `lesson:${lesson.id}` });
    setProgress(await getLessonProgress(lesson.id));
  };

  return (
    <main className="screen">
      <div className="reading-progress" aria-hidden="true"><div style={{ width: `${readPct}%` }} /></div>
      <TopBar title={path.name} fallback={`/learn/path/${path.id}`} actions={<BookmarkButton kind="lesson" refId={lesson.id} label={lesson.title} />} />

      <div ref={articleRef}>
        <span className="tag sky">{path.level} · Lesson {idx + 1} of {path.lessonIds.length}</span>
        <h1 className="page-title" style={{ marginTop: 8 }}>{lesson.title}</h1>
        <div className="row small muted" style={{ gap: 12, marginBottom: 12 }}>
          <span className="row" style={{ gap: 4 }}><Clock size={14} /> {lesson.minutes} min read</span>
          {done && <span className="row" style={{ gap: 4, color: 'var(--primary)' }}><CheckCircle2 size={14} /> Completed</span>}
        </div>
        <p style={{ fontSize: '1.08rem' }}>{lesson.intro}</p>

        <div className="card tint">
          <div className="row bold small" style={{ marginBottom: 6 }}><Target size={16} /> Learning objectives</div>
          <ul style={{ margin: 0, paddingLeft: 20 }}>{lesson.objectives.map((o) => <li key={o} className="small">{o}</li>)}</ul>
        </div>

        <article className="article">
          {lesson.sections.map((s, i) => (
            <section key={i}>
              {s.heading && <h2>{s.heading}</h2>}
              {s.body.map((p, k) => <p key={k}>{p}</p>)}
              {s.bullets && <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
              {s.formula && <div className="formula" style={{ margin: '10px 0' }}>{s.formula}</div>}
              {s.diagram && <div style={{ margin: '14px 0' }}><Illustration name={s.diagram} /></div>}
              {s.callout && <div className={`callout ${s.callout.tone ?? ''}`}><div className="callout-title"><Lightbulb size={16} /> {s.callout.title}</div>{s.callout.text}</div>}
              {s.deeper && (
                <details className="deeper">
                  <summary>{s.deeper.title}</summary>
                  {s.deeper.text.map((t, k) => <p key={k} className="small" style={{ marginTop: 8 }}>{t}</p>)}
                </details>
              )}
            </section>
          ))}

          <h2>Important terms</h2>
          <dl className="term-list">{lesson.terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.def}</dd></div>)}</dl>

          <div className="callout sky">
            <div className="callout-title"><BookOpen size={16} /> Key takeaways</div>
            <ul style={{ margin: 0, paddingLeft: 20 }}>{lesson.takeaways.map((t) => <li key={t}>{t}</li>)}</ul>
          </div>
        </article>
      </div>

      <section className="section">
        <div className="section-head"><h2>Knowledge check</h2><span className="tiny muted">{lesson.check.length} questions</span></div>
        {lesson.check.map((q, i) => (
          <div key={`${lesson.id}-${q.id}`} className="card" style={{ marginBottom: 12 }}>
            <QuestionView q={q} index={i} total={lesson.check.length} onAnswered={(c) => {
              setAnswers((a) => ({ ...a, [q.id]: c }));
              track('quiz_answer', `${lesson.id}:${q.id}`, { meta: { correct: c } });
            }} />
          </div>
        ))}
        {!done ? (
          <button className="btn block" disabled={!answeredAll} onClick={finish}>
            <CheckCircle2 size={18} /> {answeredAll ? `Complete lesson (+${XP.lesson + correctCount * XP.checkCorrect} XP)` : 'Answer the questions to complete'}
          </button>
        ) : (
          <div className="card tint">
            <div className="row bold"><CheckCircle2 color="var(--primary)" /> Lesson complete</div>
            {justCompleted && answeredAll && <p className="small" style={{ margin: '6px 0 0' }}>You answered {correctCount} of {lesson.check.length} correctly.</p>}
            {nextId ? (
              <button className="btn block" style={{ marginTop: 12 }} onClick={() => nav(`/learn/lesson/${nextId}`)}>Next lesson <ArrowRight size={18} /></button>
            ) : (
              <Link className="btn block" style={{ marginTop: 12 }} to={`/learn/path/${path.id}`}>Back to path</Link>
            )}
          </div>
        )}
        <Link to={`/profile/journal/new?topic=${encodeURIComponent(lesson.title)}`} className="btn outline block" style={{ marginTop: 10 }}><NotebookPen size={18} /> Write a note about this lesson</Link>
      </section>

      {lesson.related.length > 0 && (
        <section className="section">
          <div className="section-head"><h2>Related lessons</h2></div>
          {lesson.related.map((rid) => { const r = lessonById(rid); return r && <Link key={rid} to={`/learn/lesson/${rid}`} className="list-item"><div className="grow"><div className="title">{r.title}</div><div className="sub">{r.minutes} min</div></div><ChevronRight size={18} /></Link>; })}
        </section>
      )}
    </main>
  );
}
