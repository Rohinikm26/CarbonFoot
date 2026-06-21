// ================================================================
// LandingPage.tsx — Animated hero for first-time visitors
// ================================================================
import React from 'react';
import type { AuthState } from '../../hooks/useAuth';

interface Props {
  auth:       AuthState;
  onGetStarted: () => void;
}

const FEATURE_CARDS = [
  { icon: '🧮', title: 'Smart Calculator', desc: '4-step assessment across transport, home, diet, and shopping.' },
  { icon: '📊', title: 'Rich Dashboard', desc: 'Google Charts visualising your footprint vs. global benchmarks.' },
  { icon: '⚡', title: 'Action Plan', desc: 'Personalised actions ranked by CO₂ impact, with XP rewards.' },
  { icon: '🌿', title: 'Eco Tips', desc: 'Daily tips and a map to nearby recycling & EV charging locations.' },
  { icon: '🏆', title: 'Gamification', desc: 'Earn badges, level up, and track your progress month by month.' },
  { icon: '☁️', title: 'Cloud Sync', desc: 'Sign in with Google to sync your data across all devices.' },
];

const LandingPage: React.FC<Props> = ({ auth, onGetStarted }) => (
  <div className="hero-section" id="landing-page">
    {/* Background orbs */}
    <div className="hero-bg-orb hero-bg-orb-1" aria-hidden="true" />
    <div className="hero-bg-orb hero-bg-orb-2" aria-hidden="true" />

    {/* Hero content */}
    <div className="hero-badge">
      🌍 Personal Climate Action Platform
    </div>

    <h1 className="hero-title">
      Understand & Reduce Your<br />
      <span className="hero-gradient-text">Carbon Footprint</span>
    </h1>

    <p className="hero-subtitle">
      CarbonFoot helps you measure your CO₂ impact, get personalised insights,
      and take meaningful actions — one step at a time.
    </p>

    <div className="hero-cta">
      <button
        id="hero-get-started-btn"
        className="btn btn-primary btn-lg"
        onClick={onGetStarted}
      >
        🌱 Get Started — It's Free
      </button>
      {auth.isConfigured && !auth.user && (
        <button
          id="hero-signin-btn"
          className="btn btn-secondary btn-lg"
          onClick={auth.signIn}
        >
          🔑 Sign in with Google
        </button>
      )}
    </div>

    {/* Stats */}
    <div className="hero-stats">
      <div className="hero-stat-item">
        <div className="hero-stat-value">4</div>
        <div className="hero-stat-label">Life Categories</div>
      </div>
      <div className="hero-stat-item">
        <div className="hero-stat-value">15+</div>
        <div className="hero-stat-label">Actions to Take</div>
      </div>
      <div className="hero-stat-item">
        <div className="hero-stat-value">8</div>
        <div className="hero-stat-label">Badges to Earn</div>
      </div>
      <div className="hero-stat-item">
        <div className="hero-stat-value">100%</div>
        <div className="hero-stat-label">Free to Use</div>
      </div>
    </div>

    {/* Feature cards */}
    <div className="features-grid animate-fade-in-up" style={{ animationDelay: '0.5s' }}>
      {FEATURE_CARDS.map((f, i) => (
        <div
          key={f.icon}
          className="feature-card"
          style={{ animationDelay: `${0.5 + i * 0.08}s` }}
        >
          <div className="feature-icon" aria-hidden="true">{f.icon}</div>
          <h3 className="feature-title">{f.title}</h3>
          <p className="feature-desc">{f.desc}</p>
        </div>
      ))}
    </div>

    {/* CTA again */}
    <button
      className="btn btn-primary btn-lg"
      onClick={onGetStarted}
      style={{ marginTop: 'var(--space-10)', animation: 'glowPulse 2s ease-in-out infinite' }}
      id="hero-bottom-cta"
    >
      🚀 Start Your Carbon Assessment
    </button>
  </div>
);

export default LandingPage;
