import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { Illustration } from '../illustrations/Illustration';
import { saveProfile } from '../db/db';
import { setSettings } from '../lib/settings';

const SLIDES = [
  { art: 'solar', title: 'Welcome to Learn Clean Energy', text: 'Discover the energy technologies shaping our future.' },
  { art: 'wind', title: 'Understand the Future', text: 'Explore renewable energy, electricity, sustainability, and modern technology.' },
  { art: 'microgrid', title: 'Learn by Exploring', text: 'Take interactive lessons, test your knowledge, and discover how clean energy works.' },
];

export default function Onboarding() {
  const [i, setI] = useState(0);
  const [name, setName] = useState('');
  const nav = useNavigate();
  const onName = i === SLIDES.length;

  const finish = async (withName: boolean) => {
    if (withName && name.trim()) await saveProfile(name);
    setSettings({ onboarded: true });
    nav('/', { replace: true });
  };

  return (
    <main className="onboard">
      <div className="row between">
        <span className="tag">Learn Clean Energy</span>
        {!onName && (
          <button className="btn ghost sm" onClick={() => finish(false)}>
            Skip
          </button>
        )}
      </div>

      {!onName ? (
        <>
          <div className="art" key={i} style={{ animation: 'fadeIn .25s' }}>
            <Illustration name={SLIDES[i].art} />
          </div>
          <h1 className="page-title center" style={{ marginTop: 16 }}>{SLIDES[i].title}</h1>
          <p className="muted center" style={{ fontSize: '1.05rem' }}>{SLIDES[i].text}</p>
          <div className="dots" aria-hidden="true">
            {SLIDES.map((_, k) => (
              <span key={k} className={k === i ? 'on' : ''} />
            ))}
          </div>
          <div className="row">
            {i > 0 && (
              <button className="btn outline" onClick={() => setI(i - 1)}>
                Back
              </button>
            )}
            <button className="btn grow" onClick={() => setI(i + 1)}>
              {i === SLIDES.length - 1 ? 'Get started' : 'Next'} <ArrowRight size={18} />
            </button>
          </div>
        </>
      ) : (
        <form
          className="art"
          style={{ alignContent: 'center' }}
          onSubmit={(e) => {
            e.preventDefault();
            finish(true);
          }}
        >
          <div style={{ width: '100%' }}>
            <h1 className="page-title">What should we call you?</h1>
            <p className="muted">Optional. Your name stays on this device and is only used to greet you. No account needed.</p>
            <label className="field">
              <span>Display name</span>
              <input className="input" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex" autoComplete="nickname" enterKeyHint="go" />
            </label>
            <button className="btn block" type="submit">
              Start learning <ArrowRight size={18} />
            </button>
            <button type="button" className="btn ghost block" style={{ marginTop: 8 }} onClick={() => finish(false)}>
              Continue without a name
            </button>
          </div>
        </form>
      )}
    </main>
  );
}
