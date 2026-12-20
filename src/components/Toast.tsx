import { useEffect, useState } from 'react';
import { Award, CheckCircle2, Sparkles, TrendingUp } from 'lucide-react';
import { onReward, type RewardEvent } from '../lib/engine';

type T = { id: number; text: string; kind?: RewardEvent['kind'] };
let push: ((t: Omit<T, 'id'>) => void) | null = null;
let seq = 0;

export function toast(text: string) {
  push?.({ text });
}

export function ToastHost() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    push = (t) => {
      const id = ++seq;
      setItems((cur) => [...cur.slice(-2), { ...t, id }]);
      setTimeout(() => setItems((cur) => cur.filter((x) => x.id !== id)), 2800);
    };
    const off = onReward((events) => {
      for (const e of events) push?.({ text: e.xp && e.kind !== 'xp' ? `${e.title} · +${e.xp} XP` : e.title, kind: e.kind });
    });
    return () => {
      push = null;
      off();
    };
  }, []);
  const t = items[items.length - 1];
  if (!t) return null;
  const Icon = t.kind === 'achievement' ? Award : t.kind === 'level' ? TrendingUp : t.kind ? Sparkles : CheckCircle2;
  return (
    <div className="toast" role="status" aria-live="polite" key={t.id}>
      <Icon size={18} />
      <span>{t.text}</span>
    </div>
  );
}
