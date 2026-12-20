import { Link } from 'react-router-dom';
import { CheckCircle2, ChevronRight, Flame } from 'lucide-react';
import { useUserData } from '../../lib/hooks';
import { Loading, ProgressBar, TopBar } from '../../components/ui';
import { activeChallenges, challengeStatus, challengeXp, type ChallengeDef } from '../../lib/progress';
import { Icon } from '../../components/Icon';

export default function Challenges() {
  const { data } = useUserData();
  if (!data) return <Loading />;
  const act = activeChallenges();
  const total = data.all.challenges.length;

  const Item = ({ c }: { c: ChallengeDef }) => {
    const s = challengeStatus(c, data.all);
    return (
      <Link to={c.to} className="list-item pressable" style={{ opacity: s.done ? 0.75 : 1 }}>
        <div className="thumb" style={{ width: 44, height: 44, background: s.done ? 'var(--primary)' : undefined, color: s.done ? 'var(--on-primary)' : undefined }}>
          {s.done ? <CheckCircle2 size={22} /> : <Icon name={c.icon} size={22} />}
        </div>
        <div className="grow">
          <div className="title">{c.title}</div>
          <div className="sub">{c.description}</div>
          <div className="row" style={{ marginTop: 6 }}>
            <div className="grow"><ProgressBar value={(s.value / c.target) * 100} label={c.title} /></div>
            <span className="tiny muted">{s.done ? 'Done' : `${s.value}/${c.target}`} · +{challengeXp(c.kind)} XP</span>
          </div>
        </div>
        <ChevronRight size={18} className="muted" />
      </Link>
    );
  };

  return (
    <main className="screen">
      <TopBar title="Challenges" fallback="/profile" />
      <div className="card tint row">
        <Flame color="var(--warning)" />
        <div className="grow small">
          <strong>{data.streak.current}-day learning streak</strong> (best {data.streak.best}). {total} challenge{total === 1 ? '' : 's'} completed in total.
          <div className="tiny muted">Missed a day? No problem. Streaks are just a gentle record of your learning, not a score to protect.</div>
        </div>
      </div>
      <section className="section">
        <div className="section-head"><h2>Today</h2><span className="tiny muted">New challenges every day</span></div>
        {act.daily.map((c) => <Item key={c.id} c={c} />)}
      </section>
      <section className="section">
        <div className="section-head"><h2>This week</h2><span className="tiny muted">Resets on Monday</span></div>
        {act.weekly.map((c) => <Item key={c.id} c={c} />)}
      </section>
      <section className="section">
        <div className="section-head"><h2>Milestones</h2><span className="tiny muted">One-time</span></div>
        {act.milestones.map((c) => <Item key={c.id} c={c} />)}
      </section>
      <p className="tiny muted center">Challenges complete automatically when you do the activity. No notifications, no pressure.</p>
    </main>
  );
}
