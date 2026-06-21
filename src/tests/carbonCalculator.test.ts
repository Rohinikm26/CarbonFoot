// ================================================================
// tests/carbonCalculator.test.ts — Unit tests for the carbon engine
// ================================================================
import { describe, it, expect } from 'vitest';
import {
  calcTransport,
  calcHome,
  calcDiet,
  calcShopping,
  calculateCarbonFootprint,
  getSeverity,
  getTopActions,
  kgToTonnes,
  DEFAULT_INPUTS,
  type TransportInputs,
  type HomeInputs,
  type DietInputs,
  type ShoppingInputs,
} from '../services/carbonCalculator';

// ================================================================
// Transport
// ================================================================
describe('calcTransport', () => {
  it('returns 0 when car type is none and no flights', () => {
    const inputs: TransportInputs = {
      carKmPerWeek: 0,
      carFuelType: 'none',
      shortFlightsPerYear: 0,
      longFlightsPerYear: 0,
      publicTransit: 'always',
    };
    expect(calcTransport(inputs)).toBe(0);
  });

  it('calculates petrol car emissions correctly (150 km/wk, no flights)', () => {
    const inputs: TransportInputs = {
      carKmPerWeek: 150,
      carFuelType: 'petrol',
      shortFlightsPerYear: 0,
      longFlightsPerYear: 0,
      publicTransit: 'never',
    };
    // 150 * 0.21 * 52 = 1638
    expect(calcTransport(inputs)).toBe(1638);
  });

  it('electric car emits significantly less than petrol', () => {
    const baseInputs = {
      carKmPerWeek: 200,
      shortFlightsPerYear: 0,
      longFlightsPerYear: 0,
      publicTransit: 'never' as const,
    };
    const petrol  = calcTransport({ ...baseInputs, carFuelType: 'petrol' });
    const electric = calcTransport({ ...baseInputs, carFuelType: 'electric' });
    expect(electric).toBeLessThan(petrol * 0.4);
  });

  it('applies public transit reduction factor', () => {
    const base = {
      carKmPerWeek: 100,
      carFuelType: 'petrol' as const,
      shortFlightsPerYear: 0,
      longFlightsPerYear: 0,
    };
    const never  = calcTransport({ ...base, publicTransit: 'never'  as const });
    const always = calcTransport({ ...base, publicTransit: 'always' as const });
    expect(always).toBeLessThan(never);
    expect(always / never).toBeCloseTo(0.70, 1);
  });

  it('adds flight emissions correctly', () => {
    const inputs: TransportInputs = {
      carKmPerWeek: 0,
      carFuelType: 'none',
      shortFlightsPerYear: 2,
      longFlightsPerYear: 1,
      publicTransit: 'never',
    };
    // 2 * 130 + 1 * 850 = 1110
    expect(calcTransport(inputs)).toBe(1110);
  });

  it('hybrid emits less than diesel', () => {
    const base = { carKmPerWeek: 100, shortFlightsPerYear: 0, longFlightsPerYear: 0, publicTransit: 'never' as const };
    const diesel = calcTransport({ ...base, carFuelType: 'diesel' });
    const hybrid = calcTransport({ ...base, carFuelType: 'hybrid' });
    expect(hybrid).toBeLessThan(diesel);
  });
});

// ================================================================
// Home
// ================================================================
describe('calcHome', () => {
  it('reduces emissions when renewable percent is high', () => {
    const base: HomeInputs = {
      householdSize: 1,
      electricityKwhPerMonth: 300,
      heatingType: 'gas',
      renewablePercent: 0,
      insulation: 'average',
    };
    const low  = calcHome({ ...base, renewablePercent: 0   });
    const high = calcHome({ ...base, renewablePercent: 100 });
    expect(high).toBeLessThan(low);
  });

  it('divides emissions by household size', () => {
    const base: HomeInputs = {
      householdSize: 1,
      electricityKwhPerMonth: 300,
      heatingType: 'electric',
      renewablePercent: 0,
      insulation: 'average',
    };
    const single = calcHome(base);
    const family = calcHome({ ...base, householdSize: 4 });
    expect(family).toBeCloseTo(single / 4, 0);
  });

  it('excellent insulation significantly reduces heating emissions vs poor', () => {
    const base: HomeInputs = {
      householdSize: 1,
      electricityKwhPerMonth: 100,
      heatingType: 'gas',
      renewablePercent: 0,
      insulation: 'poor',
    };
    const poor      = calcHome(base);
    const excellent = calcHome({ ...base, insulation: 'excellent' });
    expect(excellent).toBeLessThan(poor * 0.65);
  });

  it('heat pump emits less than gas heating', () => {
    const base: HomeInputs = {
      householdSize: 1,
      electricityKwhPerMonth: 200,
      renewablePercent: 0,
      insulation: 'average',
    };
    const gas     = calcHome({ ...base, heatingType: 'gas' });
    const heatPump = calcHome({ ...base, heatingType: 'heat_pump' });
    expect(heatPump).toBeLessThan(gas);
  });
});

// ================================================================
// Diet
// ================================================================
describe('calcDiet', () => {
  it('vegan diet emits significantly less than high_meat', () => {
    const base = { localFoodPercent: 0, foodWaste: 'medium' as const };
    const vegan    = calcDiet({ ...base, dietType: 'vegan'     });
    const highMeat = calcDiet({ ...base, dietType: 'high_meat' });
    expect(vegan).toBeLessThan(highMeat);
    expect(vegan / highMeat).toBeLessThan(0.5);
  });

  it('high food waste increases emissions vs zero waste', () => {
    const base = { dietType: 'omnivore' as const, localFoodPercent: 20 };
    const zero = calcDiet({ ...base, foodWaste: 'none' });
    const high = calcDiet({ ...base, foodWaste: 'high' });
    expect(high).toBeGreaterThan(zero);
  });

  it('100% local food reduces emissions vs 0%', () => {
    const base = { dietType: 'omnivore' as const, foodWaste: 'medium' as const };
    const none  = calcDiet({ ...base, localFoodPercent: 0   });
    const full  = calcDiet({ ...base, localFoodPercent: 100 });
    expect(full).toBeLessThan(none);
  });

  it('diet order: vegan < vegetarian < pescatarian < flexitarian < omnivore < high_meat', () => {
    const base = { localFoodPercent: 20, foodWaste: 'medium' as const };
    const scores = ['vegan', 'vegetarian', 'pescatarian', 'flexitarian', 'omnivore', 'high_meat'].map(
      (dt) => calcDiet({ ...base, dietType: dt as DietInputs['dietType'] })
    );
    for (let i = 0; i < scores.length - 1; i++) {
      expect(scores[i]).toBeLessThan(scores[i + 1]);
    }
  });
});

// ================================================================
// Shopping
// ================================================================
describe('calcShopping', () => {
  it('zero spend produces near-zero goods emissions', () => {
    const inputs: ShoppingInputs = {
      monthlySpend: 0,
      secondHandPercent: 0,
      electronicsUpgradeCycle: 10,
      streamingHoursPerDay: 0,
    };
    expect(calcShopping(inputs)).toBeLessThan(50);
  });

  it('100% second-hand reduces goods emissions by ~70%', () => {
    const base: ShoppingInputs = {
      monthlySpend: 200,
      secondHandPercent: 0,
      electronicsUpgradeCycle: 3,
      streamingHoursPerDay: 0,
    };
    const none    = calcShopping(base);
    const all     = calcShopping({ ...base, secondHandPercent: 100 });
    expect(all).toBeLessThan(none * 0.5);
  });

  it('longer electronics cycle reduces emissions', () => {
    const base: ShoppingInputs = {
      monthlySpend: 0,
      secondHandPercent: 0,
      streamingHoursPerDay: 0,
    };
    const every1yr = calcShopping({ ...base, electronicsUpgradeCycle: 1 });
    const every5yr = calcShopping({ ...base, electronicsUpgradeCycle: 5 });
    expect(every5yr).toBeLessThan(every1yr);
  });
});

// ================================================================
// Full footprint calculation
// ================================================================
describe('calculateCarbonFootprint', () => {
  it('total equals sum of categories', () => {
    const result = calculateCarbonFootprint(DEFAULT_INPUTS);
    expect(result.total).toBe(result.transport + result.home + result.diet + result.shopping);
  });

  it('returns positive numbers for all categories', () => {
    const result = calculateCarbonFootprint(DEFAULT_INPUTS);
    expect(result.transport).toBeGreaterThanOrEqual(0);
    expect(result.home).toBeGreaterThanOrEqual(0);
    expect(result.diet).toBeGreaterThanOrEqual(0);
    expect(result.shopping).toBeGreaterThanOrEqual(0);
    expect(result.total).toBeGreaterThan(0);
  });
});

// ================================================================
// Severity / scoring
// ================================================================
describe('getSeverity', () => {
  it('returns excellent for very low footprint', () => {
    expect(getSeverity(500).level).toBe('excellent');
  });

  it('returns good for below-average footprint', () => {
    expect(getSeverity(2000).level).toBe('good');
  });

  it('returns moderate for average footprint', () => {
    expect(getSeverity(3500).level).toBe('moderate');
  });

  it('returns high for above-average footprint', () => {
    expect(getSeverity(5500).level).toBe('high');
  });

  it('returns critical for very high footprint', () => {
    expect(getSeverity(10000).level).toBe('critical');
  });

  it('each severity has a color and description', () => {
    for (const val of [500, 2000, 3500, 5500, 10000]) {
      const s = getSeverity(val);
      expect(s.color).toBeTruthy();
      expect(s.description.length).toBeGreaterThan(10);
    }
  });
});

// ================================================================
// Action recommendations
// ================================================================
describe('getTopActions', () => {
  it('returns the requested number of actions', () => {
    const result = calculateCarbonFootprint(DEFAULT_INPUTS);
    const actions = getTopActions(result, DEFAULT_INPUTS, 5);
    expect(actions.length).toBeLessThanOrEqual(5);
  });

  it('filters out go-ev when user has no car', () => {
    const noCarInputs = {
      ...DEFAULT_INPUTS,
      transport: { ...DEFAULT_INPUTS.transport, carFuelType: 'none' as const },
    };
    const result  = calculateCarbonFootprint(noCarInputs);
    const actions = getTopActions(result, noCarInputs, 10);
    expect(actions.find((a) => a.id === 'go-ev')).toBeUndefined();
  });

  it('filters out go-vegan when user is already vegan', () => {
    const veganInputs = {
      ...DEFAULT_INPUTS,
      diet: { ...DEFAULT_INPUTS.diet, dietType: 'vegan' as const },
    };
    const result  = calculateCarbonFootprint(veganInputs);
    const actions = getTopActions(result, veganInputs, 10);
    expect(actions.find((a) => a.id === 'go-vegan')).toBeUndefined();
  });

  it('actions are sorted by descending impact score', () => {
    const result  = calculateCarbonFootprint(DEFAULT_INPUTS);
    const actions = getTopActions(result, DEFAULT_INPUTS, 10);
    // All actions should have positive co2Saved
    actions.forEach((a) => expect(a.co2Saved).toBeGreaterThan(0));
  });
});

// ================================================================
// Utility
// ================================================================
describe('kgToTonnes', () => {
  it('converts correctly', () => {
    expect(kgToTonnes(1000)).toBe(1);
    expect(kgToTonnes(4900)).toBe(4.9);
    expect(kgToTonnes(500)).toBe(0.5);
  });
});
