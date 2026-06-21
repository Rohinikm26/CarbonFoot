// ================================================================
// Sidebar.tsx — Side navigation panel
// ================================================================
import React from 'react';
import type { CarbonBreakdown, ScoreInfo } from '../../services/carbonCalculator';

interface SidebarProps {
  isOpen:     boolean;
  activeTab:  string;
  onTabChange:(tab: string) => void;
  breakdown:  CarbonBreakdown | null;
  severity:   ScoreInfo | null;
  onClose:    () => void;
}

const NAV_ITEMS = [
  { id: 'dashboard',   label: 'Dashboard',   icon: '📊', desc: 'Your overview' },
  { id: 'calculator',  label: 'Calculator',  icon: '🧮', desc: 'Calculate footprint' },
  { id: 'actions',     label: 'Action Plan', icon: '⚡', desc: 'Reduce your impact' },
  { id: 'tips',        label: 'Eco Tips',    icon: '🌿', desc: 'Daily eco habits' },
  { id: 'progress',    label: 'Progress',    icon: '🏆', desc: 'Badges & history' },
  { id: 'learn',       label: 'Learn',       icon: '🎓', desc: 'What is a footprint?' },
];

const CATEGORY_ICONS: Record<string, string> = {
  transport: '🚗',
  home:      '🏠',
  diet:      '🥗',
  shopping:  '🛒',
};

const Sidebar: React.FC<SidebarProps> = ({
  isOpen, activeTab, onTabChange, breakdown, severity, onClose,
}) => {
  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`sidebar ${isOpen ? 'open' : ''}`}
        role="complementary"
        aria-label="Sidebar navigation"
      >
        {/* Logo Section */}
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">🌍</div>
          <div>
            <div className="sidebar-logo-name">CarbonFoot</div>
            <div className="sidebar-logo-sub">Climate Action Tracker</div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="sidebar-nav" aria-label="Sidebar navigation">
          <div className="sidebar-nav-label">NAVIGATION</div>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              id={`sidebar-${item.id}`}
              className={`sidebar-nav-item ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => { onTabChange(item.id); onClose(); }}
              aria-current={activeTab === item.id ? 'page' : undefined}
            >
              <span className="sidebar-nav-icon" aria-hidden="true">{item.icon}</span>
              <div className="sidebar-nav-text">
                <span className="sidebar-nav-title">{item.label}</span>
                <span className="sidebar-nav-desc">{item.desc}</span>
              </div>
              {activeTab === item.id && (
                <div className="sidebar-active-bar" aria-hidden="true" />
              )}
            </button>
          ))}
        </nav>

        {/* Score Summary (if calculated) */}
        {breakdown && severity && (
          <div className="sidebar-score-card">
            <div className="sidebar-score-label">YOUR SCORE</div>
            <div className="sidebar-score-value" style={{ color: severity.color }}>
              {Math.round(breakdown.total / 1000 * 10) / 10} t CO₂
            </div>
            <div className="sidebar-score-badge" style={{ color: severity.color }}>
              {severity.label}
            </div>

            <div className="sidebar-breakdown">
              {Object.entries({
                transport: breakdown.transport,
                home:      breakdown.home,
                diet:      breakdown.diet,
                shopping:  breakdown.shopping,
              }).map(([key, val]) => (
                <div key={key} className="sidebar-breakdown-item">
                  <span>{CATEGORY_ICONS[key]} {key}</span>
                  <span className="text-muted">{Math.round(val)} kg</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="sidebar-footer">
          <div className="sidebar-footer-text">
            🌱 Every action counts
          </div>
          <div className="sidebar-footer-sub">
            Data from IEA · IPCC AR6
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
