import { lazy, Suspense, useEffect, useRef } from 'react';
import { HashRouter, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { Compass, GraduationCap, Home as HomeIcon, User, Wrench } from 'lucide-react';
import { ToastHost } from './components/Toast';
import { Loading } from './components/ui';
import { applySystemBars, exitApp, hideSplash, onHardwareBack } from './lib/platform';
import { resolvedTheme, useSettings } from './lib/settings';
import { runTopBackHandler } from './lib/backstack';
import { evaluate } from './lib/engine';
import { ErrorBoundary } from './components/ErrorBoundary';

const Home = lazy(() => import('./screens/Home'));
const Onboarding = lazy(() => import('./screens/Onboarding'));
const ExploreHub = lazy(() => import('./screens/explore/ExploreHub'));
const SourcesList = lazy(() => import('./screens/explore/SourcesList'));
const SourceDetail = lazy(() => import('./screens/explore/SourceDetail'));
const Compare = lazy(() => import('./screens/explore/Compare'));
const TechList = lazy(() => import('./screens/explore/TechList'));
const TechDetail = lazy(() => import('./screens/explore/TechDetail'));
const EnvHub = lazy(() => import('./screens/explore/EnvHub'));
const EnvTopicScreen = lazy(() => import('./screens/explore/EnvTopic'));
const SmallActions = lazy(() => import('./screens/explore/SmallActions'));
const Facts = lazy(() => import('./screens/explore/Facts'));
const Careers = lazy(() => import('./screens/explore/Careers'));
const CareerDetail = lazy(() => import('./screens/explore/CareerDetail'));
const LearnHub = lazy(() => import('./screens/learn/LearnHub'));
const PathScreen = lazy(() => import('./screens/learn/PathScreen'));
const LessonScreen = lazy(() => import('./screens/learn/LessonScreen'));
const QuizList = lazy(() => import('./screens/learn/QuizList'));
const QuizPlay = lazy(() => import('./screens/learn/QuizPlay'));
const Glossary = lazy(() => import('./screens/learn/Glossary'));
const GlossaryTermScreen = lazy(() => import('./screens/learn/GlossaryTerm'));
const ToolsHub = lazy(() => import('./screens/tools/ToolsHub'));
const SimScreen = lazy(() => import('./screens/tools/SimScreen'));
const CalcScreen = lazy(() => import('./screens/tools/CalcScreen'));
const Profile = lazy(() => import('./screens/profile/Profile'));
const Badges = lazy(() => import('./screens/profile/Badges'));
const Challenges = lazy(() => import('./screens/profile/Challenges'));
const Journal = lazy(() => import('./screens/profile/Journal'));
const NoteEditor = lazy(() => import('./screens/profile/NoteEditor'));
const Saved = lazy(() => import('./screens/profile/Saved'));
const Settings = lazy(() => import('./screens/profile/Settings'));
const Backup = lazy(() => import('./screens/profile/Backup'));
const About = lazy(() => import('./screens/profile/About'));

const TABS = [
  { to: '/', label: 'Home', icon: HomeIcon, end: true },
  { to: '/explore', label: 'Explore', icon: Compass },
  { to: '/learn', label: 'Learn', icon: GraduationCap },
  { to: '/tools', label: 'Tools', icon: Wrench },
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
    onHardwareBack(() => {
      if (runTopBackHandler()) return;
      const path = locRef.current;
      if (path === '/' || path === '/onboarding') {
        exitApp();
      } else if (ROOTS.includes(path)) {
        nav('/');
      } else if (window.history.state && window.history.state.idx > 0) {
        nav(-1);
      } else {
        const root = '/' + path.split('/')[1];
        nav(ROOTS.includes(root) ? root : '/', { replace: true });
      }
    }).then((f) => (off = f));
    return () => off?.();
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
  const hideNav = loc.pathname.startsWith('/onboarding') || loc.pathname.startsWith('/learn/quiz/');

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
            <Route path="/explore" element={<ExploreHub />} />
            <Route path="/explore/sources" element={<SourcesList />} />
            <Route path="/explore/sources/:id" element={<SourceDetail />} />
            <Route path="/explore/compare" element={<Compare />} />
            <Route path="/explore/tech" element={<TechList />} />
            <Route path="/explore/tech/:id" element={<TechDetail />} />
            <Route path="/explore/environment" element={<EnvHub />} />
            <Route path="/explore/environment/actions" element={<SmallActions />} />
            <Route path="/explore/environment/:id" element={<EnvTopicScreen />} />
            <Route path="/explore/facts" element={<Facts />} />
            <Route path="/explore/careers" element={<Careers />} />
            <Route path="/explore/careers/:id" element={<CareerDetail />} />
            <Route path="/learn" element={<LearnHub />} />
            <Route path="/learn/path/:id" element={<PathScreen />} />
            <Route path="/learn/lesson/:id" element={<LessonScreen />} />
            <Route path="/learn/quizzes" element={<QuizList />} />
            <Route path="/learn/quiz/:id" element={<QuizPlay />} />
            <Route path="/learn/glossary" element={<Glossary />} />
            <Route path="/learn/glossary/:id" element={<GlossaryTermScreen />} />
            <Route path="/tools" element={<ToolsHub />} />
            <Route path="/tools/sim/:id" element={<SimScreen />} />
            <Route path="/tools/calc/:id" element={<CalcScreen />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/profile/badges" element={<Badges />} />
            <Route path="/profile/challenges" element={<Challenges />} />
            <Route path="/profile/journal" element={<Journal />} />
            <Route path="/profile/journal/new" element={<NoteEditor />} />
            <Route path="/profile/journal/:id" element={<NoteEditor />} />
            <Route path="/profile/saved" element={<Saved />} />
            <Route path="/profile/settings" element={<Settings />} />
            <Route path="/profile/backup" element={<Backup />} />
            <Route path="/profile/about" element={<About />} />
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
      document.documentElement.dataset.textsize = settings.textSize;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#101C19' : '#F8FAF7');
      applySystemBars(t);
    };
    apply();
    const mq = window.matchMedia?.('(prefers-color-scheme: dark)');
    mq?.addEventListener?.('change', apply);
    return () => mq?.removeEventListener?.('change', apply);
  }, [settings]);

  useEffect(() => {
    hideSplash();
    evaluate(); // award any challenges completed since last launch (e.g. milestone carry-over)
  }, []);

  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  );
}
