// Shared preference pickers used by onboarding and the Preferences screen.
import { useState } from 'react';
import { X } from 'lucide-react';
import { INGREDIENTS, getIngredient } from '../../content/ingredients';
import { MEAL_CATEGORY_LABEL, type MealCategory } from '../../content/types';
import type { DietStyle, Lifestyle, Restriction, Skill } from '../../db/schema';
import { DIET_LABEL, RESTRICTION_LABEL } from '../../lib/suggest';
import { PillToggle } from '../../components/ui';

export const DIET_OPTIONS = (Object.keys(DIET_LABEL) as DietStyle[]).map((d) => ({ value: d, label: DIET_LABEL[d] }));
export const RESTRICTION_OPTIONS = (Object.keys(RESTRICTION_LABEL) as Restriction[]).map((r) => ({ value: r, label: RESTRICTION_LABEL[r] }));
export const LIFESTYLE_OPTIONS: { value: Lifestyle; label: string }[] = [
  { value: 'quick', label: 'Quick meals' },
  { value: 'budget', label: 'Budget-conscious' },
  { value: 'minimal-cooking', label: 'Minimal cooking' },
  { value: 'batch', label: 'Batch meal prep' },
  { value: 'family', label: 'Family-friendly' },
];
export const SKILL_OPTIONS: { value: Skill; label: string }[] = [
  { value: 'beginner', label: 'Beginner' },
  { value: 'intermediate', label: 'Some experience' },
  { value: 'confident', label: 'Confident cook' },
];
export const CUISINE_OPTIONS = ['Mediterranean', 'Italian', 'Indian', 'Asian', 'Mexican', 'Middle Eastern', 'North African', 'American', 'European', 'Indonesian', 'Japanese', 'French'].map((c) => ({ value: c, label: c }));
export const MEALTYPE_OPTIONS = (Object.keys(MEAL_CATEGORY_LABEL) as MealCategory[]).map((m) => ({ value: m, label: MEAL_CATEGORY_LABEL[m] }));

/** Choose ingredients from the library (favorites or ones to avoid). */
export function IngredientChooser({ label, value, onChange }: { label: string; value: string[]; onChange: (v: string[]) => void }) {
  const [q, setQ] = useState('');
  const s = q.trim().toLowerCase();
  const matches = s.length >= 2 ? INGREDIENTS.filter((i) => i.id !== 'water' && !value.includes(i.id) && (i.name.toLowerCase().includes(s) || i.aliases?.some((a) => a.includes(s)))).slice(0, 8) : [];
  return (
    <div className="field">
      <span className="field-label">{label}</span>
      {value.length > 0 && (
        <div className="row wrap" style={{ gap: 6, marginBottom: 8 }}>
          {value.map((id) => (
            <button key={id} className="chip active" onClick={() => onChange(value.filter((x) => x !== id))} aria-label={`Remove ${getIngredient(id)?.name ?? id}`}>
              {getIngredient(id)?.name ?? id} <X size={12} />
            </button>
          ))}
        </div>
      )}
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type to search, e.g. lentils" aria-label={`Search ${label}`} />
      {matches.length > 0 && (
        <div className="pill-toggle" style={{ marginTop: 8 }}>
          {matches.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onChange([...value, m.id]);
                setQ('');
              }}
            >
              + {m.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export { PillToggle };
