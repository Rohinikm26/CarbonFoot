// ================================================================
// ActionCard.tsx — Individual action card with XP and completion
// ================================================================
import React, { useState } from 'react';
import type { RecommendedAction } from '../../services/carbonCalculator';

interface Props {
  action:      RecommendedAction;
  isCompleted: boolean;
  rank:        number;
  onComplete:  (actionId: string, xpReward: number) => void;
}

const DIFFICULTY_CONFIG = {
  easy:   { label: 'Easy',   color: '#22d37f', bg: 'rgba(34,211,127,0.12)' },
  medium: { label: 'Medium', color: '#f97316', bg: 'rgba(249,115,22,0.12)' },
  hard:   { label: 'Hard',   color: '#ef4444', bg: 'rgba(239,68,68,0.12)' },
};

const CATEGORY_COLORS: Record<string, string> = {
  transport: '#22d37f',
  home:      '#00b4d8',
  diet:      '#f97316',
  shopping:  '#a855f7',
};

const ActionCard: React.FC<Props> = ({ action, isCompleted, rank, onComplete }) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const diff    = DIFFICULTY_CONFIG[action.difficulty];
  const catColor= CATEGORY_COLORS[action.category];

  const handleComplete = () => {
    if (isCompleted) return;
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 1200);
    onComplete(action.id, action.xpReward);
  };

  return (
    <div
      id={`action-card-${action.id}`}
      className={`action-card ${isCompleted ? 'completed' : ''}`}
      style={{ borderColor: isCompleted ? `${catColor}40` : undefined }}
    >
      {/* Confetti flash */}
      {showConfetti && (
        <div className="confetti-flash" aria-hidden="true" />
      )}

      {/* Rank badge */}
      <div className="action-rank" aria-label={`Rank ${rank}`}>#{rank}</div>

      {/* Header */}
      <div className="action-card-header">
        <div
          className="action-icon"
          style={{ background: `${catColor}18`, color: catColor }}
          aria-hidden="true"
        >
          {action.icon}
        </div>
        <div className="action-meta">
          <span
            className="badge"
            style={{ background: diff.bg, color: diff.color }}
          >
            {diff.label}
          </span>
          <span
            className="badge"
            style={{ background: `${catColor}12`, color: catColor }}
          >
            {action.category}
          </span>
        </div>
      </div>

      {/* Content */}
      <h3 className="action-title">{action.title}</h3>
      <p className="action-desc">{action.description}</p>

      {/* Stats row */}
      <div className="action-stats">
        <div className="action-stat">
          <span className="action-stat-icon">🌱</span>
          <div>
            <div className="action-stat-value">{action.co2Saved.toLocaleString()} kg</div>
            <div className="action-stat-label">CO₂ saved / yr</div>
          </div>
        </div>
        <div className="action-stat">
          <span className="action-stat-icon">⭐</span>
          <div>
            <div className="action-stat-value">+{action.xpReward} XP</div>
            <div className="action-stat-label">reward</div>
          </div>
        </div>
        <div className="action-stat">
          <span className="action-stat-icon">🌳</span>
          <div>
            <div className="action-stat-value">{Math.round(action.co2Saved / 21)}</div>
            <div className="action-stat-label">trees / yr</div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <button
        id={`complete-${action.id}`}
        className={`btn ${isCompleted ? 'btn-ghost action-done-btn' : 'btn-primary'} btn-full`}
        onClick={handleComplete}
        disabled={isCompleted}
        aria-pressed={isCompleted}
      >
        {isCompleted ? '✅ Completed — Well done!' : `✅ I'm doing this (+${action.xpReward} XP)`}
      </button>
    </div>
  );
};

export default ActionCard;
