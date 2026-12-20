import { Link, Navigate, useParams } from 'react-router-dom';
import { CheckCircle2, Circle, Clock, PlayCircle } from 'lucide-react';
import { lessonById, pathById } from '../../content/lessons';
import { useUserData } from '../../lib/hooks';
import { pathProgress } from '../../lib/progress';
import { Loading, ProgressBar, TopBar } from '../../components/ui';

export default function PathScreen() {
  const { id = '' } = useParams();
  const p = pathById(id);
  const { data } = useUserData();
  if (!p) return <Navigate to="/learn" replace />;
  if (!data) return <Loading />;
  const pr = pathProgress(p.id, data.all.lessons);
  const byId = new Map(data.all.lessons.map((l) => [l.lessonId, l]));
  const nextId = p.lessonIds.find((lid) => byId.get(lid)?.status !== 'completed');
  const minutes = p.lessonIds.reduce((s, lid) => s + (lessonById(lid)?.minutes ?? 0), 0);

  return (
    <main className="screen">
      <TopBar title={p.name} fallback="/learn" />
      <div className="card hero">
        <span className="tag" style={{ background: 'rgba(255,255,255,.15)', color: '#fff' }}>{p.level}</span>
        <p style={{ margin: '10px 0' }}>{p.description}</p>
        <div className="row between small muted" style={{ marginBottom: 6 }}><span>{pr.done}/{pr.total} lessons · about {minutes} min</span><span>{Math.round(pr.pct)}%</span></div>
        <ProgressBar value={pr.pct} label="Path progress" />
        {nextId && <Link to={`/learn/lesson/${nextId}`} className="btn light block" style={{ marginTop: 14 }}><PlayCircle size={18} /> {pr.done === 0 ? 'Start path' : 'Continue'}</Link>}
        {!nextId && <div className="row bold" style={{ marginTop: 12 }}><CheckCircle2 size={18} /> Path complete. Well done!</div>}
      </div>
      <ol style={{ listStyle: 'none', padding: 0, marginTop: 16 }}>
        {p.lessonIds.map((lid, i) => {
          const l = lessonById(lid)!;
          const st = byId.get(lid);
          const done = st?.status === 'completed';
          return (
            <li key={lid}>
              <Link to={`/learn/lesson/${lid}`} className="list-item pressable">
                <div style={{ color: done ? 'var(--primary)' : 'var(--text-3)' }}>{done ? <CheckCircle2 size={26} /> : <Circle size={26} />}</div>
                <div className="grow">
                  <div className="tiny muted bold">LESSON {i + 1}</div>
                  <div className="title">{l.title}</div>
                  <div className="sub row" style={{ gap: 4 }}><Clock size={12} /> {l.minutes} min {st && !done && `· ${st.progress}% read`}</div>
                </div>
                {lid === nextId && <span className="tag amber">Next</span>}
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}
