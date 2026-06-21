// ================================================================
// ShoppingStep.tsx — Calculator step 4: Shopping & Lifestyle
// ================================================================
import React from 'react';
import type { ShoppingInputs } from '../../services/carbonCalculator';

interface Props {
  inputs:   ShoppingInputs;
  onChange: (partial: Partial<ShoppingInputs>) => void;
}

const ShoppingStep: React.FC<Props> = ({ inputs, onChange }) => {
  const estimate = Math.round(
    inputs.monthlySpend * 12 * 0.5 * (1 - (inputs.secondHandPercent / 100) * 0.7) +
    300 / Math.max(inputs.electronicsUpgradeCycle, 1) +
    inputs.streamingHoursPerDay * 20
  );

  return (
    <div className="step-card">
      <div className="step-card-header">
        <div className="step-card-icon-lg" style={{ background: 'rgba(168,85,247,0.12)' }}>🛒</div>
        <div>
          <h2 className="step-card-title">Shopping & Lifestyle</h2>
          <p className="step-card-desc">
            Consumer goods and digital consumption add a surprising amount to your footprint.
          </p>
        </div>
      </div>

      <div className="step-fields">
        {/* Monthly spend */}
        <div className="form-group">
          <div className="slider-container">
            <div className="slider-header">
              <label className="form-label" htmlFor="spend-slider">
                Monthly spend on new goods & clothing (USD)
              </label>
              <span className="slider-value">${inputs.monthlySpend}</span>
            </div>
            <input
              id="spend-slider"
              type="range"
              min={0}
              max={2000}
              step={25}
              value={inputs.monthlySpend}
              onChange={(e) => onChange({ monthlySpend: +e.target.value })}
            />
            <div className="slider-ticks">
              <span>$0</span><span>$500</span><span>$1000</span><span>$1500</span><span>$2000</span>
            </div>
          </div>
        </div>

        {/* Second-hand % */}
        <div className="form-group">
          <div className="slider-container">
            <div className="slider-header">
              <label className="form-label" htmlFor="secondhand-slider">
                What percentage of your purchases are second-hand?
              </label>
              <span className="slider-value">{inputs.secondHandPercent}%</span>
            </div>
            <input
              id="secondhand-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={inputs.secondHandPercent}
              onChange={(e) => onChange({ secondHandPercent: +e.target.value })}
            />
            <div className="slider-ticks">
              <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
            </div>
          </div>
        </div>

        {/* Electronics cycle */}
        <div className="form-group">
          <div className="slider-container">
            <div className="slider-header">
              <label className="form-label" htmlFor="electronics-slider">
                How often do you upgrade your phone/laptop? (years)
              </label>
              <span className="slider-value">Every {inputs.electronicsUpgradeCycle} yr{inputs.electronicsUpgradeCycle > 1 ? 's' : ''}</span>
            </div>
            <input
              id="electronics-slider"
              type="range"
              min={1}
              max={10}
              step={1}
              value={inputs.electronicsUpgradeCycle}
              onChange={(e) => onChange({ electronicsUpgradeCycle: +e.target.value })}
            />
            <div className="slider-ticks">
              <span>1yr</span><span>3yr</span><span>5yr</span><span>7yr</span><span>10yr</span>
            </div>
          </div>
        </div>

        {/* Streaming hours */}
        <div className="form-group">
          <div className="slider-container">
            <div className="slider-header">
              <label className="form-label" htmlFor="streaming-slider">
                Hours of video streaming per day
              </label>
              <span className="slider-value">{inputs.streamingHoursPerDay}h</span>
            </div>
            <input
              id="streaming-slider"
              type="range"
              min={0}
              max={12}
              step={0.5}
              value={inputs.streamingHoursPerDay}
              onChange={(e) => onChange({ streamingHoursPerDay: +e.target.value })}
            />
            <div className="slider-ticks">
              <span>0</span><span>3h</span><span>6h</span><span>9h</span><span>12h</span>
            </div>
          </div>
        </div>

        {/* Impact cards */}
        <div className="impact-grid">
          <div className="impact-card">
            <span>🛍️</span>
            <div>
              <div className="impact-title">Goods</div>
              <div className="impact-value">
                {Math.round(inputs.monthlySpend * 12 * 0.5 * (1 - (inputs.secondHandPercent / 100) * 0.7))} kg
              </div>
            </div>
          </div>
          <div className="impact-card">
            <span>📱</span>
            <div>
              <div className="impact-title">Electronics</div>
              <div className="impact-value">
                {Math.round(300 / Math.max(inputs.electronicsUpgradeCycle, 1))} kg
              </div>
            </div>
          </div>
          <div className="impact-card">
            <span>📺</span>
            <div>
              <div className="impact-title">Streaming</div>
              <div className="impact-value">
                {Math.round(inputs.streamingHoursPerDay * 20)} kg
              </div>
            </div>
          </div>
        </div>

        <div className="estimate-box">
          <div className="estimate-label">Estimated shopping & lifestyle emissions</div>
          <div className="estimate-value">~{estimate.toLocaleString()} kg CO₂/yr</div>
        </div>
      </div>
    </div>
  );
};

export default ShoppingStep;
