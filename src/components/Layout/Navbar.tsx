// ================================================================
// Navbar.tsx — Top navigation bar
// ================================================================
import React from 'react';
import type { AuthState } from '../../hooks/useAuth';

interface NavbarProps {
  activeTab:    string;
  onTabChange:  (tab: string) => void;
  auth:         AuthState;
  xp:           number;
  level:        number;
  onSidebarToggle: () => void;
}

const NAV_ITEMS = [
  { id: 'dashboard',   label: 'Dashboard',   icon: '📊' },
  { id: 'calculator',  label: 'Calculator',  icon: '🧮' },
  { id: 'actions',     label: 'Action Plan', icon: '⚡' },
  { id: 'tips',        label: 'Eco Tips',    icon: '🌿' },
  { id: 'progress',    label: 'Progress',    icon: '🏆' },
  { id: 'learn',       label: 'Learn',       icon: '🎓' },
];

const Navbar: React.FC<NavbarProps> = ({ activeTab, onTabChange, auth, xp, level, onSidebarToggle }) => {
  const xpInLevel   = xp % 200;
  const xpProgress  = (xpInLevel / 200) * 100;

  return (
    <nav className="navbar" role="navigation" aria-label="Main navigation">
      {/* Left: Brand */}
      <div className="navbar-brand">
        <button
          className="sidebar-toggle"
          onClick={onSidebarToggle}
          aria-label="Toggle sidebar"
          id="sidebar-toggle-btn"
        >
          <span />
          <span />
          <span />
        </button>
        <div className="brand-logo" aria-hidden="true">🌍</div>
        <div>
          <div className="brand-name">CarbonFoot</div>
          <div className="brand-tagline">Track. Reduce. Impact.</div>
        </div>
      </div>

      {/* Center: Nav tabs */}
      <div className="navbar-tabs" role="tablist">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            role="tab"
            aria-selected={activeTab === item.id}
            className={`nav-tab ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => onTabChange(item.id)}
          >
            <span className="nav-tab-icon" aria-hidden="true">{item.icon}</span>
            <span className="nav-tab-label">{item.label}</span>
          </button>
        ))}
      </div>

      {/* Right: User + XP */}
      <div className="navbar-right">
        {/* XP Progress */}
        <div className="xp-widget" title={`${xp} XP total — Level ${level}`}>
          <div className="xp-level-badge">Lv {level}</div>
          <div className="xp-bar-container">
            <div className="xp-bar-label">{xpInLevel} / 200 XP</div>
            <div className="progress-bar-track" style={{ width: '80px' }}>
              <div className="progress-bar-fill" style={{ width: `${xpProgress}%` }} />
            </div>
          </div>
        </div>

        {/* Auth */}
        {auth.isLoading ? (
          <div className="spinner spinner-sm" />
        ) : auth.user ? (
          <div className="user-menu" id="user-menu">
            <img
              src={auth.user.photoURL ?? `https://ui-avatars.com/api/?name=${auth.user.displayName}&background=22d37f&color=fff`}
              alt={auth.user.displayName ?? 'User'}
              className="user-avatar"
            />
            <div className="user-info">
              <span className="user-name">{auth.user.displayName?.split(' ')[0]}</span>
              <button
                className="btn btn-ghost btn-sm sign-out-btn"
                onClick={auth.signOut}
                id="sign-out-btn"
              >
                Sign out
              </button>
            </div>
          </div>
        ) : (
          <button
            className="btn btn-primary btn-sm"
            onClick={auth.signIn}
            id="sign-in-btn"
            disabled={!auth.isConfigured}
            title={auth.isConfigured ? 'Sign in with Google' : 'Configure Firebase to enable sign-in'}
          >
            🔑 {auth.isConfigured ? 'Sign In' : 'Guest Mode'}
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
