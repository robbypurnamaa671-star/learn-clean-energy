import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { UserProfile } from '../../db/schema';
import { getProfile, saveProfile } from '../../services/misc';
import { Loading, Notice, PillToggle, Segmented, TextField, TopBar } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';
import { CUISINE_OPTIONS, DIET_OPTIONS, IngredientChooser, LIFESTYLE_OPTIONS, MEALTYPE_OPTIONS, RESTRICTION_OPTIONS, SKILL_OPTIONS } from './prefs-fields';

export default function Preferences() {
  const nav = useNavigate();
  const [p, setP] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => {
    getProfile().then(setP, reportError);
  }, []);
  if (!p) return <main className="screen"><TopBar title="Food preferences" fallback="/profile" /><Loading /></main>;
  const set = (patch: Partial<UserProfile>) => setP({ ...p, ...patch });
  const conflict = p.favoriteIngredients.filter((i) => p.avoidIngredients.includes(i));

  return (
    <main className="screen">
      <TopBar title="Food preferences" fallback="/profile" />
      <p className="small muted">Used to tailor meal suggestions and to warn you about recipes that may not fit. You can change these any time.</p>
      <TextField label="Your name" value={p.displayName} onChange={(displayName) => set({ displayName })} max={40} placeholder="Shown on the home screen" />

      <section className="section">
        <div className="section-head"><h2>Eating style</h2></div>
        <PillToggle label="Eating style" options={DIET_OPTIONS} value={p.diets} onChange={(diets) => set({ diets })} />
      </section>

      <section className="section">
        <div className="section-head"><h2>Avoid or allergies</h2></div>
        <PillToggle label="Restrictions and allergies" options={RESTRICTION_OPTIONS} value={p.restrictions} onChange={(restrictions) => set({ restrictions })} />
        <div style={{ marginTop: 10 }}>
          <TextField label="Anything else to note" value={p.otherRestrictions} onChange={(otherRestrictions) => set({ otherRestrictions })} max={200} placeholder="e.g. no mushrooms, low spice" />
        </div>
        <Notice>Allergen labels in this app are based on recipe ingredients only. Always check product labels, because packaged foods can contain or be processed with allergens. If you have a serious allergy, follow your doctor's guidance.</Notice>
      </section>

      <section className="section">
        <div className="section-head"><h2>Ingredients</h2></div>
        <IngredientChooser label="Favorite ingredients" value={p.favoriteIngredients} onChange={(favoriteIngredients) => set({ favoriteIngredients })} />
        <IngredientChooser label="Ingredients to avoid" value={p.avoidIngredients} onChange={(avoidIngredients) => set({ avoidIngredients })} />
        {conflict.length > 0 && <p className="small warn-text">Some ingredients are in both lists. They will be treated as "avoid".</p>}
      </section>

      <section className="section">
        <div className="section-head"><h2>Cuisines you enjoy</h2></div>
        <PillToggle label="Cuisines" options={CUISINE_OPTIONS} value={p.cuisines} onChange={(cuisines) => set({ cuisines })} />
      </section>

      <section className="section">
        <div className="section-head"><h2>Meals you want ideas for</h2></div>
        <PillToggle label="Meal types" options={MEALTYPE_OPTIONS} value={p.mealTypes} onChange={(mealTypes) => set({ mealTypes })} />
      </section>

      <section className="section">
        <div className="section-head"><h2>Cooking</h2></div>
        <Segmented label="Cooking skill" options={SKILL_OPTIONS} value={p.skill} onChange={(skill) => set({ skill })} />
        <div style={{ marginTop: 12 }}>
          <PillToggle label="Lifestyle" options={LIFESTYLE_OPTIONS} value={p.lifestyle} onChange={(lifestyle) => set({ lifestyle })} />
        </div>
      </section>

      <Notice>These preferences describe what you like to eat. They are not a medical or therapeutic diet. For medical nutrition needs, talk to a qualified professional.</Notice>
      <div className="sticky-actions">
        <button
          className="btn block"
          disabled={saving}
          onClick={async () => {
            setSaving(true);
            try {
              await saveProfile({ ...p, displayName: p.displayName.trim(), otherRestrictions: p.otherRestrictions.trim(), diets: p.diets.length ? p.diets : ['balanced'], favoriteIngredients: p.favoriteIngredients.filter((i) => !p.avoidIngredients.includes(i)) });
              toast('Preferences saved');
              nav(-1);
            } catch (e) {
              reportError(e);
            } finally {
              setSaving(false);
            }
          }}
        >
          Save preferences
        </button>
      </div>
    </main>
  );
}
