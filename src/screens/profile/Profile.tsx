import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, Bookmark, ChevronRight, Database, Flame, Info, NotebookPen, Pencil, Settings as SettingsIcon, Target } from 'lucide-react';
import { useUserData } from '../../lib/hooks';
import { Loading, ProgressBar, Ring, Sheet } from '../../components/ui';
import { saveProfile } from '../../db/db';
import { ACHIEVEMENTS, LEVELS, completedLessonIds, completedPaths } from '../../lib/progress';
import { LEARNING_PATHS, LESSONS } from '../../content/lessons';
import { Icon } from '../../components/Icon';
import { formatDate } from '../../lib/util';

export default function Profile() {
  const { data } = useUserData();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  if (!data) return <Loading />;
  const { all, profile, xp, level, streak } = data;
  const done = completedLessonIds(all.lessons);
  const paths = completedPaths(all.lessons);
  const totalQ = all.attempts.reduce((s, a) => s + a.total, 0);
  const accuracy = totalQ ? Math.round((all.attempts.reduce((s, a) => s + a.score, 0) / totalQ) * 100) : null;
  const overall = (done.size / LESSONS.length) * 100;
  const earned = new Set(all.achievements.map((a) => a.id));

  return (
    <main className="screen">
      <div className="card hero">
        <div className="row">
          <div style={{ width: 60, height: 60, borderRadius: 20, background: 'var(--lime)', color: 'var(--forest)', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: '1.5rem' }} aria-hidden="true">
            {(profile?.displayName || 'E')[0].toUpperCase()}
          </div>
          <div className="grow">
            <div style={{ fontWeight: 800, fontSize: '1.25rem' }}>{profile?.displayName || 'Energy Explorer'}</div>
            <div className="muted small">Level {level.level} · {level.name}</div>
            {profile && <div className="muted tiny">Learning since {formatDate(profile.createdAt)}</div>}
          </div>
          <button className="icon-btn" aria-label="Edit display name" onClick={() => { setName(profile?.displayName ?? ''); setEditing(true); }}><Pencil size={18} /></button>
        </div>
        <div style={{ marginTop: 14 }}>
          <div className="row between tiny muted" style={{ marginBottom: 6 }}><span>{xp} XP</span><span>{level.next ? `${level.toNext} XP to level ${level.next.level}` : 'Max level'}</span></div>
          <ProgressBar value={level.pct} label="Level progress" />
        </div>
      </div>

      <div className="grid-3" style={{ marginTop: 12 }}>
        <div className="stat"><div className="num">{done.size}</div><div className="lbl">Lessons done</div></div>
        <div className="stat"><div className="num">{all.attempts.length}</div><div className="lbl">Quizzes done</div></div>
        <div className="stat"><div className="num">{accuracy === null ? '—' : `${accuracy}%`}</div><div className="lbl">Quiz accuracy</div></div>
        <div className="stat"><div className="num row" style={{ gap: 4 }}><Flame size={18} color="var(--warning)" />{streak.current}</div><div className="lbl">Day streak (best {streak.best})</div></div>
        <div className="stat"><div className="num">{all.achievements.length}<span className="small muted">/{ACHIEVEMENTS.length}</span></div><div className="lbl">Badges</div></div>
        <div className="stat"><div className="num">{paths.length}<span className="small muted">/{LEARNING_PATHS.length}</span></div><div className="lbl">Paths done</div></div>
      </div>

      <section className="section card row">
        <Ring value={overall} size={70}><span style={{ fontSize: '0.9rem' }}>{Math.round(overall)}%</span></Ring>
        <div className="grow">
          <div className="card-title">Overall learning progress</div>
          <div className="small muted">{done.size} of {LESSONS.length} lessons across {LEARNING_PATHS.length} paths. {paths.length > 0 && `Completed: ${paths.map((p) => LEARNING_PATHS.find((x) => x.id === p)?.name).join(', ')}.`}</div>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Badges</h2><Link to="/profile/badges">See all</Link></div>
        <div className="hscroll">
          {ACHIEVEMENTS.map((a) => (
            <div key={a.id} className={`badge-tile ${earned.has(a.id) ? '' : 'locked'}`} style={{ width: 100 }}>
              <div className="medal"><Icon name={a.icon} size={26} /></div>
              <div className="name">{a.name}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="section">
        {[
          { to: '/profile/challenges', icon: <Target size={20} />, t: 'Challenges', s: 'Daily, weekly and milestone challenges' },
          { to: '/profile/journal', icon: <NotebookPen size={20} />, t: 'Learning journal', s: `${all.notesCount} note${all.notesCount === 1 ? '' : 's'}` },
          { to: '/profile/saved', icon: <Bookmark size={20} />, t: 'Saved topics', s: 'Bookmarks and favorites' },
          { to: '/profile/badges', icon: <Award size={20} />, t: 'Achievements & levels', s: `Level ${level.level} of ${LEVELS.length}` },
          { to: '/profile/backup', icon: <Database size={20} />, t: 'Backup & restore', s: 'Export or import your data' },
          { to: '/profile/settings', icon: <SettingsIcon size={20} />, t: 'Settings', s: 'Theme, text size, units and defaults' },
          { to: '/profile/about', icon: <Info size={20} />, t: 'About & privacy', s: 'Offline, no account, no tracking' },
        ].map((x) => (
          <Link key={x.to} to={x.to} className="list-item pressable">
            <div className="thumb" style={{ width: 42, height: 42 }}>{x.icon}</div>
            <div className="grow"><div className="title">{x.t}</div><div className="sub">{x.s}</div></div>
            <ChevronRight size={18} className="muted" />
          </Link>
        ))}
      </section>

      <Sheet open={editing} onClose={() => setEditing(false)} title="Display name">
        <p className="small muted">Stored only on this device. Leave blank to stay anonymous.</p>
        <input className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} aria-label="Display name" />
        <button className="btn block" style={{ marginTop: 12 }} onClick={async () => { await saveProfile(name); setEditing(false); }}>Save</button>
      </Sheet>
    </main>
  );
}
