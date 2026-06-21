// ================================================================
// Dashboard.tsx — Main results dashboard
// ================================================================
import React, { useEffect } from 'react';
import type { CarbonBreakdown, ScoreInfo, CarbonInputs, CarbonEntry } from '../../services/carbonCalculator';
import ScoreCard from './ScoreCard';
import CategoryChart from './CategoryChart';
import TrendChart from './TrendChart';
import ComparisonChart from './ComparisonChart';
import { loadGoogleCharts } from '../../services/googleCharts';

interface DashboardProps {
  breakdown:     CarbonBreakdown | null;
  severity:      ScoreInfo | null;
  history:       CarbonEntry[];
  hasCalculated: boolean;
  isSaving:      boolean;
  inputs:        CarbonInputs;
  onSave:        () => void;
  onCalculate:   () => void;
}

const Dashboard: React.FC<DashboardProps> = ({
  breakdown, severity, history, hasCalculated, isSaving, inputs, onSave, onCalculate,
}) => {
  useEffect(() => { loadGoogleCharts(); }, []);

  if (!hasCalculated || !breakdown || !severity) {
    return (
      <div className="page-container animate-fade-in">
        <div className="dashboard-empty">
          <div className="dashboard-empty-icon">🌍</div>
          <h2>Your dashboard awaits</h2>
          <p>
            Complete the Carbon Calculator to see your personalised footprint dashboard
            with charts, comparisons, and insights.
          </p>
          <button
            className="btn btn-primary btn-lg"
            onClick={onCalculate}
            id="go-calculator-btn"
          >
            🧮 Start Calculator
          </button>
          <div className="dashboard-preview-stats">
            <div className="preview-stat">
              <span className="preview-stat-icon">📊</span>
              <span>Category Breakdown</span>
            </div>
            <div className="preview-stat">
              <span className="preview-stat-icon">📈</span>
              <span>Trend Charts</span>
            </div>
            <div className="preview-stat">
              <span className="preview-stat-icon">🌐</span>
              <span>Global Comparison</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const globalAvgKg  = 4900;
  const pctVsGlobal  = ((breakdown.total - globalAvgKg) / globalAvgKg * 100).toFixed(0);
  const isBelow      = breakdown.total < globalAvgKg;

  return (
    <div className="page-container animate-fade-in">
      {/* Page Header */}
      <div className="section-header flex justify-between items-center">
        <div>
          <h1 className="section-title">Your Carbon Dashboard</h1>
          <p className="section-subtitle">
            Your personal CO₂e footprint, updated based on your calculator inputs.
          </p>
        </div>
        <button
          id="save-entry-btn"
          className="btn btn-secondary"
          onClick={onSave}
          disabled={isSaving}
        >
          {isSaving ? (
            <><div className="spinner spinner-sm" /> Saving…</>
          ) : (
            '💾 Save Entry'
          )}
        </button>
      </div>

      {/* Score Card — main hero */}
      <ScoreCard breakdown={breakdown} severity={severity} />

      {/* Summary Stats */}
      <div className="grid grid-4 mb-6" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card animate-fade-in-up">
          <div className="stat-card-icon" style={{ background: 'rgba(34,211,127,0.12)' }}>🚗</div>
          <div className="stat-card-label">Transport</div>
          <div className="stat-card-value">{Math.round(breakdown.transport).toLocaleString()}</div>
          <div className="text-muted text-xs">kg CO₂e / yr</div>
        </div>
        <div className="stat-card animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
          <div className="stat-card-icon" style={{ background: 'rgba(0,180,216,0.12)' }}>🏠</div>
          <div className="stat-card-label">Home</div>
          <div className="stat-card-value">{Math.round(breakdown.home).toLocaleString()}</div>
          <div className="text-muted text-xs">kg CO₂e / yr</div>
        </div>
        <div className="stat-card animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
          <div className="stat-card-icon" style={{ background: 'rgba(249,115,22,0.12)' }}>🥗</div>
          <div className="stat-card-label">Diet</div>
          <div className="stat-card-value">{Math.round(breakdown.diet).toLocaleString()}</div>
          <div className="text-muted text-xs">kg CO₂e / yr</div>
        </div>
        <div className="stat-card animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
          <div className="stat-card-icon" style={{ background: 'rgba(168,85,247,0.12)' }}>🛒</div>
          <div className="stat-card-label">Shopping</div>
          <div className="stat-card-value">{Math.round(breakdown.shopping).toLocaleString()}</div>
          <div className="text-muted text-xs">kg CO₂e / yr</div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-2" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="card animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
          <h3 className="card-title">Category Breakdown</h3>
          <CategoryChart breakdown={breakdown} />
        </div>
        <div className="card animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
          <h3 className="card-title">Global Comparison</h3>
          <ComparisonChart userTotal={breakdown.total} />
        </div>
      </div>

      {/* Trend Chart */}
      {history.length > 1 && (
        <div className="card animate-fade-in-up" style={{ animationDelay: '0.3s', marginBottom: 'var(--space-6)' }}>
          <h3 className="card-title">Your Trend Over Time</h3>
          <TrendChart history={history} />
        </div>
      )}

      {/* Context Banner */}
      <div
        className="context-banner animate-fade-in-up"
        style={{
          borderColor: isBelow ? 'rgba(34,211,127,0.3)' : 'rgba(249,115,22,0.3)',
          background:  isBelow ? 'rgba(34,211,127,0.05)' : 'rgba(249,115,22,0.05)',
          animationDelay: '0.35s',
        }}
      >
        <div className="context-banner-icon">{isBelow ? '🌟' : '⚠️'}</div>
        <div>
          <div className="context-banner-title">
            {isBelow
              ? `You're ${Math.abs(+pctVsGlobal)}% below the global average!`
              : `You're ${Math.abs(+pctVsGlobal)}% above the global average`}
          </div>
          <div className="context-banner-desc">
            The global average is <strong>4.9 tonnes CO₂/year</strong>. The Paris Agreement
            target for 2030 is <strong>2.5 tonnes</strong>. Your footprint is{' '}
            <strong>{(breakdown.total / 1000).toFixed(1)} tonnes</strong>.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
