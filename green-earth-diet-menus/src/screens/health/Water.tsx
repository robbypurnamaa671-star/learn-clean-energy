import { useState } from 'react';
import { Droplet, Trash2 } from 'lucide-react';
import { addDays, dayKey, fmtDay, fmtTime, fmtWeekday } from '../../lib/dates';
import { useLive } from '../../lib/hooks';
import { formatWater, setSettings, useSettings } from '../../lib/settings';
import { parseNum } from '../../lib/units';
import { addWater, removeWater, waterBetween, waterOn } from '../../services/tracking';
import { BarChart, Loading, Notice, NumberField, Ring, Sheet, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';

const OZ = 29.5735;
const QUICK_METRIC = [150, 250, 330, 500];
const QUICK_US = [6, 8, 12, 16];

export default function Water() {
  const s = useSettings();
  const today = dayKey();
  const [custom, setCustom] = useState('');
  const [goalOpen, setGoalOpen] = useState(false);
  const data = useLive(async () => ({ today: await waterOn(today), week: await waterBetween(addDays(today, -6), today) }), [today], ['water']);
  const v = data.value;
  const total = v ? v.today.reduce((a, w) => a + w.ml, 0) : 0;
  const pct = s.waterGoalMl ? (total / s.waterGoalMl) * 100 : 0;
  const us = s.units === 'us';
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));

  const log = async (ml: number) => {
    try {
      await addWater(ml);
      toast(`Added ${formatWater(ml)}`);
    } catch (e) {
      reportError(e);
    }
  };
  const customN = parseNum(custom);
  const customMl = customN === null ? null : us ? customN * OZ : customN;
  const customOk = customMl !== null && customMl >= 1 && customMl <= 5000;

  return (
    <main className="screen">
      <TopBar title="Water tracker" />
      <section className="card water-glass">
        <Ring value={pct} size={96} stroke={9} color="#4a90c2">
          <Droplet size={22} color="#4a90c2" />
        </Ring>
        <div className="grow">
          <div className="small muted">Today</div>
          <div style={{ fontSize: '1.6rem', fontWeight: 800 }}>{formatWater(total)}</div>
          {s.waterGoalMl ? (
            <div className="small muted">
              of your {formatWater(s.waterGoalMl)} goal{total >= s.waterGoalMl ? ' · reached' : ''}
            </div>
          ) : (
            <div className="small muted">No goal set yet</div>
          )}
          <button className="link-btn" style={{ paddingLeft: 0 }} onClick={() => setGoalOpen(true)}>
            {s.waterGoalMl ? 'Change goal' : 'Set a personal goal'}
          </button>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Add a drink</h2></div>
        <div className="water-btns">
          {(us ? QUICK_US.map((oz) => oz * OZ) : QUICK_METRIC).map((ml) => (
            <button key={ml} onClick={() => log(ml)} aria-label={`Add ${formatWater(ml)}`}>
              <Droplet size={18} color="#4a90c2" />
              {formatWater(ml)}
              <small>{ml < 200 ? 'small glass' : ml < 300 ? 'glass' : ml < 400 ? 'can / mug' : 'bottle'}</small>
            </button>
          ))}
        </div>
        <div className="row" style={{ marginTop: 12, alignItems: 'flex-end' }}>
          <div className="grow">
            <NumberField label="Custom amount" value={custom} onChange={setCustom} unit={us ? 'fl oz' : 'ml'} min={1} max={us ? 169 : 5000} />
          </div>
          <button
            className="btn"
            style={{ marginBottom: 14 }}
            disabled={!customOk}
            onClick={async () => {
              if (!customOk || customMl === null) return;
              await log(customMl);
              setCustom('');
            }}
          >
            Add
          </button>
        </div>
      </section>

      <section className="section">
        <div className="section-head"><h2>Today's log</h2></div>
        {!v ? <Loading /> : v.today.length === 0 ? (
          <p className="small muted">Nothing logged today. The count starts fresh each day at midnight on this device.</p>
        ) : (
          [...v.today].reverse().map((w) => (
            <div key={w.id} className="list-item">
              <Droplet size={18} color="#4a90c2" />
              <div className="grow">
                <div className="title">{formatWater(w.ml)}</div>
                <div className="sub">{fmtTime(w.at)}</div>
              </div>
              <button
                className="icon-btn"
                aria-label={`Delete ${formatWater(w.ml)} entry`}
                onClick={async () => {
                  try {
                    await removeWater(w.id);
                    toast('Entry removed');
                  } catch (e) {
                    reportError(e);
                  }
                }}
              >
                <Trash2 size={18} />
              </button>
            </div>
          ))
        )}
      </section>

      {v && (
        <section className="section card">
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800 }}>Last 7 days</h2>
          <BarChart
            label="Water per day"
            goal={s.waterGoalMl ? (us ? s.waterGoalMl / OZ : s.waterGoalMl / 1000) : null}
            format={(n) => (us ? `${Math.round(n)}` : n.toFixed(1))}
            data={days.map((d) => {
              const ml = v.week.filter((w) => w.date === d).reduce((a, w) => a + w.ml, 0);
              return { label: fmtWeekday(d, 'narrow'), title: fmtDay(d), value: us ? ml / OZ : ml / 1000 };
            })}
          />
          <p className="tiny muted" style={{ marginTop: 6 }}>Values in {us ? 'fl oz' : 'litres'}.{s.waterGoalMl ? ' The line marks your goal.' : ''}</p>
        </section>
      )}

      <Notice>
        Fluid needs vary with body size, activity, climate and health, and food also provides water. There is no single target that fits everyone. If you have a heart or kidney condition or have been told to limit fluids, follow your clinician's advice.
      </Notice>
      <GoalSheet open={goalOpen} onClose={() => setGoalOpen(false)} />
    </main>
  );
}

function GoalSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const s = useSettings();
  const us = s.units === 'us';
  const [val, setVal] = useState(s.waterGoalMl ? String(Math.round(us ? s.waterGoalMl / OZ : s.waterGoalMl)) : '');
  const n = parseNum(val);
  const ml = n === null ? null : us ? n * OZ : n;
  const ok = ml !== null && ml >= 250 && ml <= 8000;
  return (
    <Sheet open={open} onClose={onClose} title="Personal water goal">
      <p className="small muted">Pick an amount that suits you. The Water calculator in Tools gives a rough starting estimate you can adjust.</p>
      <NumberField label="Daily goal" value={val} onChange={setVal} unit={us ? 'fl oz' : 'ml'} min={us ? 9 : 250} max={us ? 270 : 8000} required />
      <div className="grid-2">
        <button
          className="btn outline"
          onClick={() => {
            setSettings({ waterGoalMl: null });
            setVal('');
            toast('Goal removed');
            onClose();
          }}
        >
          No goal
        </button>
        <button
          className="btn"
          disabled={!ok}
          onClick={() => {
            if (!ok || ml === null) return;
            setSettings({ waterGoalMl: Math.round(ml) });
            toast('Goal saved');
            onClose();
          }}
        >
          Save
        </button>
      </div>
    </Sheet>
  );
}
