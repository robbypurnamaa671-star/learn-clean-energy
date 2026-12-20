import { useEffect, useId, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Heart, Inbox, Info, Minus, Plus } from 'lucide-react';
import type { FavoriteKind } from '../db/schema';
import { pushBackHandler } from '../lib/backstack';
import { macroSplit, roundG, roundKcal, type Macros } from '../lib/nutrition';
import { isFavorite, toggleFavorite } from '../services/recipes';
import { reportError, toast } from './Toast';

export function TopBar({ title, back = true, actions, fallback = '/' }: { title?: string; back?: boolean; actions?: ReactNode; fallback?: string }) {
  const nav = useNavigate();
  return (
    <header className="topbar">
      {back && (
        <button
          className="icon-btn"
          aria-label="Go back"
          onClick={() => {
            if (window.history.state && window.history.state.idx > 0) nav(-1);
            else nav(fallback, { replace: true });
          }}
        >
          <ChevronLeft size={22} />
        </button>
      )}
      <h1>{title}</h1>
      {actions}
    </header>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="loading" role="status" aria-live="polite">
      <div className="center">
        <div className="spinner" style={{ margin: '0 auto 10px' }} />
        <span className="small">{label}</span>
      </div>
    </div>
  );
}

export function ErrorNote({ text }: { text: string }) {
  return (
    <div className="empty" role="alert">
      <h3>Could not load</h3>
      <p className="small">{text}</p>
    </div>
  );
}

export function Empty({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon ?? <Inbox size={28} />}</div>
      <h3>{title}</h3>
      {text && <p className="small">{text}</p>}
      {action}
    </div>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p className="notice">
      <Info size={14} />
      <span>{children}</span>
    </p>
  );
}

export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v)} aria-label={label}>
      <div style={{ width: `${v}%` }} />
    </div>
  );
}

export function Ring({ value, size = 64, stroke = 7, children, color = 'var(--primary)', track = 'var(--surface-2)' }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string; track?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.max(0, Math.min(100, value));
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={track} strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: 'stroke-dashoffset 0.5s' }} />
      </svg>
      <div className="ring-label">{children}</div>
    </div>
  );
}

/** Numeric input that keeps the user's raw text while typing and validates the range. */
export function NumberField({ label, value, onChange, unit, min = 0, max, hint, required, integer }: { label: string; value: string; onChange: (v: string) => void; unit?: string; min?: number; max?: number; hint?: string; required?: boolean; integer?: boolean }) {
  const id = useId();
  const n = Number(value.replace(',', '.'));
  const empty = value.trim() === '';
  const invalid = (!empty && (!Number.isFinite(n) || n < min || (max !== undefined && n > max) || (integer && !Number.isInteger(n)))) || (required && empty && value !== '');
  return (
    <label className="field" htmlFor={id}>
      <span>
        {label}
        {required ? '' : ' (optional)'}
      </span>
      <div className="input-unit">
        <input id={id} className="input" inputMode="decimal" type="text" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} enterKeyHint="done" />
        {unit && <span className="unit">{unit}</span>}
      </div>
      {invalid && <small className="danger-text">Enter {integer ? 'a whole number' : 'a number'}{max !== undefined ? ` between ${min} and ${max}` : ` of at least ${min}`}.</small>}
      {hint && !invalid && <small className="muted tiny">{hint}</small>}
    </label>
  );
}

export function TextField({ label, value, onChange, placeholder, max = 120, required, multiline, error }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; max?: number; required?: boolean; multiline?: boolean; error?: string }) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>
        {label}
        {required ? '' : ' (optional)'}
      </span>
      {multiline ? (
        <textarea id={id} className="textarea" style={{ minHeight: 90 }} value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input id={id} className="input" value={value} maxLength={max} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} aria-invalid={!!error} />
      )}
      {error && <small className="danger-text">{error}</small>}
    </label>
  );
}

export function SelectField<T extends string>({ label, value, onChange, options }: { label: string; value: T; onChange: (v: T) => void; options: { value: T; label: string }[] }) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <select id={id} className="select input" value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function DateField({ label, value, onChange, required, max, min }: { label: string; value: string; onChange: (v: string) => void; required?: boolean; max?: string; min?: string }) {
  const id = useId();
  return (
    <label className="field" htmlFor={id}>
      <span>
        {label}
        {required ? '' : ' (optional)'}
      </span>
      <input id={id} className="input" type="date" value={value} max={max} min={min} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Segmented<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div className="segmented" role="tablist" aria-label={label}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} className={value === o.value ? 'active' : ''} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function PillToggle<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T[]; onChange: (v: T[]) => void; label: string }) {
  return (
    <div className="pill-toggle" role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button key={o.value} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => onChange(on ? value.filter((x) => x !== o.value) : [...value, o.value])}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Stepper({ value, onChange, min = 1, max = 50, step = 1, label }: { value: number; onChange: (v: number) => void; min?: number; max?: number; step?: number; label: string }) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, Math.round((value - step) * 100) / 100))}>
        <Minus size={18} />
      </button>
      <span className="val" aria-live="polite">
        {value}
      </span>
      <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, Math.round((value + step) * 100) / 100))}>
        <Plus size={18} />
      </button>
    </div>
  );
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const pop = pushBackHandler(onClose);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      pop();
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="grabber" />
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function ConfirmSheet({ open, title, text, confirmLabel, danger, onConfirm, onCancel }: { open: boolean; title: string; text: ReactNode; confirmLabel: string; danger?: boolean; onConfirm: () => void; onCancel: () => void }) {
  return (
    <Sheet open={open} onClose={onCancel} title={title}>
      <div className="muted" style={{ marginBottom: 16 }}>
        {text}
      </div>
      <div className="grid-2">
        <button className="btn outline" onClick={onCancel}>
          Cancel
        </button>
        <button className={`btn ${danger ? 'danger' : ''}`} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Sheet>
  );
}

export function FavoriteButton({ kind, refId, label, className = 'icon-btn' }: { kind: FavoriteKind; refId: string; label: string; className?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    isFavorite(kind, refId).then((v) => live && setOn(v));
    return () => {
      live = false;
    };
  }, [kind, refId]);
  return (
    <button
      className={className}
      aria-pressed={on}
      aria-label={on ? `Remove ${label} from favorites` : `Add ${label} to favorites`}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
          const v = await toggleFavorite(kind, refId);
          setOn(v);
          toast(v ? 'Added to favorites' : 'Removed from favorites');
        } catch (err) {
          reportError(err);
        }
      }}
    >
      <Heart size={19} fill={on ? 'currentColor' : 'none'} color={on ? 'var(--danger)' : 'currentColor'} />
    </button>
  );
}

export function MacroSummary({ m, showFiber = true }: { m: Macros; showFiber?: boolean }) {
  const s = macroSplit(m);
  return (
    <div>
      <div className="macro-bar" aria-hidden="true">
        <div className="m-protein" style={{ width: `${s.protein}%` }} />
        <div className="m-carbs" style={{ width: `${s.carbs}%` }} />
        <div className="m-fat" style={{ width: `${s.fat}%` }} />
      </div>
      <div className="legend">
        <span>
          <i className="m-protein" /> Protein {roundG(m.protein)} g
        </span>
        <span>
          <i className="m-carbs" /> Carbs {roundG(m.carbs)} g
        </span>
        <span>
          <i className="m-fat" /> Fat {roundG(m.fat)} g
        </span>
        {showFiber && (
          <span>
            <i className="m-fiber" /> Fiber {roundG(m.fiber)} g
          </span>
        )}
      </div>
    </div>
  );
}

export function Kcal({ v }: { v: number }) {
  return <>{roundKcal(v).toLocaleString()} kcal</>;
}

/** Simple accessible bar chart for real user data. */
export function BarChart({ data, goal, format, label }: { data: { label: string; value: number; title?: string }[]; goal?: number | null; format?: (v: number) => string; label: string }) {
  const max = Math.max(1, ...data.map((d) => d.value), goal ?? 0);
  const H = 100;
  return (
    <figure style={{ margin: 0 }}>
      <div className="chart-wrap">
        {goal ? <div className="chart-goal" style={{ top: 17 + (1 - goal / max) * H }} aria-hidden="true" /> : null}
        <div className="chart" role="img" aria-label={`${label}: ${data.map((d) => `${d.title ?? d.label} ${format ? format(d.value) : d.value}`).join(', ')}`}>
          {data.map((d, i) => (
            <div className="col" key={i}>
              <span className="v">{d.value > 0 ? (format ? format(d.value) : Math.round(d.value)) : '\u00a0'}</span>
              <div className="area" style={{ height: H }}>
                <div className={`b ${d.value <= 0 ? 'zero' : goal && d.value >= goal ? 'goal' : ''}`} style={{ height: Math.max(2, (Math.max(0, d.value) / max) * H) }} />
              </div>
              <span className="l">{d.label}</span>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}

export function KV({ k, v }: { k: ReactNode; v: ReactNode }) {
  return (
    <div className="inline-kv">
      <span className="muted">{k}</span>
      <b>{v}</b>
    </div>
  );
}
