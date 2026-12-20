import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Circle, Flag, Medal, Trophy } from 'lucide-react';
import { AUTO_METRICS, CHALLENGES, CHALLENGE_BY_ID } from '../../content/challenges';
import type { ChallengeDef, Recipe } from '../../content/types';
import { getDB } from '../../db/db';
import type { ChallengeRun } from '../../db/schema';
import { dayKey, diffDays, fmtDay } from '../../lib/dates';
import { useLive, useRecipeMap } from '../../lib/hooks';
import { useSettings } from '../../lib/settings';
import { challengeProgress, deleteChallengeRun, listChallengeRuns, startChallenge, stopChallenge, toggleCheckIn } from '../../services/misc';
import { ConfirmSheet, Loading, Notice, ProgressBar, Sheet, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

export default function Challenges() {
  const recipes = useRecipeMap();
  const runs = useLive(listChallengeRuns, [], ['challengeRuns']);
  const [info, setInfo] = useState<ChallengeDef | null>(null);
  const list = runs.value ?? [];
  const active = list.filter((r) => r.status === 'active' && r.endDate >= dayKey());
  const ended = list.filter((r) => !active.includes(r));
  const activeIds = new Set(active.map((r) => r.challengeId));

  return (
    <main className="screen">
      <TopBar title="Challenges" />
      <p className="small muted">Small, friendly goals to try new habits. Skip a day? No problem: progress only ever counts up, and you can stop or restart any time.</p>
      {!runs.value || !recipes ? <Loading /> : (
        <>
          <section className="section">
            <div className="section-head"><h2>In progress</h2></div>
            {active.length === 0 ? <p className="small muted">No active challenges. Pick one below when you feel like it.</p> : active.map((r) => <RunCard key={r.id} run={r} recipes={recipes} />)}
          </section>

          <section className="section">
            <div className="section-head"><h2>Choose a challenge</h2></div>
            {CHALLENGES.map((c) => (
              <div key={c.id} className="list-item">
                <div className="grow">
                  <div className="title">{c.title}</div>
                  <div className="sub">{c.days} days · goal {c.target} · {AUTO_METRICS.includes(c.metric) ? 'tracked automatically' : 'daily check-in'}</div>
                </div>
                <button className="btn sm outline" onClick={() => setInfo(c)}>{activeIds.has(c.id) ? 'Details' : 'Start'}</button>
              </div>
            ))}
          </section>

          <Achievements runs={list} />

          {ended.length > 0 && (
            <section className="section">
              <div className="section-head"><h2>History</h2></div>
              {ended.map((r) => <PastRun key={r.id} run={r} recipes={recipes} />)}
            </section>
          )}
        </>
      )}
      <Sheet open={!!info} onClose={() => setInfo(null)} title={info?.title ?? ''}>
        {info && (
          <>
            <p>{info.description}</p>
            <p className="small"><b>How it is counted:</b> {info.howCounted}</p>
            <ul className="small">{info.tips.map((t) => <li key={t}>{t}</li>)}</ul>
            {activeIds.has(info.id) ? (
              <p className="small muted">This challenge is already running.</p>
            ) : (
              <button
                className="btn block"
                onClick={async () => {
                  try {
                    await startChallenge(info.id);
                    toast('Challenge started. Good luck!');
                    setInfo(null);
                  } catch (e) {
                    reportError(e);
                  }
                }}
              >
                <Flag size={18} /> Start today
              </button>
            )}
          </>
        )}
      </Sheet>
    </main>
  );
}

function RunCard({ run, recipes }: { run: ChallengeRun; recipes: Record<string, Recipe> }) {
  const def = CHALLENGE_BY_ID[run.challengeId];
  const s = useSettings();
  const [count, setCount] = useState<number | null>(null);
  const [stop, setStop] = useState(false);
  const today = dayKey();
  useEffect(() => {
    let live = true;
    challengeProgress(run, recipes).then((n) => live && setCount(n), reportError);
    return () => {
      live = false;
    };
  }, [run, recipes]);
  if (!def) return null;
  const manual = !AUTO_METRICS.includes(def.metric);
  const checked = run.checkIns.includes(today);
  const left = diffDays(today, run.endDate);
  return (
    <div className="card" style={{ marginBottom: 10 }}>
      <div className="row between">
        <b>{def.title}</b>
        <span className="tag">{left === 0 ? 'last day' : `${left + 1} days left`}</span>
      </div>
      <p className="small muted" style={{ margin: '4px 0 8px' }}>{def.description}</p>
      <ProgressBar value={count === null ? 0 : (count / def.target) * 100} label={`${def.title} progress`} />
      <div className="row between small" style={{ marginTop: 6 }}>
        <span>{count === null ? '…' : `${Math.min(count, def.target)} of ${def.target}`}</span>
        <span className="muted">{fmtDay(run.startDate, { month: 'short', day: 'numeric' })} – {fmtDay(run.endDate, { month: 'short', day: 'numeric' })}</span>
      </div>
      {def.metric === 'waterDays' && !s.waterGoalMl && <p className="small warn-text">Set your own water goal in the Water tracker so days can be counted.</p>}
      <p className="tiny muted" style={{ margin: '6px 0' }}>{def.howCounted}</p>
      <div className="row" style={{ gap: 8 }}>
        {manual && (
          <button
            className={`btn sm ${checked ? 'secondary' : ''}`}
            aria-pressed={checked}
            onClick={async () => {
              try {
                await toggleCheckIn(run.id, today);
                toast(checked ? 'Check-in removed' : 'Nice! Checked in for today');
              } catch (e) {
                reportError(e);
              }
            }}
          >
            {checked ? <CheckCircle2 size={16} /> : <Circle size={16} />} {checked ? 'Done today' : 'I did it today'}
          </button>
        )}
        <button className="btn sm outline" onClick={() => setStop(true)}>Stop</button>
      </div>
      <ConfirmSheet
        open={stop}
        title="Stop this challenge?"
        text="Your progress so far stays in your history."
        confirmLabel="Stop challenge"
        onCancel={() => setStop(false)}
        onConfirm={async () => {
          setStop(false);
          try {
            await stopChallenge(run.id);
            toast('Challenge stopped');
          } catch (e) {
            reportError(e);
          }
        }}
      />
    </div>
  );
}

function PastRun({ run, recipes }: { run: ChallengeRun; recipes: Record<string, Recipe> }) {
  const def = CHALLENGE_BY_ID[run.challengeId];
  const [count, setCount] = useState<number | null>(null);
  const [del, setDel] = useState(false);
  useEffect(() => {
    let live = true;
    challengeProgress(run, recipes).then((n) => live && setCount(n), () => undefined);
    return () => {
      live = false;
    };
  }, [run, recipes]);
  if (!def) return null;
  const done = run.status === 'completed';
  return (
    <div className="list-item">
      {done ? <Trophy size={20} color="var(--amber)" /> : <Flag size={20} />}
      <div className="grow">
        <div className="title">{def.title}</div>
        <div className="sub">
          {done ? 'Completed' : run.status === 'stopped' ? 'Stopped' : 'Ended'} · {count === null ? '…' : `${Math.min(count, def.target)}/${def.target}`} · {fmtDay(run.startDate, { month: 'short', day: 'numeric' })}
        </div>
      </div>
      <button className="link-btn" onClick={() => setDel(true)}>Remove</button>
      <ConfirmSheet
        open={del}
        title="Remove from history?"
        text="This removes the record of this challenge. Your meals and logs are not affected."
        confirmLabel="Remove"
        danger
        onCancel={() => setDel(false)}
        onConfirm={async () => {
          setDel(false);
          try {
            await deleteChallengeRun(run.id);
          } catch (e) {
            reportError(e);
          }
        }}
      />
    </div>
  );
}

/** Simple achievements computed from the user's own records. */
function Achievements({ runs }: { runs: ChallengeRun[] }) {
  const data = useLive(async () => {
    const db = await getDB();
    const [cooked, planned, consumed, waste, articles, lists, custom, prep] = await Promise.all([
      db.getAll('cooked'),
      db.getAll('plannedMeals'),
      db.count('consumed'),
      db.count('waste'),
      db.getAll('articleProgress'),
      db.count('groceryLists'),
      db.count('customRecipes'),
      db.count('prepSessions'),
    ]);
    return {
      cooked: cooked.length,
      distinctCooked: new Set(cooked.map((c) => c.recipeId)).size,
      daysPlanned: new Set(planned.map((p) => p.date)).size,
      consumed,
      waste,
      read: articles.filter((a) => a.completed).length,
      lists,
      custom,
      prep,
    };
  }, []);
  const d = data.value;
  if (!d) return null;
  const completed = runs.filter((r) => r.status === 'completed').length;
  const badges = [
    { name: 'First meal cooked', got: d.cooked >= 1, hint: 'Mark a recipe as cooked' },
    { name: '10 meals cooked', got: d.cooked >= 10, hint: `${Math.min(d.cooked, 10)}/10 cooked` },
    { name: 'Explorer: 5 recipes', got: d.distinctCooked >= 5, hint: `${Math.min(d.distinctCooked, 5)}/5 different recipes` },
    { name: 'Planner: 7 days', got: d.daysPlanned >= 7, hint: `${Math.min(d.daysPlanned, 7)}/7 days planned` },
    { name: 'First grocery list', got: d.lists >= 1, hint: 'Create a grocery list' },
    { name: 'Meal logger', got: d.consumed >= 10, hint: `${Math.min(d.consumed, 10)}/10 meals logged` },
    { name: 'Waste watcher', got: d.waste >= 1, hint: 'Log food waste honestly once' },
    { name: 'Curious reader', got: d.read >= 3, hint: `${Math.min(d.read, 3)}/3 articles read` },
    { name: 'Own recipe', got: d.custom >= 1, hint: 'Create a recipe' },
    { name: 'Meal prepper', got: d.prep >= 1, hint: 'Plan a prep session' },
    { name: 'Challenge done', got: completed >= 1, hint: 'Complete a challenge' },
    { name: 'Three challenges', got: completed >= 3, hint: `${Math.min(completed, 3)}/3 completed` },
  ];
  return (
    <section className="section">
      <div className="section-head"><h2>Achievements</h2><span className="small muted">{badges.filter((b) => b.got).length}/{badges.length}</span></div>
      <div className="grid-3">
        {badges.map((b) => (
          <div key={b.name} className={`badge-tile ${b.got ? '' : 'locked'}`} aria-label={`${b.name}: ${b.got ? 'earned' : 'not yet earned'}`}>
            <div className="medal">{b.got ? <Medal size={26} /> : <Award size={26} />}</div>
            <div className="name">{b.name}</div>
            {!b.got && <div className="tiny muted">{b.hint}</div>}
          </div>
        ))}
      </div>
      <Notice>Achievements are only counted from what you record in this app, on this device.</Notice>
    </section>
  );
}
