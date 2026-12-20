import { Link } from 'react-router-dom';
import { ArrowRight, BookA, CheckCircle2, HelpCircle } from 'lucide-react';
import { LEARNING_PATHS, LESSONS } from '../../content/lessons';
import { QUIZ_CATEGORIES } from '../../content/quizzes';
import { GLOSSARY } from '../../content/glossary';
import { useUserData } from '../../lib/hooks';
import { pathProgress } from '../../lib/progress';
import { Loading, ProgressBar } from '../../components/ui';
import { Icon } from '../../components/Icon';

export default function LearnHub() {
  const { data } = useUserData();
  if (!data) return <Loading />;
  const lessons = data.all.lessons;
  return (
    <main className="screen">
      <h1 className="page-title">Learn</h1>
      <p className="page-sub">Structured paths from the basics of energy to the technologies of the future. {LESSONS.length} lessons, all available offline.</p>

      <div className="section-head"><h2>Learning paths</h2></div>
      {LEARNING_PATHS.map((p) => {
        const pr = pathProgress(p.id, lessons);
        const complete = pr.done === pr.total;
        return (
          <Link key={p.id} to={`/learn/path/${p.id}`} className="card pressable" style={{ display: 'block', textDecoration: 'none', color: 'inherit', marginBottom: 12 }}>
            <div className="row">
              <div style={{ width: 48, height: 48, borderRadius: 14, background: complete ? 'var(--primary)' : 'var(--surface-tint)', color: complete ? 'var(--on-primary)' : 'var(--primary)', display: 'grid', placeItems: 'center', flexShrink: 0 }}>
                {complete ? <CheckCircle2 size={24} /> : <Icon name={p.icon} size={24} />}
              </div>
              <div className="grow">
                <span className="tag sky">{p.level}</span>
                <div className="card-title" style={{ marginTop: 4 }}>{p.name}</div>
              </div>
              <ArrowRight size={18} className="muted" />
            </div>
            <p className="small muted" style={{ margin: '8px 0' }}>{p.description}</p>
            <div className="row between tiny muted" style={{ marginBottom: 4 }}><span>{pr.done} of {pr.total} lessons</span><span>{Math.round(pr.pct)}%</span></div>
            <ProgressBar value={pr.pct} label={`${p.name} progress`} />
          </Link>
        );
      })}

      <div className="section grid-2">
        <Link to="/learn/quizzes" className="tile pressable">
          <span className="tile-icon amber"><HelpCircle size={20} /></span>
          <span className="tile-label">Quizzes</span>
          <span className="tile-sub">{QUIZ_CATEGORIES.length} topics · 3 levels</span>
        </Link>
        <Link to="/learn/glossary" className="tile pressable">
          <span className="tile-icon sky"><BookA size={20} /></span>
          <span className="tile-label">Glossary</span>
          <span className="tile-sub">{GLOSSARY.length} key terms</span>
        </Link>
      </div>
    </main>
  );
}
