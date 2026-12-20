import { Leaf, Lock, WifiOff } from 'lucide-react';
import { TopBar } from '../../components/ui';
import { CONTENT_REVIEWED } from '../../content/discover';

export default function About() {
  return (
    <main className="screen">
      <TopBar title="About" fallback="/profile" />
      <div className="card hero center">
        <Leaf size={36} color="var(--lime)" />
        <h2 style={{ marginTop: 8 }}>Learn Clean Energy</h2>
        <p className="muted small" style={{ margin: 0 }}>Version 1.0.0 · Content reviewed {CONTENT_REVIEWED}</p>
      </div>
      <article className="article">
        <p style={{ marginTop: 16 }}>Clean energy should not be difficult to understand. This app is a personal learning companion that explains how energy works, the technologies shaping its future, and how you can take part.</p>
        <h2><WifiOff size={18} style={{ verticalAlign: '-3px' }} /> Fully offline</h2>
        <p>All lessons, quizzes, illustrations and tools are built into the app. No internet connection is needed after installation.</p>
        <h2><Lock size={18} style={{ verticalAlign: '-3px' }} /> Private by design</h2>
        <ul>
          <li>No account or registration.</li>
          <li>No advertising, analytics or tracking.</li>
          <li>No special permissions (no location, camera, contacts or storage).</li>
          <li>Your progress and notes are stored only on this device. Export a backup to keep a copy.</li>
        </ul>
        <h2>About accuracy</h2>
        <p>Scientific content is written for learners and uses rounded, widely cited values (for example IPCC lifecycle emission medians). Simulations and calculators are simplified educational models, not engineering or financial tools. Time-sensitive statistics show when they were last reviewed.</p>
      </article>
    </main>
  );
}
