// ================================================================
// HomeStep.tsx — Calculator step 2: Home Energy
// ================================================================
import React from 'react';
import type { HomeInputs } from '../../services/carbonCalculator';

interface Props {
  inputs:   HomeInputs;
  onChange: (partial: Partial<HomeInputs>) => void;
}

const HEATING_TYPES = [
  { value: 'gas',       label: 'Natural Gas',   icon: '🔥' },
  { value: 'oil',       label: 'Oil / Fuel',    icon: '🛢️' },
  { value: 'electric',  label: 'Electric',      icon: '⚡' },
  { value: 'heat_pump', label: 'Heat Pump',     icon: '🌡️' },
  { value: 'wood',      label: 'Wood / Biomass',icon: '🪵' },
  { value: 'district',  label: 'District Heat', icon: '🏙️' },
];

const INSULATION_OPTIONS = [
  { value: 'poor',      label: 'Poor',      icon: '❄️',  desc: 'Drafty, uninsulated' },
  { value: 'average',   label: 'Average',   icon: '🏠',  desc: 'Standard insulation' },
  { value: 'good',      label: 'Good',      icon: '🌡️',  desc: 'Well insulated' },
  { value: 'excellent', label: 'Excellent', icon: '⭐',  desc: 'Passive house standard' },
];

const HomeStep: React.FC<Props> = ({ inputs, onChange }) => (
  <div className="step-card">
    <div className="step-card-header">
      <div className="step-card-icon-lg" style={{ background: 'rgba(0,180,216,0.12)' }}>🏠</div>
      <div>
        <h2 className="step-card-title">Home Energy</h2>
        <p className="step-card-desc">
          Home energy use accounts for around 25% of average household emissions.
        </p>
      </div>
    </div>

    <div className="step-fields">
      {/* Household size */}
      <div className="form-group">
        <div className="slider-container">
          <div className="slider-header">
            <label className="form-label" htmlFor="household-slider">
              How many people live in your home?
            </label>
            <span className="slider-value">{inputs.householdSize}</span>
          </div>
          <input
            id="household-slider"
            type="range"
            min={1}
            max={10}
            step={1}
            value={inputs.householdSize}
            onChange={(e) => onChange({ householdSize: +e.target.value })}
          />
          <div className="slider-ticks">
            <span>1</span><span>3</span><span>5</span><span>7</span><span>10</span>
          </div>
        </div>
      </div>

      {/* Monthly electricity */}
      <div className="form-group">
        <div className="slider-container">
          <div className="slider-header">
            <label className="form-label" htmlFor="electricity-slider">
              Monthly electricity usage (kWh)
            </label>
            <span className="slider-value">{inputs.electricityKwhPerMonth} kWh</span>
          </div>
          <input
            id="electricity-slider"
            type="range"
            min={50}
            max={2000}
            step={10}
            value={inputs.electricityKwhPerMonth}
            onChange={(e) => onChange({ electricityKwhPerMonth: +e.target.value })}
          />
          <div className="slider-ticks">
            <span>50</span><span>500</span><span>1000</span><span>1500</span><span>2000</span>
          </div>
        </div>
      </div>

      {/* Renewable % */}
      <div className="form-group">
        <div className="slider-container">
          <div className="slider-header">
            <label className="form-label" htmlFor="renewable-slider">
              What % of your electricity is from renewables?
            </label>
            <span className="slider-value">{inputs.renewablePercent}%</span>
          </div>
          <input
            id="renewable-slider"
            type="range"
            min={0}
            max={100}
            step={5}
            value={inputs.renewablePercent}
            onChange={(e) => onChange({ renewablePercent: +e.target.value })}
          />
          <div className="slider-ticks">
            <span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span>
          </div>
        </div>
      </div>

      {/* Heating type */}
      <div className="form-group">
        <label className="form-label">Primary heating source</label>
        <div className="toggle-group" role="group" aria-label="Heating type">
          {HEATING_TYPES.map((ht) => (
            <button
              key={ht.value}
              id={`heating-${ht.value}`}
              className={`toggle-btn ${inputs.heatingType === ht.value ? 'active' : ''}`}
              onClick={() => onChange({ heatingType: ht.value as HomeInputs['heatingType'] })}
              type="button"
            >
              {ht.icon} {ht.label}
            </button>
          ))}
        </div>
      </div>

      {/* Insulation */}
      <div className="form-group">
        <label className="form-label">Home insulation quality</label>
        <div className="insulation-grid">
          {INSULATION_OPTIONS.map((ins) => (
            <button
              key={ins.value}
              id={`insulation-${ins.value}`}
              className={`insulation-option ${inputs.insulation === ins.value ? 'active' : ''}`}
              onClick={() => onChange({ insulation: ins.value as HomeInputs['insulation'] })}
              type="button"
            >
              <span className="insulation-icon">{ins.icon}</span>
              <span className="insulation-label">{ins.label}</span>
              <span className="insulation-desc">{ins.desc}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="estimate-box">
        <div className="estimate-label">Estimated home emissions (per person)</div>
        <div className="estimate-value">
          ~{Math.round(
            (inputs.electricityKwhPerMonth * 0.233 * 12 * (1 - (inputs.renewablePercent / 100) * 0.9) +
              { gas: 1200, oil: 1500, electric: 900, heat_pump: 300, wood: 200, district: 500 }[inputs.heatingType] *
              { poor: 1.4, average: 1.0, good: 0.75, excellent: 0.55 }[inputs.insulation]) /
            inputs.householdSize
          ).toLocaleString()} kg CO₂/yr
        </div>
      </div>
    </div>
  </div>
);

export default HomeStep;
