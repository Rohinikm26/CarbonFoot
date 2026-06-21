// ================================================================
// tests/Calculator.test.tsx — Calculator component tests
// ================================================================
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Calculator from '../components/Calculator/Calculator';
import { DEFAULT_INPUTS } from '../services/carbonCalculator';

describe('Calculator Component', () => {
  it('renders the first step (Transport) by default', () => {
    render(
      <Calculator
        inputs={DEFAULT_INPUTS}
        onUpdateInputs={vi.fn()}
        onCalculate={vi.fn()}
        onNavigate={vi.fn()}
      />
    );
    expect(screen.getByText('Transport & Travel')).toBeInTheDocument();
  });

  it('navigates through steps when clicking Next and Back', () => {
    render(
      <Calculator
        inputs={DEFAULT_INPUTS}
        onUpdateInputs={vi.fn()}
        onCalculate={vi.fn()}
        onNavigate={vi.fn()}
      />
    );

    // Step 1: Transport
    expect(screen.getByText('Transport & Travel')).toBeInTheDocument();

    // Go next -> Step 2: Home
    fireEvent.click(screen.getByText('Continue →'));
    expect(screen.getByText('Home Energy')).toBeInTheDocument();

    // Go back -> Step 1
    fireEvent.click(screen.getByText('← Back'));
    expect(screen.getByText('Transport & Travel')).toBeInTheDocument();
  });

  it('calls onCalculate and onNavigate when submitting on the last step', () => {
    const onCalculate = vi.fn();
    const onNavigate = vi.fn();
    
    render(
      <Calculator
        inputs={DEFAULT_INPUTS}
        onUpdateInputs={vi.fn()}
        onCalculate={onCalculate}
        onNavigate={onNavigate}
      />
    );

    // Jump to last step (Shopping)
    fireEvent.click(screen.getByText('Continue →')); // Home
    fireEvent.click(screen.getByText('Continue →')); // Diet
    fireEvent.click(screen.getByText('Continue →')); // Shopping

    expect(screen.getByText('Shopping & Lifestyle')).toBeInTheDocument();

    // Submit
    fireEvent.click(screen.getByText('🌍 Calculate My Footprint'));

    expect(onCalculate).toHaveBeenCalledTimes(1);
    expect(onNavigate).toHaveBeenCalledWith('dashboard');
  });
});
