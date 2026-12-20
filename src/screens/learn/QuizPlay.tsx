import { useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, RotateCcw, Trophy, X, XCircle } from 'lucide-react';
import { quizCategoryById } from '../../content/quizzes';
import { QuestionView } from '../../components/QuestionView';
import { ConfirmSheet, ProgressBar, Ring } from '../../components/ui';
import { logActivity, saveQuizAttempt } from '../../db/db';
import { track } from '../../lib/engine';
import { XP } from '../../lib/progress';
import { shuffle } from '../../lib/util';
import { pushBackHandler } from '../../lib/backstack';

export default function QuizPlay() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const level = params.get('level') ?? 'beginner';
  const cat = quizCategoryById(id);
  const nav = useNavigate();
  const [round, setRound] = useState(0);
  const questions = useMemo(() => {
    if (!cat) return [];
    const pool = level === 'mixed' ? cat.questions : cat.questions.filter((q) => q.difficulty === level);
    return shuffle(pool);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cat, level, round]);
  const [i, setI] = useState(0);
  const [results, setResults] = useState<{ questionId: string; correct: boolean }[]>([]);
  const [answered, setAnswered] = useState(false);
  const [finished, setFinished] = useState(false);
  const [xpEarned, setXpEarned] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);
  const startedAt = useRef(Date.now());

  // Ask before leaving a quiz in progress (Android back button)
  useEffect(() => {
    if (finished || results.length === 0) return;
    return pushBackHandler(() => setConfirmExit(true));
  }, [finished, results.length]);

  if (!cat || questions.length === 0) return <Navigate to="/learn/quizzes" replace />;
  const q = questions[i];

  const onAnswered = async (correct: boolean) => {
    setAnswered(true);
    setResults((r) => [...r, { questionId: q.id, correct }]);
    await track('quiz_answer', `${cat.id}:${q.id}`, { meta: { correct } });
    if (correct) {
      // XP for each question can be earned only once, ever: no farming by repeating quizzes.
      const added = await logActivity('question_xp', `${cat.id}:${q.id}`, { xp: XP.quizQuestion, dedupeKey: `q:${cat.id}:${q.id}` });
      if (added) setXpEarned((x) => x + XP.quizQuestion);
    }
  };

  const next = async () => {
    if (i + 1 < questions.length) {
      setI(i + 1);
      setAnswered(false);
      window.scrollTo(0, 0);
      return;
    }
    const score = results.filter((r) => r.correct).length;
    await saveQuizAttempt({ quizId: cat.id, difficulty: level, score, total: questions.length, answers: results, startedAt: startedAt.current, completedAt: Date.now() });
    setFinished(true);
    window.scrollTo(0, 0);
    await track('quiz_complete', cat.id, { meta: { score, total: questions.length, level } });
  };

  const restart = () => {
    setRound((r) => r + 1);
    setI(0);
    setResults([]);
    setAnswered(false);
    setFinished(false);
    setXpEarned(0);
    startedAt.current = Date.now();
  };

  if (finished) {
    const score = results.filter((r) => r.correct).length;
    const pct = (score / questions.length) * 100;
    return (
      <main className="screen no-nav">
        <div className="center" style={{ paddingTop: 20 }}>
          <Ring value={pct} size={130} stroke={12}>
            <div style={{ fontSize: '2rem' }}>{score}/{questions.length}</div>
          </Ring>
          <h1 className="page-title" style={{ marginTop: 14 }}>{pct === 100 ? 'Perfect score!' : pct >= 70 ? 'Great job!' : pct >= 40 ? 'Good effort!' : 'Keep learning!'}</h1>
          <p className="muted">{cat.name} · {level[0].toUpperCase() + level.slice(1)}</p>
          <div className="row" style={{ justifyContent: 'center', gap: 8 }}>
            <span className="tag"><Trophy size={12} /> +{xpEarned} XP</span>
            {xpEarned === 0 && <span className="tiny muted">XP is earned once per question.</span>}
          </div>
        </div>
        <section className="section">
          <div className="section-head"><h2>Review your answers</h2></div>
          {questions.map((qq, k) => {
            const r = results[k];
            return (
              <div key={qq.id} className="card" style={{ marginBottom: 8 }}>
                <div className="row" style={{ alignItems: 'flex-start' }}>
                  {r?.correct ? <CheckCircle2 color="var(--success)" style={{ flexShrink: 0 }} /> : <XCircle color="var(--danger)" style={{ flexShrink: 0 }} />}
                  <div>
                    <div className="bold small">{qq.prompt}</div>
                    <p className="small muted" style={{ margin: '4px 0 0' }}>{qq.explanation}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </section>
        <div className="grid-2" style={{ marginTop: 12 }}>
          <button className="btn outline" onClick={restart}><RotateCcw size={18} /> Try again</button>
          <button className="btn" onClick={() => nav('/learn/quizzes', { replace: true })}>Done</button>
        </div>
      </main>
    );
  }

  return (
    <main className="screen no-nav">
      <header className="topbar">
        <button className="icon-btn" aria-label="Exit quiz" onClick={() => (results.length ? setConfirmExit(true) : nav(-1))}><X size={20} /></button>
        <div className="grow"><ProgressBar value={((i + (answered ? 1 : 0)) / questions.length) * 100} label="Quiz progress" /></div>
        <span className="small bold">{results.filter((r) => r.correct).length} ✓</span>
      </header>
      <div className="tiny muted" style={{ marginBottom: 12 }}>{cat.name} · {level}</div>
      <QuestionView key={`${round}-${q.id}`} q={q} index={i} total={questions.length} onAnswered={onAnswered} />
      {answered && (
        <button className="btn block" style={{ marginTop: 16 }} onClick={next}>
          {i + 1 < questions.length ? <>Next question <ArrowRight size={18} /></> : 'See results'}
        </button>
      )}
      <ConfirmSheet open={confirmExit} title="Leave this quiz?" text="Your answers so far will not be saved as a completed quiz. XP already earned for correct answers is kept." confirmLabel="Leave quiz" danger onCancel={() => setConfirmExit(false)} onConfirm={() => { setConfirmExit(false); nav('/learn/quizzes', { replace: true }); }} />
    </main>
  );
}
