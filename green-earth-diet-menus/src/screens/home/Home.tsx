import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, AlertTriangle, BookOpen, Calculator, CalendarPlus, ChefHat, Droplet, Leaf, Lightbulb, Plus, Recycle, Refrigerator, ShoppingBasket, Sparkles, Trophy, Wallet } from 'lucide-react';
import { getDB } from '../../db/db';
import { SLOTS, type Slot } from '../../db/schema';
import { addDays, dayKey, fmtDay, startOfWeek } from '../../lib/dates';
import { useLive, useRecipeMap } from '../../lib/hooks';
import { formatWater, useSettings } from '../../lib/settings';
import { roundKcal, sumMacros } from '../../lib/nutrition';
import { tipOfDay } from '../../content/tips';
import { addPlannedMeal, dayTotals, sortMeals } from '../../services/planner';
import { addWater, expiryState } from '../../services/tracking';
import { getProfile } from '../../services/misc';
import { MealCard, RecipeCard, RecipePicker } from '../../components/recipe-bits';
import { Loading, MacroSummary, ProgressBar, Ring } from '../../components/ui';
import { reportError, toast } from '../../components/Toast';
import { defaultSlotFor } from '../../components/actions';

export default function Home() {
  const settings = useSettings();
  const recipes = useRecipeMap();
  const today = dayKey();
  const [pick, setPick] = useState<Slot | null>(null);
  const state = useLive(async () => {
    const db = await getDB();
    const wk = startOfWeek(today, settings.weekStart);
    const [profile, meals, weekMeals, anyPlanned, eaten, water, items, inv, favs] = await Promise.all([
      getProfile(),
      db.getAllFromIndex('plannedMeals', 'date', today),
      db.getAllFromIndex('plannedMeals', 'date', IDBKeyRange.bound(wk, addDays(wk, 6))),
      db.count('plannedMeals'),
      db.getAllFromIndex('consumed', 'date', today),
      db.getAllFromIndex('water', 'date', today),
      db.getAll('groceryItems'),
      db.getAll('inventory'),
      db.getAllFromIndex('favorites', 'kind', 'recipe'),
    ]);
    return { profile, meals: sortMeals(meals), weekDays: new Set(weekMeals.map((m) => m.date)).size, anyPlanned, eaten, water: water.reduce((s, w) => s + w.ml, 0), toBuy: items.filter((i) => !i.purchased).length, inv, favs };
  }, [today, settings.weekStart]);

  if (!state.value || !recipes) return <main className="screen"><Loading /></main>;
  const { profile, meals, weekDays, anyPlanned, eaten, water, toBuy, inv, favs } = state.value;
  const planned = dayTotals(meals, recipes);
  const eatenTotals = sumMacros(eaten.map((e) => e.macros));
  const soon = inv.filter((i) => ['soon', 'today', 'passed'].includes(expiryState(i, settings.expiryWarnDays).state));
  const favRecipes = favs.map((f) => recipes[f.refId]).filter(Boolean);
  const tip = tipOfDay();
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  const name = profile.displayName.trim();
  const allRecipes = Object.values(recipes);

  return (
    <main className="screen">
      <div className="brand-hello">
        <div className="avatar" aria-hidden="true">{name ? name[0].toUpperCase() : <Leaf size={22} />}</div>
        <div className="grow">
          <div className="small muted">{fmtDay(today, { weekday: 'long', month: 'long', day: 'numeric' })}</div>
          <h1>{greet}{name ? `, ${name}` : ''}</h1>
        </div>
      </div>

      {anyPlanned === 0 ? (
        <div className="card hero">
          <div className="row" style={{ alignItems: 'flex-start' }}>
            <CalendarPlus size={26} />
            <div className="grow">
              <div className="card-title">Create your first meal plan</div>
              <p className="muted small">Pick a few meals for the next days. We will total the nutrition estimates and build your shopping list for you.</p>
              <div className="row wrap">
                <Link to="/planner" className="btn light sm">Open the planner</Link>
                <Link to="/suggestions" className="btn sm" style={{ background: 'rgba(255,255,255,0.15)' }}>Get suggestions</Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      <section className="section">
        <div className="section-head">
          <h2>Today's menu</h2>
          <Link to="/planner">Planner</Link>
        </div>
        {SLOTS.map((s) => {
          const list = meals.filter((m) => m.slot === s.id);
          if (!list.length) {
            if (s.id.includes('snack')) return null; // keep the dashboard calm; snacks are added in the planner
            return (
              <button key={s.id} className="meal-empty" onClick={() => setPick(s.id)}>
                <span className="plus"><Plus size={20} /></span>
                <span className="grow">
                  <span className="bold" style={{ color: 'var(--text)' }}>{s.label}</span>
                  <span className="small" style={{ display: 'block' }}>Nothing planned yet: tap to add</span>
                </span>
              </button>
            );
          }
          return list.map((m) => (recipes[m.recipeId] ? <MealCard key={m.id} recipe={recipes[m.recipeId]} slotLabel={s.label} servings={m.servings} /> : null));
        })}
      </section>

      <section className="section grid-2">
        <Link to="/nutrition" className="card pressable" style={{ textDecoration: 'none', color: 'inherit' }}>
          <div className="row between">
            <span className="small bold muted">Calories today</span>
            <Activity size={18} color="var(--primary)" />
          </div>
          <div style={{ fontSize: '1.5rem', fontWeight: 800 }}>{roundKcal(eatenTotals.kcal).toLocaleString()}</div>
          <div className="tiny muted">eaten (logged) · {roundKcal(planned.kcal).toLocaleString()} planned{settings.calorieTarget ? ` · ref. ${settings.calorieTarget}` : ''}</div>
          <div style={{ marginTop: 8 }}>
            <MacroSummary m={eatenTotals.kcal > 0 ? eatenTotals : planned} showFiber={false} />
          </div>
        </Link>
        <div className="card">
          <div className="row between">
            <span className="small bold muted">Water</span>
            <Droplet size={18} color="var(--primary)" />
          </div>
          <div className="row" style={{ marginTop: 6 }}>
            <Ring value={settings.waterGoalMl ? (water / settings.waterGoalMl) * 100 : 0} size={58}>
              <span className="tiny">{settings.waterGoalMl ? `${Math.min(999, Math.round((water / settings.waterGoalMl) * 100))}%` : '—'}</span>
            </Ring>
            <div className="grow">
              <div className="bold">{formatWater(water)}</div>
              <div className="tiny muted">{settings.waterGoalMl ? `of ${formatWater(settings.waterGoalMl)}` : <Link to="/water">Set a goal</Link>}</div>
            </div>
          </div>
          <div className="row" style={{ marginTop: 8, gap: 6 }}>
            <button className="btn secondary sm grow" onClick={async () => { try { await addWater(250); toast(`Added ${formatWater(250)}`); } catch (e) { reportError(e); } }}>+ {formatWater(250)}</button>
            <Link to="/water" className="btn outline sm" aria-label="Open water tracker">…</Link>
          </div>
        </div>
      </section>
      <p className="tiny muted" style={{ marginTop: 6 }}>Calories and nutrients are estimates based on recipe ingredients, not measured values.</p>

      <section className="section">
        <div className="card">
          <div className="row between">
            <div>
              <div className="card-title">This week's planning</div>
              <div className="small muted">{weekDays} of 7 days have meals planned</div>
            </div>
            <Link to="/planner" className="btn sm secondary">Plan</Link>
          </div>
          <div style={{ marginTop: 10 }}>
            <ProgressBar value={(weekDays / 7) * 100} label="Days planned this week" />
          </div>
        </div>
        {toBuy > 0 && (
          <Link to="/grocery" className="list-item" style={{ marginTop: 10 }}>
            <div className="thumb"><ShoppingBasket size={24} /></div>
            <div className="grow">
              <div className="title">{toBuy} item{toBuy === 1 ? '' : 's'} on your shopping lists</div>
              <div className="sub">Check them off as you shop</div>
            </div>
          </Link>
        )}
        {soon.length > 0 && (
          <Link to="/kitchen" className="list-item" style={{ marginTop: 8 }}>
            <div className="thumb" style={{ background: 'color-mix(in srgb, var(--yellow) 25%, transparent)', color: 'var(--warning)' }}><AlertTriangle size={24} /></div>
            <div className="grow">
              <div className="title">Use soon: {soon.slice(0, 3).map((i) => i.name).join(', ')}{soon.length > 3 ? ` +${soon.length - 3}` : ''}</div>
              <div className="sub">See recipe ideas in your kitchen</div>
            </div>
          </Link>
        )}
      </section>

      <section className="section">
        <div className="card tint">
          <div className="row small bold" style={{ color: 'var(--primary-strong)' }}>
            <Lightbulb size={18} /> Sustainable choice of the day
          </div>
          <div className="card-title" style={{ marginTop: 6 }}>{tip.title}</div>
          <p className="small" style={{ marginBottom: tip.link ? 8 : 0 }}>{tip.text}</p>
          {tip.link && <Link to={tip.link.to} className="link-btn" style={{ padding: 0 }}>{tip.link.label} →</Link>}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>Favorite recipes</h2>
          <Link to="/favorites">See all</Link>
        </div>
        {favRecipes.length ? (
          <div className="hscroll">
            {favRecipes.slice(0, 10).map((r) => <RecipeCard key={r.id} recipe={r} />)}
          </div>
        ) : (
          <p className="small muted">Tap the heart on any recipe to keep it here. <Link to="/recipes">Browse recipes</Link></p>
        )}
      </section>

      <section className="section">
        <div className="section-head"><h2>Tools</h2></div>
        <div className="tile-grid">
          {[
            { to: '/suggestions', label: 'Meal ideas', icon: Sparkles },
            { to: '/nutrition', label: 'Nutrition', icon: Activity },
            { to: '/kitchen', label: 'Kitchen', icon: Refrigerator },
            { to: '/prep', label: 'Meal prep', icon: ChefHat },
            { to: '/learn', label: 'Learn', icon: BookOpen },
            { to: '/challenges', label: 'Challenges', icon: Trophy },
            { to: '/waste', label: 'Food waste', icon: Recycle },
            { to: '/budget', label: 'Budget', icon: Wallet },
            { to: '/calculators', label: 'Calculators', icon: Calculator },
          ].map((t) => (
            <Link key={t.to} to={t.to} className="tile pressable">
              <span className="tile-icon"><t.icon size={20} /></span>
              <span className="tile-label">{t.label}</span>
            </Link>
          ))}
        </div>
      </section>

      <RecipePicker
        open={!!pick}
        onClose={() => setPick(null)}
        recipes={allRecipes}
        category={pick ? SLOTS.find((s) => s.id === pick)?.category : undefined}
        title={`Add ${pick ? SLOTS.find((s) => s.id === pick)?.label.toLowerCase() : 'meal'} for today`}
        onPick={async (r) => {
          try {
            await addPlannedMeal({ date: today, slot: pick ?? defaultSlotFor(r), recipeId: r.id, servings: r.servings });
            toast('Added to today');
            setPick(null);
          } catch (e) {
            reportError(e);
          }
        }}
      />
    </main>
  );
}
