import { useMemo, useState } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import type { QuizQuestion } from '../content/types';
import { Illustration } from '../illustrations/Illustration';
import { shuffle, hashString } from '../lib/util';

/** Checks an answer. Exported for unit tests. */
export function isCorrect(q: QuizQuestion, answer: unknown): boolean {
  switch (q.type) {
    case 'mc':
      return answer === q.answer;
    case 'tf':
      return answer === q.answer;
    case 'numeric': {
      const n = typeof answer === 'number' ? answer : Number(String(answer ?? '').trim().replace(',', '.'));
      if (!Number.isFinite(n)) return false;
      if (q.tolerance === 0) return n === q.answer;
      return Math.abs(n - q.answer) <= Math.abs(q.answer) * q.tolerance + 1e-9;
    }
    case 'match': {
      const m = answer as Record<string, string> | undefined;
      return !!m && q.pairs.every((p) => m[p.left] === p.right);
    }
  }
}

export function QuestionView({ q, onAnswered, index, total }: { q: QuizQuestion; onAnswered: (correct: boolean) => void; index?: number; total?: number }) {
  const [submitted, setSubmitted] = useState(false);
  const [choice, setChoice] = useState<number | boolean | null>(null);
  const [num, setNum] = useState('');
  const [match, setMatch] = useState<Record<string, string>>({});
  const rights = useMemo(() => (q.type === 'match' ? shuffle(q.pairs.map((p) => p.right), hashString(q.id)) : []), [q]);

  const answerValue = q.type === 'numeric' ? num : q.type === 'match' ? match : choice;
  const ready = q.type === 'numeric' ? num.trim() !== '' : q.type === 'match' ? Object.keys(match).length === q.pairs.length : choice !== null;
  const correct = submitted && isCorrect(q, answerValue);

  const submit = () => {
    if (!ready || submitted) return;
    setSubmitted(true);
    onAnswered(isCorrect(q, answerValue));
  };

  const cls = (val: number | boolean, isRight: boolean) => (!submitted ? (choice === val ? 'selected' : '') : isRight ? 'correct' : choice === val ? 'wrong' : '');

  return (
    <div>
      {index !== undefined && total !== undefined && <div className="tiny muted bold" style={{ marginBottom: 6 }}>QUESTION {index + 1} OF {total}</div>}
      <h2 style={{ fontSize: '1.15rem', marginBottom: 14, lineHeight: 1.35 }}>{q.prompt}</h2>
      {q.diagram && <div style={{ marginBottom: 14 }}><Illustration name={q.diagram} /></div>}

      {q.type === 'mc' && q.options.map((o, i) => (
        <button key={i} className={`option ${cls(i, i === q.answer)}`} disabled={submitted} onClick={() => setChoice(i)} aria-pressed={choice === i}>
          <span className="letter">{String.fromCharCode(65 + i)}</span>
          <span className="grow">{o}</span>
          {submitted && i === q.answer && <CheckCircle2 size={18} color="var(--success)" />}
          {submitted && choice === i && i !== q.answer && <XCircle size={18} color="var(--danger)" />}
        </button>
      ))}

      {q.type === 'tf' && [true, false].map((v) => (
        <button key={String(v)} className={`option ${cls(v, v === q.answer)}`} disabled={submitted} onClick={() => setChoice(v)} aria-pressed={choice === v}>
          <span className="letter">{v ? 'T' : 'F'}</span>
          <span className="grow">{v ? 'True' : 'False'}</span>
          {submitted && v === q.answer && <CheckCircle2 size={18} color="var(--success)" />}
        </button>
      ))}

      {q.type === 'numeric' && (
        <label className="field">
          <span>Your answer {q.unit && `(${q.unit})`}</span>
          <div className="input-unit">
            <input className="input" inputMode="decimal" value={num} disabled={submitted} onChange={(e) => setNum(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} aria-label="Numeric answer" />
            {q.unit && <span className="unit">{q.unit}</span>}
          </div>
          {submitted && <small className="muted">Correct answer: {q.answer.toLocaleString()} {q.unit}</small>}
        </label>
      )}

      {q.type === 'match' && (
        <div className="stack">
          {q.pairs.map((p) => {
            const sel = match[p.left];
            const ok = submitted && sel === p.right;
            return (
              <div key={p.left} className={`option ${submitted ? (ok ? 'correct' : 'wrong') : sel ? 'selected' : ''}`} style={{ display: 'block' }}>
                <div className="bold small" style={{ marginBottom: 6 }}>{p.left}</div>
                <select className="select" value={sel ?? ''} disabled={submitted} onChange={(e) => setMatch({ ...match, [p.left]: e.target.value })} aria-label={`Match for ${p.left}`}>
                  <option value="" disabled>Choose a match…</option>
                  {rights.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
                {submitted && !ok && <div className="tiny" style={{ marginTop: 4 }}>Correct: {p.right}</div>}
              </div>
            );
          })}
        </div>
      )}

      {!submitted ? (
        <button className="btn block" style={{ marginTop: 16 }} disabled={!ready} onClick={submit}>Check answer</button>
      ) : (
        <div className={`feedback ${correct ? 'good' : 'bad'}`} role="status" aria-live="polite">
          <div className="row bold" style={{ marginBottom: 4 }}>
            {correct ? <CheckCircle2 size={18} color="var(--success)" /> : <XCircle size={18} color="var(--danger)" />}
            {correct ? 'Correct!' : 'Not quite'}
          </div>
          <p className="small" style={{ margin: 0 }}>{q.explanation}</p>
        </div>
      )}
    </div>
  );
}
