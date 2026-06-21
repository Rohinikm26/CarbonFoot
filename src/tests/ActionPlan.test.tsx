// ================================================================
// tests/ActionPlan.test.tsx — ActionPlan component tests
// ================================================================
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import ActionPlan from '../components/ActionPlan/ActionPlan';

const mockRecommendations = [
  { id: 'a1', category: 'transport' as const, title: 'Action 1', description: 'Desc 1', co2Saved: 100, difficulty: 'easy' as const, icon: 'A', xpReward: 10 },
  { id: 'a2', category: 'home' as const, title: 'Action 2', description: 'Desc 2', co2Saved: 200, difficulty: 'medium' as const, icon: 'B', xpReward: 20 },
];

describe('ActionPlan Component', () => {
  it('renders empty state when not calculated', () => {
    render(
      <ActionPlan
        recommendations={[]}
        completedActions={new Set()}
        onComplete={vi.fn()}
        hasCalculated={false}
        onNavigate={vi.fn()}
      />
    );
    expect(screen.getByText('Your Action Plan')).toBeInTheDocument();
    expect(screen.getByText(/Complete the calculator/i)).toBeInTheDocument();
  });

  it('renders actions and handles completion', () => {
    const onComplete = vi.fn();
    render(
      <ActionPlan
        recommendations={mockRecommendations}
        completedActions={new Set()}
        onComplete={onComplete}
        hasCalculated={true}
        onNavigate={vi.fn()}
      />
    );

    expect(screen.getByText('Action 1')).toBeInTheDocument();
    expect(screen.getByText('Action 2')).toBeInTheDocument();

    const completeBtn = screen.getByText("✅ I'm doing this (+10 XP)");
    fireEvent.click(completeBtn);

    expect(onComplete).toHaveBeenCalledWith('a1', 10);
  });
});
