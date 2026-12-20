import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

type T = { id: number; text: string; error?: boolean };
let push: ((t: Omit<T, 'id'>) => void) | null = null;
let seq = 0;

export function toast(text: string) {
  push?.({ text });
}
export function toastError(text: string) {
  push?.({ text, error: true });
}
/** Shows a friendly message for an unexpected error. */
export function reportError(e: unknown, fallback = 'Something went wrong. Please try again.') {
  console.error(e);
  const msg = e instanceof Error && e.name !== 'ValidationError' && e.message && e.message.length < 140 ? e.message : fallback;
  toastError(msg);
}

export function ToastHost() {
  const [items, setItems] = useState<T[]>([]);
  useEffect(() => {
    push = (t) => {
      const id = ++seq;
      setItems((cur) => [...cur.slice(-2), { ...t, id }]);
      setTimeout(() => setItems((cur) => cur.filter((x) => x.id !== id)), t.error ? 4200 : 2600);
    };
    return () => {
      push = null;
    };
  }, []);
  const t = items[items.length - 1];
  if (!t) return null;
  return (
    <div className="toast" role={t.error ? 'alert' : 'status'} aria-live="polite" key={t.id} style={t.error ? { background: 'var(--danger)', color: '#fff' } : undefined}>
      {t.error ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
      <span>{t.text}</span>
    </div>
  );
}
