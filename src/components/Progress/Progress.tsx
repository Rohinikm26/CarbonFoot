// ================================================================
// Progress.tsx — Badges, XP progress, and history timeline
// ================================================================
import React from 'react';
import type { CarbonEntry } from '../../services/carbonCalculator';

interface ProgressProps {
  xp:              number;
  level:           number;
  completedActions:Set<string>;
  history:         CarbonEntry[];
  hasCalculated:   boolean;
  onNavigate:      (tab: string) => void;
}

interface Badge {
  id:          string;
  icon:        string;
  title:       string;
  description: string;
  condition:   (props: ProgressProps) => boolean;
  color:       string;
}

const BADGES: Badge[] = [
  {
    id:          'first-calc',
    icon:        '🧮',
    title:       'First Step',
    description: 'Completed your first carbon calculation',
    condition:   (p) => p.hasCalculated,
    color:       '#22d37f',
  },
  {
    id:          'action-taker',
    icon:        '⚡',
    title:       'Action Taker',
    description: 'Completed your first action',
    condition:   (p) => p.completedActions.size >= 1,
    color:       '#f97316',
  },
  {
    id:          'eco-warrior',
    icon:        '🌿',
    title:       'Eco Warrior',
    description: 'Completed 3 or more actions',
    condition:   (p) => p.completedActions.size >= 3,
    color:       '#22d37f',
  },
  {
    id:          'level-5',
    icon:        '🏅',
    title:       'Rising Star',
    description: 'Reached Level 5',
    condition:   (p) => p.level >= 5,
    color:       '#00b4d8',
  },
  {
    id:          'consistent',
    icon:        '📅',
    title:       'Consistent Tracker',
    description: 'Saved 3 monthly entries',
    condition:   (p) => p.history.length >= 3,
    color:       '#a855f7',
  },
  {
    id:          'xp-500',
    icon:        '⭐',
    title:       'XP Champion',
    description: 'Earned 500+ XP',
    condition:   (p) => p.xp >= 500,
    color:       '#f97316',
  },
  {
    id:          'level-10',
    icon:        '🏆',
    title:       'Climate Leader',
    description: 'Reached Level 10',
    condition:   (p) => p.level >= 10,
    color:       '#22d37f',
  },
  {
    id:          'all-actions',
    icon:        '🌟',
    title:       'Planet Protector',
    description: 'Completed 6 or more actions',
    condition:   (p) => p.completedActions.size >= 6,
    color:       '#f97316',
  },
];

const Progress: React.FC<ProgressProps> = (props) => {
  const { xp, level, history, hasCalculated, onNavigate } = props;

  const xpInLevel  = xp % 200;
  const xpProgress = (xpInLevel / 200) * 100;
  const earned     = BADGES.filter((b) => b.condition(props));
  const locked     = BADGES.filter((b) => !b.condition(props));

  if (!hasCalculated) {
    return (
      <div className="page-container animate-fade-in">
        <div className="dashboard-empty">
          <div className="dashboard-empty-icon">🏆</div>
          <h2>Your Progress</h2>
          <p>Start your journey — complete the calculator to unlock badges and track your progress over time.</p>
          <button className="btn btn-primary btn-lg" onClick={() => onNavigate('calculator')} id="goto-calc-from-progress">
            🧮 Start Calculator
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">🏆 Your Progress</h1>
        <p className="section-subtitle">
          Track your XP, level up, and unlock badges as you reduce your footprint.
        </p>
      </div>

      {/* XP / Level card */}
      <div className="xp-card animate-fade-in-up">
        <div className="xp-card-left">
          <div className="xp-level-circle">
            <span className="xp-level-number">{level}</span>
            <span className="xp-level-label">LEVEL</span>
          </div>
        </div>
        <div className="xp-card-right">
          <div className="xp-card-title">Level {level} — Eco Explorer</div>
          <div className="xp-card-sub">{xp} XP total · {xpInLevel} / 200 to next level</div>
          <div className="progress-bar-track" style={{ marginTop: 'var(--space-3)' }}>
            <div className="progress-bar-fill" style={{ width: `${xpProgress}%` }} />
          </div>
          <div className="xp-card-hint">
            Complete actions in your Action Plan to earn XP ⚡
          </div>
        </div>
      </div>

      {/* Badges earned */}
      {earned.length > 0 && (
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <h2 className="section-title" style={{ fontSize: '1.3rem', marginBottom: 'var(--space-4)' }}>
            🏅 Badges Earned ({earned.length})
          </h2>
          <div className="badges-grid">
            {earned.map((badge, idx) => (
              <div
                key={badge.id}
                id={`badge-${badge.id}`}
                className="badge-card earned animate-bounce-in"
                style={{ animationDelay: `${idx * 0.08}s`, borderColor: `${badge.color}40` }}
              >
                <div className="badge-card-icon" style={{ background: `${badge.color}18` }}>
                  {badge.icon}
                </div>
                <div className="badge-card-title" style={{ color: badge.color }}>
                  {badge.title}
                </div>
                <div className="badge-card-desc">{badge.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Locked badges */}
      {locked.length > 0 && (
        <div style={{ marginBottom: 'var(--space-8)' }}>
          <h2 className="section-title" style={{ fontSize: '1.3rem', marginBottom: 'var(--space-4)' }}>
            🔒 Locked Badges ({locked.length})
          </h2>
          <div className="badges-grid">
            {locked.map((badge) => (
              <div
                key={badge.id}
                id={`badge-locked-${badge.id}`}
                className="badge-card locked"
              >
                <div className="badge-card-icon locked-icon">🔒</div>
                <div className="badge-card-title locked-title">{badge.title}</div>
                <div className="badge-card-desc">{badge.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* History timeline */}
      {history.length > 0 && (
        <div>
          <h2 className="section-title" style={{ fontSize: '1.3rem', marginBottom: 'var(--space-4)' }}>
            📅 Monthly History
          </h2>
          <div className="history-timeline">
            {[...history]
              .sort((a, b) => b.date.localeCompare(a.date))
              .map((entry, idx) => {
                const prev = history[idx + 1];
                const delta = prev ? entry.total - prev.total : 0;
                return (
                  <div key={entry.date} id={`history-${entry.date}`} className="history-item animate-fade-in-up" style={{ animationDelay: `${idx * 0.06}s` }}>
                    <div className="history-date">{entry.date}</div>
                    <div className="history-bar-wrapper">
                      <div
                        className="history-bar"
                        style={{
                          width: `${Math.min((entry.total / 15000) * 100, 100)}%`,
                          background: entry.total < 2500 ? 'var(--gradient-green)' : entry.total < 4900 ? 'linear-gradient(90deg,#00b4d8,#22d37f)' : 'linear-gradient(90deg,#f97316,#ef4444)',
                        }}
                      />
                    </div>
                    <div className="history-value">{Math.round(entry.total).toLocaleString()} kg</div>
                    {delta !== 0 && (
                      <div className={`history-delta ${delta < 0 ? 'positive' : 'negative'}`}>
                        {delta < 0 ? '▼' : '▲'} {Math.abs(Math.round(delta))} kg
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

export default Progress;
