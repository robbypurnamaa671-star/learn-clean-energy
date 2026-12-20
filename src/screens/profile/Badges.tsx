import { CheckCircle2, Lock } from 'lucide-react';
import { useUserData } from '../../lib/hooks';
import { Loading, ProgressBar, TopBar } from '../../components/ui';
import { ACHIEVEMENTS, LEVELS, XP } from '../../lib/progress';
import { Icon } from '../../components/Icon';
import { formatDate } from '../../lib/util';

export default function Badges() {
  const { data } = useUserData();
  if (!data) return <Loading />;
  const got = new Map(data.all.achievements.map((a) => [a.id, a.unlockedAt]));
  return (
    <main className="screen">
      <TopBar title="Achievements" fallback="/profile" />
      <p className="page-sub">{got.size} of {ACHIEVEMENTS.length} badges earned. Badges are awarded only for real learning activity.</p>
      <div className="grid-3">
        {ACHIEVEMENTS.map((a) => {
          const at = got.get(a.id);
          return (
            <div key={a.id} className={`badge-tile ${at ? '' : 'locked'}`}>
              <div className="medal">{at ? <Icon name={a.icon} size={26} /> : <Lock size={22} />}</div>
              <div className="name">{a.name}</div>
              <div className="tiny muted" style={{ marginTop: 4 }}>{a.description}</div>
              {at && <div className="tiny" style={{ color: 'var(--primary)', marginTop: 4 }}>{formatDate(at)}</div>}
            </div>
          );
        })}
      </div>

      <section className="section">
        <div className="section-head"><h2>Learning levels</h2></div>
        <div className="card">
          {LEVELS.map((l) => {
            const reached = data.xp >= l.xp;
            const current = data.level.level === l.level;
            return (
              <div key={l.level} className="row" style={{ padding: '8px 0' }}>
                <div style={{ width: 32, height: 32, borderRadius: 10, display: 'grid', placeItems: 'center', fontWeight: 800, background: reached ? 'var(--primary)' : 'var(--surface-2)', color: reached ? 'var(--on-primary)' : 'var(--text-3)' }}>{l.level}</div>
                <div className="grow"><div className="bold">{l.name}</div><div className="tiny muted">{l.xp} XP</div></div>
                {current && <span className="tag">You are here</span>}
                {reached && !current && <CheckCircle2 size={18} color="var(--primary)" />}
              </div>
            );
          })}
          {data.level.next && <div style={{ marginTop: 8 }}><ProgressBar value={data.level.pct} label="Progress to next level" /></div>}
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>How to earn XP</h2></div>
        <div className="card small">
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            <li>Complete a lesson: {XP.lesson} XP, plus {XP.checkCorrect} XP per correct knowledge-check answer (once per lesson)</li>
            <li>Answer a quiz question correctly for the first time: {XP.quizQuestion} XP</li>
            <li>Daily challenge: {XP.daily} XP · Weekly: {XP.weekly} XP · Milestone: {XP.milestone} XP</li>
            <li>Finish a learning path: {XP.path} XP</li>
          </ul>
          <p className="tiny muted" style={{ margin: '8px 0 0' }}>Repeating the same lesson or question does not earn extra XP, so your level reflects what you have genuinely learned.</p>
        </div>
      </section>
    </main>
  );
}
