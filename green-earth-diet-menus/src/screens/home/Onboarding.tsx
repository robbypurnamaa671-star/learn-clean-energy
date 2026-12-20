import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Leaf } from 'lucide-react';
import { RecipeArt } from '../../components/RecipeArt';
import { BUILTIN_RECIPE_BY_ID } from '../../content/recipes';
import type { DietStyle, Lifestyle, Restriction, Skill } from '../../db/schema';
import { CURRENCIES, setSettings, useSettings } from '../../lib/settings';
import { saveProfile } from '../../services/misc';
import { NumberField, PillToggle, SelectField, TextField, Segmented, Notice } from '../../components/ui';
import { reportError } from '../../components/Toast';
import { DIET_OPTIONS, LIFESTYLE_OPTIONS, RESTRICTION_OPTIONS, SKILL_OPTIONS } from '../profile/prefs-fields';

export default function Onboarding() {
  const nav = useNavigate();
  const settings = useSettings();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [diets, setDiets] = useState<DietStyle[]>(['balanced']);
  const [restrictions, setRestrictions] = useState<Restriction[]>([]);
  const [other, setOther] = useState('');
  const [lifestyle, setLifestyle] = useState<Lifestyle[]>([]);
  const [skill, setSkill] = useState<Skill>('beginner');
  const [units, setUnits] = useState(settings.units);
  const [currency, setCurrency] = useState(settings.currency);
  const [water, setWater] = useState('');
  const steps = 4;

  const finish = async (save: boolean) => {
    try {
      if (save) {
        await saveProfile({ displayName: name.trim().slice(0, 40), diets: diets.length ? diets : ['balanced'], restrictions, otherRestrictions: other.trim(), lifestyle, skill });
        const w = Number(water);
        setSettings({ units, currency, ...(water.trim() && w >= 250 && w <= 8000 ? { waterGoalMl: units === 'us' ? Math.round(w * 29.5735) : w } : {}) });
      }
      setSettings({ onboarded: true });
      nav('/', { replace: true });
    } catch (e) {
      reportError(e);
    }
  };

  return (
    <main className="onboard">
      <div className="row between">
        <span className="row small bold" style={{ color: 'var(--primary)' }}>
          <Leaf size={18} /> Green Earth Diet Menus
        </span>
        <button className="link-btn" onClick={() => finish(false)}>
          Skip
        </button>
      </div>

      {step === 0 && (
        <>
          <div className="art" style={{ margin: '18px 0' }}>
            <div className="hero-art" style={{ width: '100%', maxWidth: 380 }}>
              <RecipeArt recipe={BUILTIN_RECIPE_BY_ID['quinoa-veg-bowl']} />
            </div>
          </div>
          <h1 className="page-title">Eat well, waste less, plan with ease</h1>
          <p className="muted">Plan balanced meals, discover plant-forward recipes, organize your shopping and kitchen, and build sustainable habits at your own pace.</p>
          <p className="small muted">Everything stays on this device. No account, no ads, no tracking, and it works offline.</p>
          <TextField label="What should we call you?" value={name} onChange={setName} max={40} placeholder="Your first name" />
        </>
      )}

      {step === 1 && (
        <div style={{ flex: 1, marginTop: 18 }}>
          <h1 className="page-title">How do you like to eat?</h1>
          <p className="muted">Pick any that fit. You can change this anytime. These help us filter and suggest recipes; they are not medical advice.</p>
          <PillToggle label="Dietary preferences" options={DIET_OPTIONS} value={diets} onChange={setDiets} />
          <h2 className="section-head" style={{ marginTop: 22 }}>
            <span style={{ fontSize: '1.05rem', fontWeight: 800 }}>Foods you avoid</span>
          </h2>
          <PillToggle label="Food restrictions" options={RESTRICTION_OPTIONS} value={restrictions} onChange={setRestrictions} />
          <div style={{ marginTop: 14 }}>
            <TextField label="Other restrictions" value={other} onChange={setOther} placeholder="e.g. mushrooms, spicy food" max={300} />
          </div>
          <Notice>Allergen labels in the app come from recipe ingredients only. Always read product labels and consider cross-contact; the app cannot guarantee a recipe is safe for an allergy.</Notice>
        </div>
      )}

      {step === 2 && (
        <div style={{ flex: 1, marginTop: 18 }}>
          <h1 className="page-title">Your cooking style</h1>
          <p className="muted">What would make meals easier for you?</p>
          <PillToggle label="Lifestyle" options={LIFESTYLE_OPTIONS} value={lifestyle} onChange={setLifestyle} />
          <h2 style={{ fontSize: '1.05rem', fontWeight: 800, margin: '22px 0 10px' }}>Cooking experience</h2>
          <Segmented label="Cooking skill" options={SKILL_OPTIONS} value={skill} onChange={setSkill} />
        </div>
      )}

      {step === 3 && (
        <div style={{ flex: 1, marginTop: 18 }}>
          <h1 className="page-title">A few settings</h1>
          <SelectField label="Measurement units" value={units} onChange={setUnits} options={[{ value: 'metric', label: 'Metric (g, ml)' }, { value: 'us', label: 'US (oz, cups)' }]} />
          <SelectField label="Currency for budgets and prices" value={currency} onChange={setCurrency} options={CURRENCIES.map((c) => ({ value: c, label: c }))} />
          <NumberField label="Daily water goal" value={water} onChange={setWater} unit={units === 'us' ? 'fl oz' : 'ml'} min={units === 'us' ? 9 : 250} max={units === 'us' ? 270 : 8000} hint="Needs vary with body size, activity, climate and health. Set your own goal, or leave it blank for now." />
        </div>
      )}

      <div className="dots" aria-hidden="true">
        {Array.from({ length: steps }, (_, i) => (
          <span key={i} className={i === step ? 'on' : ''} />
        ))}
      </div>
      <div className="grid-2">
        <button className="btn outline" onClick={() => (step ? setStep(step - 1) : finish(false))}>
          {step ? 'Back' : 'Skip setup'}
        </button>
        <button className="btn" onClick={() => (step < steps - 1 ? setStep(step + 1) : finish(true))}>
          {step < steps - 1 ? 'Continue' : 'Start'}
        </button>
      </div>
    </main>
  );
}
