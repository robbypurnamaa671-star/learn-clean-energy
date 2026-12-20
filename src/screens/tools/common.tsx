import { useCallback, useRef, type ReactNode } from 'react';
import { AlertTriangle, FunctionSquare } from 'lucide-react';
import { trackToolUse } from '../../lib/engine';

/** Returns a callback that records genuine tool use once, on the first interaction. */
export function useToolTracker(toolId: string) {
  const done = useRef(false);
  return useCallback(() => {
    if (done.current) return;
    done.current = true;
    trackToolUse(toolId);
  }, [toolId]);
}

export function FormulaCard({ formula, assumptions, children }: { formula: string; assumptions: string[]; children?: ReactNode }) {
  return (
    <section className="card" style={{ marginTop: 16 }}>
      <div className="row bold small" style={{ marginBottom: 8 }}><FunctionSquare size={16} /> Formula, units & assumptions</div>
      <div className="formula">{formula}</div>
      <ul className="small muted" style={{ paddingLeft: 18, margin: '10px 0 0' }}>{assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
      {children}
    </section>
  );
}

export function Disclaimer({ children }: { children: ReactNode }) {
  return (
    <div className="callout amber small" style={{ marginTop: 12 }}>
      <div className="callout-title"><AlertTriangle size={16} /> Educational estimate</div>
      {children}
    </div>
  );
}

export function ResultCard({ label, value, unit, items }: { label: string; value: string; unit?: string; items?: { k: string; v: string }[] }) {
  return (
    <section className="result" aria-live="polite">
      <div className="muted small">{label}</div>
      <div className="big">{value} <span style={{ fontSize: '1rem', fontWeight: 600 }}>{unit}</span></div>
      {items && items.length > 0 && (
        <div className="result-grid">
          {items.map((i) => <div key={i.k}><div className="v">{i.v}</div><div className="k">{i.k}</div></div>)}
        </div>
      )}
    </section>
  );
}
