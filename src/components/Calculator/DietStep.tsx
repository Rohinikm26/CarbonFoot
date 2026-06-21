// ================================================================
// DietStep.tsx — Calculator step 3: Diet & Food
// ================================================================
import React from 'react';
import type { DietInputs } from '../../services/carbonCalculator';

interface Props {
  inputs:   DietInputs;
  onChange: (partial: Partial<DietInputs>) => void;
}

const DIET_TYPES = [
  { value: 'vegan',       label: 'Vegan',        icon: '🌱', kg: 1500, desc: 'No animal products' },
  { value: 'vegetarian',  label: 'Vegetarian',   icon: '🥕', kg: 1700, desc: 'No meat/fish' },
  { value: 'pescatarian', label: 'Pescatarian',  icon: '🐟', kg: 1900, desc: 'Fish but no meat' },
  { value: 'flexitarian', label: 'Flexitarian',  icon: '🥗', kg: 2100, desc: 'Mostly plant-based' },
  { value: 'omnivore',    label: 'Omnivore',     icon: '🍖', kg: 2500, desc: 'Regular meat eater' },
  { value: 'high_meat',   label: 'High Meat',    icon: '🥩', kg: 3300, desc: 'Daily meat + dairy' },
];

const FOOD_WASTE_OPTIONS = [
  { value: 'none',   label: 'Zero Waste',  icon: '♻️',  desc: 'I compost everything' },
  { value: 'low',    label: 'Low',         icon: '✅',  desc: 'Very little waste' },
  { value: 'medium', label: 'Average',     icon: '📦',  desc: 'Some waste each week' },
  { value: 'high',   label: 'High',        icon: '🗑️',  desc: 'Often throw food out' },
];

const DietStep: React.FC<Props> = ({ inputs, onChange }) => {
  const currentDiet = DIET_TYPES.find((d) => d.value === inputs.dietType);

  return (
    <div className="step-card">
      <div className="step-card-header">
        <div className="step-card-icon-lg" style={{ background: 'rgba(249,115,22,0.12)' }}>🥗</div>
        <div>
          <h2 className="step-card-title">Diet & Food</h2>
          <p className="step-card-desc">
            Food production is responsible for ~26% of global greenhouse gas emissions.
          </p>
        </div>
      </div>

      <div className="step-fields">
        {/* Diet type */}
        <div className="form-group">
          <label className="form-label">What best describes your diet?</label>
          <div className="diet-grid">
            {DIET_TYPES.map((dt) => (
              <button
                key={dt.value}
                id={`diet-${dt.value}`}
                className={`diet-option ${inputs.dietType === dt.value ? 'active' : ''}`}
                onClick={() => onChange({ dietType: dt.value as DietInputs['dietType'] })}
                type="button"
              >
                <span className="diet-icon">{dt.icon}</span>
                <span className="diet-label">{dt.label}</span>
                <span className="diet-desc">{dt.desc}</span>
                <span className="diet-emission">{(dt.kg / 1000).toFixed(1)}t CO₂/yr</span>
              </button>
            ))}
          </div>
        </div>

        {/* Local food */}
        <div className="form-group">
          <div className="slider-container">
            <div className="slider-header">
              <label className="form-label" htmlFor="local-food-slider">
                How much of your food is locally grown / seasonal?
              </label>
              <span className="slider-value">{inputs.localFoodPercent}%</span>
            </div>
            <input
              id="local-food-slider"
              type="range"
              min={0}
              max={100}
              step={5}
              value={inputs.localFoodPercent}
              onChange={(e) => onChange({ localFoodPercent: +e.target.value })}
            />
            <div className="slider-ticks">
              <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
            </div>
          </div>
        </div>

        {/* Food waste */}
        <div className="form-group">
          <label className="form-label">How much food do you waste?</label>
          <div className="toggle-group" role="group" aria-label="Food waste level">
            {FOOD_WASTE_OPTIONS.map((fw) => (
              <button
                key={fw.value}
                id={`foodwaste-${fw.value}`}
                className={`toggle-btn ${inputs.foodWaste === fw.value ? 'active' : ''}`}
                onClick={() => onChange({ foodWaste: fw.value as DietInputs['foodWaste'] })}
                type="button"
                title={fw.desc}
              >
                {fw.icon} {fw.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tip */}
        {inputs.dietType === 'high_meat' && (
          <div className="step-tip">
            💡 <strong>Tip:</strong> Even switching to a flexitarian diet could save up to{' '}
            <strong>1,200 kg CO₂/year</strong> — that's like removing a car from the road!
          </div>
        )}

        <div className="estimate-box">
          <div className="estimate-label">Estimated diet emissions</div>
          <div className="estimate-value">
            ~{Math.round(
              (currentDiet?.kg ?? 2500) *
              (1 - (inputs.localFoodPercent / 100) * 0.15) *
              { none: 0.90, low: 0.95, medium: 1.05, high: 1.20 }[inputs.foodWaste]
            ).toLocaleString()} kg CO₂/yr
          </div>
        </div>
      </div>
    </div>
  );
};

export default DietStep;
