// ================================================================
// Calculator.tsx — Multi-step carbon footprint calculator
// ================================================================
import React, { useState } from 'react';
import type { CarbonInputs } from '../../services/carbonCalculator';
import TransportStep from './TransportStep';
import HomeStep from './HomeStep';
import DietStep from './DietStep';
import ShoppingStep from './ShoppingStep';

interface CalculatorProps {
  inputs:        CarbonInputs;
  onUpdateInputs:(partial: Partial<CarbonInputs>) => void;
  onCalculate:   () => void;
  onNavigate:    (tab: string) => void;
}

const STEPS = [
  { id: 0, label: 'Transport', icon: '🚗', color: '#22d37f' },
  { id: 1, label: 'Home',      icon: '🏠', color: '#00b4d8' },
  { id: 2, label: 'Diet',      icon: '🥗', color: '#f97316' },
  { id: 3, label: 'Shopping',  icon: '🛒', color: '#a855f7' },
];

const Calculator: React.FC<CalculatorProps> = ({
  inputs, onUpdateInputs, onCalculate, onNavigate,
}) => {
  const [currentStep, setCurrentStep] = useState(0);

  const goNext = () => {
    if (currentStep < STEPS.length - 1) setCurrentStep((s) => s + 1);
    else handleSubmit();
  };

  const goPrev = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const handleSubmit = () => {
    onCalculate();
    onNavigate('dashboard');
  };

  return (
    <div className="page-container animate-fade-in">
      {/* Header */}
      <div className="section-header">
        <h1 className="section-title">Carbon Footprint Calculator</h1>
        <p className="section-subtitle">
          Answer a few questions about your lifestyle to get your personalised carbon score.
        </p>
      </div>

      {/* Step Progress Indicator */}
      <div className="step-indicator" role="tablist" aria-label="Calculator steps">
        {STEPS.map((step, idx) => (
          <React.Fragment key={step.id}>
            <button
              id={`step-btn-${step.id}`}
              role="tab"
              aria-selected={currentStep === idx}
              className={`step-dot ${idx < currentStep ? 'completed' : idx === currentStep ? 'active' : ''}`}
              onClick={() => setCurrentStep(idx)}
              title={step.label}
            >
              {idx < currentStep ? '✓' : step.icon}
            </button>
            {idx < STEPS.length - 1 && (
              <div className={`step-connector ${idx < currentStep ? 'completed' : ''}`} aria-hidden="true" />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Step Labels */}
      <div className="step-labels" aria-hidden="true">
        {STEPS.map((step, idx) => (
          <span
            key={step.id}
            className={`step-label ${idx === currentStep ? 'active' : ''}`}
            style={{ color: idx === currentStep ? step.color : undefined }}
          >
            {step.label}
          </span>
        ))}
      </div>

      {/* Step Content */}
      <div className="calculator-step-container animate-fade-in" key={currentStep}>
        {currentStep === 0 && (
          <TransportStep
            inputs={inputs.transport}
            onChange={(t) => onUpdateInputs({ transport: { ...inputs.transport, ...t } })}
          />
        )}
        {currentStep === 1 && (
          <HomeStep
            inputs={inputs.home}
            onChange={(h) => onUpdateInputs({ home: { ...inputs.home, ...h } })}
          />
        )}
        {currentStep === 2 && (
          <DietStep
            inputs={inputs.diet}
            onChange={(d) => onUpdateInputs({ diet: { ...inputs.diet, ...d } })}
          />
        )}
        {currentStep === 3 && (
          <ShoppingStep
            inputs={inputs.shopping}
            onChange={(s) => onUpdateInputs({ shopping: { ...inputs.shopping, ...s } })}
          />
        )}
      </div>

      {/* Navigation */}
      <div className="calculator-nav">
        <button
          id="calc-prev-btn"
          className="btn btn-secondary"
          onClick={goPrev}
          disabled={currentStep === 0}
        >
          ← Back
        </button>

        <div className="step-progress-text">
          Step {currentStep + 1} of {STEPS.length}
        </div>

        <button
          id={currentStep === STEPS.length - 1 ? 'calc-submit-btn' : 'calc-next-btn'}
          className="btn btn-primary"
          onClick={goNext}
        >
          {currentStep === STEPS.length - 1
            ? '🌍 Calculate My Footprint'
            : 'Continue →'}
        </button>
      </div>
    </div>
  );
};

export default Calculator;
