import { Check, Plus } from 'lucide-react';
import { SMALL_ACTIONS } from '../../content/discover';
import { TopBar } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { usePersistentState } from '../../lib/hooks';
import { track } from '../../lib/engine';
import { dayKey } from '../../lib/util';

export default function SmallActions() {
  const [picked, setPicked] = usePersistentState<string[]>('small-actions', []);
  const toggle = (id: string) => {
    const on = !picked.includes(id);
    setPicked(on ? [...picked, id] : picked.filter((x) => x !== id));
    if (on) track('action_pick', id, { dedupeKey: `action:${id}:${dayKey()}` });
  };
  return (
    <main className="screen">
      <TopBar title="Small Actions, Big Impact" fallback="/explore/environment" />
      <p className="page-sub">Pick the actions you want to try. Your list is saved on this device. Every household is different, so choose what fits your situation.</p>
      <div className="card tint small" style={{ marginBottom: 12 }}>
        <strong>{picked.length}</strong> of {SMALL_ACTIONS.length} actions on your list
      </div>
      {SMALL_ACTIONS.map((a) => {
        const on = picked.includes(a.id);
        return (
          <div key={a.id} className="card" style={{ marginBottom: 10 }}>
            <div className="row" style={{ alignItems: 'flex-start' }}>
              <div className="tile-icon" style={{ width: 42, height: 42, borderRadius: 12, background: 'var(--surface-tint)', color: 'var(--primary)', display: 'grid', placeItems: 'center', flexShrink: 0 }}><Icon name={a.icon} /></div>
              <div className="grow">
                <div className="card-title">{a.title}</div>
                <p className="small" style={{ margin: '0 0 4px' }}>{a.text}</p>
                <p className="tiny muted" style={{ margin: 0 }}>{a.impact}</p>
              </div>
            </div>
            <button className={`btn sm ${on ? '' : 'secondary'}`} style={{ marginTop: 10 }} aria-pressed={on} onClick={() => toggle(a.id)}>
              {on ? <><Check size={16} /> On my list</> : <><Plus size={16} /> I’ll try this</>}
            </button>
          </div>
        );
      })}
      <p className="tiny muted center">Savings depend on your appliances, climate and habits. These are general ideas, not guarantees.</p>
    </main>
  );
}
