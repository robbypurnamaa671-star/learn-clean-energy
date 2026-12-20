import { useEffect, useId, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark, BookmarkCheck, ChevronLeft, Inbox } from 'lucide-react';
import { isBookmarked, toggleBookmark } from '../db/db';
import type { BookmarkKind } from '../db/schema';
import { pushBackHandler } from '../lib/backstack';
import { toast } from './Toast';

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

export function BookmarkButton({ kind, refId, label }: { kind: BookmarkKind; refId: string; label?: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => {
    let live = true;
    isBookmarked(kind, refId).then((v) => live && setOn(v));
    return () => {
      live = false;
    };
  }, [kind, refId]);
  return (
    <button
      className={`icon-btn ${on ? 'active' : ''}`}
      aria-pressed={on}
      aria-label={on ? `Remove ${label ?? 'item'} from saved` : `Save ${label ?? 'item'}`}
      onClick={async () => {
        const v = await toggleBookmark(kind, refId);
        setOn(v);
        toast(v ? 'Saved to your collection' : 'Removed from saved');
      }}
    >
      {on ? <BookmarkCheck size={20} /> : <Bookmark size={20} />}
    </button>
  );
}

export function Slider({ label, value, min, max, step, unit, onChange, format }: { label: string; value: number; min: number; max: number; step: number; unit?: string; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = useId();
  return (
    <div className="slider">
      <div className="row">
        <label htmlFor={id} className="small bold">
          {label}
        </label>
        <span className="val">
          {format ? format(value) : value.toLocaleString()} {unit}
        </span>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

/** Numeric input that keeps the user's raw text while typing, and reports a parsed number. */
export function NumberField({ label, value, onChange, unit, min = 0, max, step = 'any', hint }: { label: string; value: string; onChange: (v: string) => void; unit?: string; min?: number; max?: number; step?: string; hint?: string }) {
  const id = useId();
  const n = Number(value.replace(',', '.'));
  const invalid = value.trim() !== '' && (!Number.isFinite(n) || n < min || (max !== undefined && n > max));
  return (
    <label className="field" htmlFor={id}>
      <span>{label}</span>
      <div className="input-unit">
        <input id={id} className="input" inputMode="decimal" type="text" value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid} step={step} enterKeyHint="done" />
        {unit && <span className="unit">{unit}</span>}
      </div>
      {invalid && <small style={{ color: 'var(--danger)' }}>Enter a number{max !== undefined ? ` between ${min} and ${max}` : ` of at least ${min}`}.</small>}
      {hint && !invalid && <small className="muted tiny">{hint}</small>}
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
      <div className="muted" style={{ marginBottom: 16 }}>{text}</div>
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

export const DifficultyTag = ({ d }: { d: string }) => <span className={`tag ${d === 'beginner' ? '' : d === 'intermediate' ? 'sky' : 'amber'}`}>{d[0].toUpperCase() + d.slice(1)}</span>;
