import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Play } from 'lucide-react';
import { QUIZ_CATEGORIES } from '../../content/quizzes';
import { useUserData } from '../../lib/hooks';
import { Loading, Segmented, Sheet, TopBar } from '../../components/ui';
import { Icon } from '../../components/Icon';
import type { QuizCategory } from '../../content/types';

export const QUIZ_LEVELS = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Intermediate' },
  { value: 'advanced', label: 'Advanced' },
  { value: 'mixed', label: 'Mixed' },
] as const;
export type QuizLevel = (typeof QUIZ_LEVELS)[number]['value'];

export default function QuizList() {
  const { data } = useUserData();
  const nav = useNavigate();
  const [sel, setSel] = useState<QuizCategory | null>(null);
  const [level, setLevel] = useState<QuizLevel>('beginner');
  if (!data) return <Loading />;
  const attempts = data.all.attempts;
  const best = (cat: string, lvl: string) => {
    const a = attempts.filter((x) => x.quizId === cat && x.difficulty === lvl);
    if (!a.length) return null;
    return a.reduce((m, x) => (x.score / x.total > m.score / m.total ? x : m));
  };
  const totalAttempts = attempts.length;
  const acc = attempts.reduce((s, a) => s + a.total, 0);

  return (
    <main className="screen">
      <TopBar title="Quizzes" fallback="/learn" />
      <div className="grid-3" style={{ marginBottom: 16 }}>
        <div className="stat"><div className="num">{totalAttempts}</div><div className="lbl">Quizzes done</div></div>
        <div className="stat"><div className="num">{acc ? Math.round((attempts.reduce((s, a) => s + a.score, 0) / acc) * 100) + '%' : '—'}</div><div className="lbl">Accuracy</div></div>
        <div className="stat"><div className="num">{QUIZ_CATEGORIES.reduce((n, c) => n + c.questions.length, 0)}</div><div className="lbl">Questions</div></div>
      </div>
      {QUIZ_CATEGORIES.map((c) => {
        const levelsDone = (['beginner', 'intermediate', 'advanced'] as const).filter((l) => best(c.id, l));
        return (
          <button key={c.id} className="list-item pressable" onClick={() => { setSel(c); setLevel('beginner'); }}>
            <div className="thumb"><Icon name={c.icon} size={22} /></div>
            <div className="grow">
              <div className="title">{c.name}</div>
              <div className="sub">{c.description}</div>
              <div className="row" style={{ gap: 4, marginTop: 4 }}>
                {(['beginner', 'intermediate', 'advanced'] as const).map((l) => {
                  const b = best(c.id, l);
                  return <span key={l} className={`tag ${b ? '' : 'grey'}`}>{b ? <CheckCircle2 size={11} /> : null}{l[0].toUpperCase()}{b ? ` ${b.score}/${b.total}` : ''}</span>;
                })}
              </div>
            </div>
            {levelsDone.length === 3 ? <CheckCircle2 color="var(--primary)" /> : <Play size={18} className="muted" />}
          </button>
        );
      })}

      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ''}>
        {sel && (
          <>
            <p className="muted small">{sel.description} Choose a difficulty. Every answer comes with an explanation.</p>
            <Segmented label="Difficulty" options={QUIZ_LEVELS.map((l) => ({ value: l.value, label: l.label }))} value={level} onChange={setLevel} />
            <p className="small" style={{ marginTop: 12 }}>
              {level === 'mixed' ? sel.questions.length : sel.questions.filter((q) => q.difficulty === level).length} questions
              {(() => { const b = best(sel.id, level); return b ? ` · Best: ${b.score}/${b.total}` : ''; })()}
            </p>
            <button className="btn block" onClick={() => { const id = sel.id; setSel(null); nav(`/learn/quiz/${id}?level=${level}`); }}>
              <Play size={18} /> Start quiz
            </button>
          </>
        )}
      </Sheet>
    </main>
  );
}
