import { lazy, Suspense, useEffect, useRef } from 'react';
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { BookOpen, CalendarDays, Home as HomeIcon, ShoppingBasket, User } from 'lucide-react';
import { ToastHost } from './components/Toast';
import { Loading } from './components/ui';
import { ErrorBoundary } from './components/ErrorBoundary';
import { applySystemBars, exitApp, hideSplash, onHardwareBack } from './lib/platform';
import { resolvedTheme, useSettings } from './lib/settings';
import { runTopBackHandler } from './lib/backstack';
import { syncReminders } from './lib/notifications';
import { listInventory } from './services/tracking';

const Home = lazy(() => import('./screens/home/Home'));
const Onboarding = lazy(() => import('./screens/home/Onboarding'));
const Suggestions = lazy(() => import('./screens/home/Suggestions'));
const RecipeList = lazy(() => import('./screens/recipes/RecipeList'));
const RecipeDetail = lazy(() => import('./screens/recipes/RecipeDetail'));
const RecipeEditor = lazy(() => import('./screens/recipes/RecipeEditor'));
const Planner = lazy(() => import('./screens/planner/Planner'));
const Templates = lazy(() => import('./screens/planner/Templates'));
const GroceryLists = lazy(() => import('./screens/grocery/GroceryLists'));
const GroceryListScreen = lazy(() => import('./screens/grocery/GroceryListScreen'));
const Budget = lazy(() => import('./screens/grocery/Budget'));
const Profile = lazy(() => import('./screens/profile/Profile'));
const Preferences = lazy(() => import('./screens/profile/Preferences'));
const Settings = lazy(() => import('./screens/profile/Settings'));
const Backup = lazy(() => import('./screens/profile/Backup'));
const About = lazy(() => import('./screens/profile/About'));
const Favorites = lazy(() => import('./screens/profile/Favorites'));
const Collections = lazy(() => import('./screens/profile/Collections'));
const CollectionDetail = lazy(() => import('./screens/profile/CollectionDetail'));
const Kitchen = lazy(() => import('./screens/kitchen/Kitchen'));
const Waste = lazy(() => import('./screens/kitchen/Waste'));
const Prep = lazy(() => import('./screens/kitchen/Prep'));
const PrepSessionScreen = lazy(() => import('./screens/kitchen/PrepSessionScreen'));
const Nutrition = lazy(() => import('./screens/health/Nutrition'));
const Water = lazy(() => import('./screens/health/Water'));
const Challenges = lazy(() => import('./screens/health/Challenges'));
const Learn = lazy(() => import('./screens/learn/Learn'));
const ArticleScreen = lazy(() => import('./screens/learn/ArticleScreen'));
const Ingredients = lazy(() => import('./screens/learn/Ingredients'));
const IngredientDetail = lazy(() => import('./screens/learn/IngredientDetail'));
const Calculators = lazy(() => import('./screens/tools/Calculators'));
const CalculatorScreen = lazy(() => import('./screens/tools/CalculatorScreen'));

const TABS = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true },
  { to: '/recipes', label: 'Recipes', icon: BookOpen },
  { to: '/planner', label: 'Planner', icon: CalendarDays },
  { to: '/grocery', label: 'Grocery', icon: ShoppingBasket },
  { to: '/profile', label: 'Profile', icon: User },
];
const ROOTS = TABS.map((t) => t.to);

function BottomNav() {
  return (
    <nav className="bottom-nav" aria-label="Main">
      <ul>
        {TABS.map(({ to, label, icon: I, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={({ isActive }) => (isActive ? 'active' : '')}>
              <span className="pill">
                <I size={21} />
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function BackButtonHandler() {
  const nav = useNavigate();
  const loc = useLocation();
  const locRef = useRef(loc.pathname);
  locRef.current = loc.pathname;
  useEffect(() => {
    let off: (() => void) | undefined;
    let cancelled = false;
    onHardwareBack(() => {
      if (runTopBackHandler()) return; // close an open sheet first
      const path = locRef.current;
      if (path === '/' || path === '/onboarding') exitApp();
      else if (ROOTS.includes(path)) nav('/');
      else if (window.history.state && window.history.state.idx > 0) nav(-1);
      else nav('/', { replace: true });
    }).then((f) => {
      if (cancelled) f();
      else off = f;
    });
    return () => {
      cancelled = true;
      off?.();
    };
  }, [nav]);
  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function Shell() {
  const settings = useSettings();
  const loc = useLocation();
  const hideNav = loc.pathname.startsWith('/onboarding');
  if (!settings.onboarded && !loc.pathname.startsWith('/onboarding')) return <Navigate to="/onboarding" replace />;
  return (
    <div className="app">
      <BackButtonHandler />
      <ScrollToTop />
      <ErrorBoundary>
        <Suspense fallback={<Loading />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/onboarding" element={<Onboarding />} />
            <Route path="/suggestions" element={<Suggestions />} />
            <Route path="/recipes" element={<RecipeList />} />
            <Route path="/recipes/new" element={<RecipeEditor />} />
            <Route path="/recipes/:id" element={<RecipeDetail />} />
            <Route path="/recipes/:id/edit" element={<RecipeEditor />} />
            <Route path="/planner" element={<Planner />} />
            <Route path="/planner/templates" element={<Templates />} />
            <Route path="/grocery" element={<GroceryLists />} />
            <Route path="/grocery/:id" element={<GroceryListScreen />} />
            <Route path="/budget" element={<Budget />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/preferences" element={<Preferences />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/backup" element={<Backup />} />
            <Route path="/about" element={<About />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/collections" element={<Collections />} />
            <Route path="/collections/:id" element={<CollectionDetail />} />
            <Route path="/kitchen" element={<Kitchen />} />
            <Route path="/waste" element={<Waste />} />
            <Route path="/prep" element={<Prep />} />
            <Route path="/prep/:id" element={<PrepSessionScreen />} />
            <Route path="/nutrition" element={<Nutrition />} />
            <Route path="/water" element={<Water />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:id" element={<ArticleScreen />} />
            <Route path="/explore/ingredients" element={<Ingredients />} />
            <Route path="/explore/ingredients/:id" element={<IngredientDetail />} />
            <Route path="/calculators" element={<Calculators />} />
            <Route path="/calculators/:id" element={<CalculatorScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
      {!hideNav && <BottomNav />}
      <ToastHost />
    </div>
  );
}

export default function App() {
  const settings = useSettings();
  useEffect(() => {
    const apply = () => {
      const t = resolvedTheme(settings);
      document.documentElement.dataset.theme = t;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#121B16' : '#F8F7F0');
      applySystemBars(t);
    };
    apply();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [settings]);

  useEffect(() => {
    hideSplash();
    // Refresh scheduled reminders (expiry dates may have changed while the app was closed).
    listInventory().then(syncReminders, () => {});
  }, []);

  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
