// ================================================================
// ScoreCard.tsx — Hero score display with animated ring
// ================================================================
import React, { useEffect, useRef } from 'react';
import type { CarbonBreakdown, ScoreInfo } from '../../services/carbonCalculator';

interface Props {
  breakdown: CarbonBreakdown;
  severity:  ScoreInfo;
}

const MAX_KG      = 15000;
const RING_SIZE   = 180;
const STROKE_W    = 14;
const RADIUS      = (RING_SIZE - STROKE_W) / 2;
const CIRCUMF     = 2 * Math.PI * RADIUS;

const ScoreCard: React.FC<Props> = ({ breakdown, severity }) => {
  const ringRef    = useRef<SVGCircleElement>(null);
  const tonsPerYear = (breakdown.total / 1000).toFixed(1);
  const pct        = Math.min(breakdown.total / MAX_KG, 1);
  const dashOffset = CIRCUMF * (1 - pct);

  useEffect(() => {
    if (!ringRef.current) return;
    // Animate the ring fill
    ringRef.current.style.strokeDashoffset = String(CIRCUMF);
    const raf = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (ringRef.current) {
          ringRef.current.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(0.34,1.56,0.64,1)';
          ringRef.current.style.strokeDashoffset = String(dashOffset);
        }
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [breakdown.total, dashOffset]);

  return (
    <div className="score-card animate-fade-in-up" id="score-card">
      {/* Decorative background */}
      <div className="score-card-bg" aria-hidden="true" style={{ background: `radial-gradient(circle at 20% 50%, ${severity.color}18 0%, transparent 60%)` }} />

      {/* Ring */}
      <div className="score-ring-wrapper">
        <svg
          width={RING_SIZE}
          height={RING_SIZE}
          viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}
          role="img"
          aria-label={`Carbon score: ${tonsPerYear} tonnes CO₂ per year`}
        >
          {/* Background ring */}
          <circle
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="rgba(255,255,255,0.06)"
            strokeWidth={STROKE_W}
          />
          {/* Score ring */}
          <circle
            ref={ringRef}
            cx={RING_SIZE / 2}
            cy={RING_SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke={severity.color}
            strokeWidth={STROKE_W}
            strokeLinecap="round"
            strokeDasharray={CIRCUMF}
            strokeDashoffset={CIRCUMF}
            transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
            style={{ filter: `drop-shadow(0 0 8px ${severity.color}60)` }}
          />
        </svg>
        {/* Center label */}
        <div className="score-ring-label">
          <div className="score-tons" style={{ color: severity.color }}>
            {tonsPerYear}t
          </div>
          <div className="score-unit">CO₂e/yr</div>
        </div>
      </div>

      {/* Info */}
      <div className="score-info">
        <div>
          <div className="score-severity-badge" style={{ color: severity.color, borderColor: `${severity.color}40`, background: `${severity.color}12` }}>
            {severity.level === 'excellent' ? '🌟' : severity.level === 'good' ? '✅' : severity.level === 'moderate' ? '⚡' : severity.level === 'high' ? '⚠️' : '🔴'}{' '}
            {severity.label}
          </div>
          <h2 className="score-heading">{Math.round(breakdown.total).toLocaleString()} kg CO₂e / year</h2>
          <p className="score-description">{severity.description}</p>
        </div>

        {/* Quick stats */}
        <div className="score-quick-stats">
          <div className="score-quick-stat">
            <span className="score-quick-icon">📅</span>
            <div>
              <div className="score-quick-value">{(breakdown.total / 12).toFixed(0)} kg</div>
              <div className="score-quick-label">per month</div>
            </div>
          </div>
          <div className="score-quick-stat">
            <span className="score-quick-icon">📆</span>
            <div>
              <div className="score-quick-value">{(breakdown.total / 365).toFixed(1)} kg</div>
              <div className="score-quick-label">per day</div>
            </div>
          </div>
          <div className="score-quick-stat">
            <span className="score-quick-icon">🌍</span>
            <div>
              <div className="score-quick-value">
                {severity.percentile > 0 ? `${severity.percentile}% below` : `${Math.abs(severity.percentile)}% above`}
              </div>
              <div className="score-quick-label">global avg</div>
            </div>
          </div>
          <div className="score-quick-stat">
            <span className="score-quick-icon">🌳</span>
            <div>
              <div className="score-quick-value">{Math.round(breakdown.total / 21)}</div>
              <div className="score-quick-label">trees/yr to offset</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ScoreCard;
