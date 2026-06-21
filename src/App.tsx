// ================================================================
// App.tsx — Root application component
// ================================================================
import React, { useState, useCallback } from 'react';
import './index.css';
import './styles/components.css';

import Navbar       from './components/Layout/Navbar';
import Sidebar      from './components/Layout/Sidebar';
import LandingPage  from './components/Landing/LandingPage';
import Dashboard    from './components/Dashboard/Dashboard';
import Calculator   from './components/Calculator/Calculator';
import ActionPlan   from './components/ActionPlan/ActionPlan';
import EcoTips      from './components/EcoTips/EcoTips';
import Progress     from './components/Progress/Progress';
import Learn        from './components/Learn/Learn';

import { useAuth }   from './hooks/useAuth';
import { useCarbon } from './hooks/useCarbon';

type Tab = 'landing' | 'dashboard' | 'calculator' | 'actions' | 'tips' | 'progress' | 'learn';

const App: React.FC = () => {
  const auth          = useAuth();
  const carbonState   = useCarbon(auth.user);
  const [activeTab,  setActiveTab]   = useState<Tab>('landing');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleTabChange = useCallback((tab: string) => {
    setActiveTab(tab as Tab);
    setSidebarOpen(false);
  }, []);

  const handleSave = useCallback(() => {
    carbonState.saveEntry(auth.user);
  }, [carbonState, auth.user]);

  // Show landing page if not visited yet
  if (activeTab === 'landing') {
    return (
      <LandingPage
        auth={auth}
        onGetStarted={() => setActiveTab('calculator')}
      />
    );
  }

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <Sidebar
        isOpen={sidebarOpen}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        breakdown={carbonState.breakdown}
        severity={carbonState.severity}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main area */}
      <div className="main-content">
        {/* Navbar */}
        <Navbar
          activeTab={activeTab}
          onTabChange={handleTabChange}
          auth={auth}
          xp={carbonState.xp}
          level={carbonState.level}
          onSidebarToggle={() => setSidebarOpen((prev) => !prev)}
        />

        {/* Page content */}
        {activeTab === 'dashboard' && (
          <Dashboard
            breakdown={carbonState.breakdown}
            severity={carbonState.severity}
            history={carbonState.history}
            hasCalculated={carbonState.hasCalculated}
            isSaving={carbonState.isSaving}
            inputs={carbonState.inputs}
            onSave={handleSave}
            onCalculate={() => setActiveTab('calculator')}
          />
        )}

        {activeTab === 'calculator' && (
          <Calculator
            inputs={carbonState.inputs}
            onUpdateInputs={carbonState.updateInputs}
            onCalculate={carbonState.calculate}
            onNavigate={handleTabChange}
          />
        )}

        {activeTab === 'actions' && (
          <ActionPlan
            recommendations={carbonState.recommendations}
            completedActions={carbonState.completedActions}
            onComplete={carbonState.completeAction}
            hasCalculated={carbonState.hasCalculated}
            onNavigate={handleTabChange}
          />
        )}

        {activeTab === 'tips' && <EcoTips />}

        {activeTab === 'progress' && (
          <Progress
            xp={carbonState.xp}
            level={carbonState.level}
            completedActions={carbonState.completedActions}
            history={carbonState.history}
            hasCalculated={carbonState.hasCalculated}
            onNavigate={handleTabChange}
          />
        )}

        {activeTab === 'learn' && <Learn />}
      </div>
    </div>
  );
};

export default App;
