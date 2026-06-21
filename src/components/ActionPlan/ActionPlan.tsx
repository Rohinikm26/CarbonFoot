// ================================================================
// ActionPlan.tsx — Personalised action plan with XP gamification
// ================================================================
import React, { useState } from 'react';
import type { RecommendedAction } from '../../services/carbonCalculator';
import ActionCard from './ActionCard';

interface ActionPlanProps {
  recommendations:  RecommendedAction[];
  completedActions: Set<string>;
  onComplete:       (actionId: string, xpReward: number) => void;
  hasCalculated:    boolean;
  onNavigate:       (tab: string) => void;
}

const ActionPlan: React.FC<ActionPlanProps> = ({
  recommendations, completedActions, onComplete, hasCalculated, onNavigate,
}) => {
  const [filter, setFilter] = useState<'all' | 'transport' | 'home' | 'diet' | 'shopping'>('all');

  const filtered = filter === 'all'
    ? recommendations
    : recommendations.filter((a) => a.category === filter);

  const totalSavings  = recommendations
    .filter((a) => completedActions.has(a.id))
    .reduce((sum, a) => sum + a.co2Saved, 0);

  const completedCount = recommendations.filter((a) => completedActions.has(a.id)).length;

  if (!hasCalculated || recommendations.length === 0) {
    return (
      <div className="page-container animate-fade-in">
        <div className="dashboard-empty">
          <div className="dashboard-empty-icon">⚡</div>
          <h2>Your Action Plan</h2>
          <p>Complete the calculator to get your personalised top actions ranked by impact.</p>
          <button className="btn btn-primary btn-lg" onClick={() => onNavigate('calculator')} id="goto-calc-from-actions">
            🧮 Start Calculator
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container animate-fade-in">
      <div className="section-header">
        <h1 className="section-title">⚡ Your Action Plan</h1>
        <p className="section-subtitle">
          Ranked by CO₂ impact. Mark actions as complete to earn XP and track your progress.
        </p>
      </div>

      {/* Impact summary */}
      {completedCount > 0 && (
        <div className="action-summary-banner animate-bounce-in">
          <div className="action-summary-icon">🎉</div>
          <div>
            <div className="action-summary-title">
              You've completed {completedCount} action{completedCount > 1 ? 's' : ''}!
            </div>
            <div className="action-summary-subtitle">
              Potential saving: <strong>{totalSavings.toLocaleString()} kg CO₂/year</strong>
              {' '}— that's {Math.round(totalSavings / 21)} trees worth of absorption!
            </div>
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div className="action-filters" role="tablist" aria-label="Filter actions by category">
        {(['all', 'transport', 'home', 'diet', 'shopping'] as const).map((cat) => (
          <button
            key={cat}
            id={`filter-${cat}`}
            role="tab"
            aria-selected={filter === cat}
            className={`filter-tab ${filter === cat ? 'active' : ''}`}
            onClick={() => setFilter(cat)}
          >
            {cat === 'all'       ? '🌍 All'
            : cat === 'transport'? '🚗 Transport'
            : cat === 'home'     ? '🏠 Home'
            : cat === 'diet'     ? '🥗 Diet'
            :                      '🛒 Shopping'}
          </button>
        ))}
      </div>

      {/* Action cards */}
      <div className="actions-grid">
        {filtered.map((action, idx) => (
          <ActionCard
            key={action.id}
            action={action}
            isCompleted={completedActions.has(action.id)}
            rank={idx + 1}
            onComplete={onComplete}
          />
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center text-muted" style={{ padding: 'var(--space-8)' }}>
          No actions in this category match your profile.
        </div>
      )}
    </div>
  );
};

export default ActionPlan;
