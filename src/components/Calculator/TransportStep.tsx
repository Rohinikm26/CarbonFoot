// ================================================================
// TransportStep.tsx — Calculator step 1: Transport
// ================================================================
import React from 'react';
import type { TransportInputs } from '../../services/carbonCalculator';

interface Props {
  inputs:   TransportInputs;
  onChange: (partial: Partial<TransportInputs>) => void;
}

const FUEL_TYPES = [
  { value: 'none',     label: "I don't drive",      icon: '🚶' },
  { value: 'electric', label: 'Electric',            icon: '⚡' },
  { value: 'hybrid',   label: 'Hybrid',              icon: '🔋' },
  { value: 'diesel',   label: 'Diesel',              icon: '⛽' },
  { value: 'petrol',   label: 'Petrol / Gasoline',   icon: '🏎️' },
];

const TRANSIT_OPTIONS = [
  { value: 'never',        label: 'Never',           icon: '🚗' },
  { value: 'occasionally', label: 'Sometimes',       icon: '🚌' },
  { value: 'regularly',    label: 'Regularly',       icon: '🚇' },
  { value: 'always',       label: 'Always',          icon: '🚶' },
];

const TransportStep: React.FC<Props> = ({ inputs, onChange }) => (
  <div className="step-card">
    <div className="step-card-header">
      <div className="step-card-icon-lg" style={{ background: 'rgba(34,211,127,0.12)' }}>🚗</div>
      <div>
        <h2 className="step-card-title">Transport & Travel</h2>
        <p className="step-card-desc">
          Transport typically accounts for 20–30% of personal emissions.
        </p>
      </div>
    </div>

    <div className="step-fields">
      {/* Car type */}
      <div className="form-group">
        <label className="form-label">What type of car do you drive?</label>
        <div className="toggle-group" role="group" aria-label="Car fuel type">
          {FUEL_TYPES.map((ft) => (
            <button
              key={ft.value}
              id={`fuel-${ft.value}`}
              className={`toggle-btn ${inputs.carFuelType === ft.value ? 'active' : ''}`}
              onClick={() => onChange({ carFuelType: ft.value as TransportInputs['carFuelType'] })}
              type="button"
            >
              {ft.icon} {ft.label}
            </button>
          ))}
        </div>
      </div>

      {/* Weekly km */}
      {inputs.carFuelType !== 'none' && (
        <div className="form-group">
          <div className="slider-container">
            <div className="slider-header">
              <label className="form-label" htmlFor="car-km-slider">
                How far do you drive per week?
              </label>
              <span className="slider-value" id="car-km-value">
                {inputs.carKmPerWeek} km
              </span>
            </div>
            <input
              id="car-km-slider"
              type="range"
              min={0}
              max={1000}
              step={10}
              value={inputs.carKmPerWeek}
              onChange={(e) => onChange({ carKmPerWeek: +e.target.value })}
              aria-valuenow={inputs.carKmPerWeek}
              aria-valuemin={0}
              aria-valuemax={1000}
            />
            <div className="slider-ticks">
              <span>0</span><span>250 km</span><span>500 km</span><span>750 km</span><span>1000 km</span>
            </div>
          </div>
        </div>
      )}

      {/* Short flights */}
      <div className="form-group">
        <div className="slider-container">
          <div className="slider-header">
            <label className="form-label" htmlFor="short-flights-slider">
              Short-haul flights per year <span className="text-muted">(under 3 hours)</span>
            </label>
            <span className="slider-value">{inputs.shortFlightsPerYear}</span>
          </div>
          <input
            id="short-flights-slider"
            type="range"
            min={0}
            max={20}
            step={1}
            value={inputs.shortFlightsPerYear}
            onChange={(e) => onChange({ shortFlightsPerYear: +e.target.value })}
          />
          <div className="slider-ticks">
            <span>0</span><span>5</span><span>10</span><span>15</span><span>20</span>
          </div>
        </div>
      </div>

      {/* Long flights */}
      <div className="form-group">
        <div className="slider-container">
          <div className="slider-header">
            <label className="form-label" htmlFor="long-flights-slider">
              Long-haul flights per year <span className="text-muted">(3+ hours)</span>
            </label>
            <span className="slider-value">{inputs.longFlightsPerYear}</span>
          </div>
          <input
            id="long-flights-slider"
            type="range"
            min={0}
            max={10}
            step={1}
            value={inputs.longFlightsPerYear}
            onChange={(e) => onChange({ longFlightsPerYear: +e.target.value })}
          />
          <div className="slider-ticks">
            <span>0</span><span>2</span><span>4</span><span>6</span><span>8</span><span>10</span>
          </div>
        </div>
      </div>

      {/* Public transit */}
      <div className="form-group">
        <label className="form-label">How often do you use public transport?</label>
        <div className="toggle-group" role="group" aria-label="Public transit frequency">
          {TRANSIT_OPTIONS.map((t) => (
            <button
              key={t.value}
              id={`transit-${t.value}`}
              className={`toggle-btn ${inputs.publicTransit === t.value ? 'active' : ''}`}
              onClick={() => onChange({ publicTransit: t.value as TransportInputs['publicTransit'] })}
              type="button"
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Estimate box */}
      <div className="estimate-box">
        <div className="estimate-label">Estimated transport emissions</div>
        <div className="estimate-value">
          ~{Math.round(
            (inputs.carKmPerWeek * 52 * { none: 0, petrol: 0.21, diesel: 0.17, hybrid: 0.11, electric: 0.053 }[inputs.carFuelType]) +
            inputs.shortFlightsPerYear * 130 +
            inputs.longFlightsPerYear  * 850
          ).toLocaleString()} kg CO₂/yr
        </div>
      </div>
    </div>
  </div>
);

export default TransportStep;
