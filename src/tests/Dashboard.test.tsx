// ================================================================
// tests/Dashboard.test.tsx — Dashboard component tests
// ================================================================
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Dashboard from '../components/Dashboard/Dashboard';
import { DEFAULT_INPUTS, getSeverity } from '../services/carbonCalculator';

describe('Dashboard Component', () => {
  it('renders empty state when not calculated', () => {
    const onCalculate = vi.fn();
    render(
      <Dashboard
        breakdown={null}
        severity={null}
        history={[]}
        hasCalculated={false}
        isSaving={false}
        inputs={DEFAULT_INPUTS}
        onSave={vi.fn()}
        onCalculate={onCalculate}
      />
    );

    expect(screen.getByText('Your dashboard awaits')).toBeInTheDocument();
    
    fireEvent.click(screen.getByText('🧮 Start Calculator'));
    expect(onCalculate).toHaveBeenCalledTimes(1);
  });

  it('renders populated dashboard when calculated', () => {
    const breakdown = {
      transport: 1000,
      home: 2000,
      diet: 1500,
      shopping: 500,
      total: 5000,
    };
    const severity = getSeverity(5000);

    render(
      <Dashboard
        breakdown={breakdown}
        severity={severity}
        history={[]}
        hasCalculated={true}
        isSaving={false}
        inputs={DEFAULT_INPUTS}
        onSave={vi.fn()}
        onCalculate={vi.fn()}
      />
    );

    expect(screen.getByText('Your Carbon Dashboard')).toBeInTheDocument();
    // 5000 kg is 5.0 t
    expect(screen.getByText('5.0t')).toBeInTheDocument();
  });
});
