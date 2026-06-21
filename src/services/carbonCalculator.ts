// ================================================================
// carbonCalculator.ts — Pure carbon emission calculation engine
// Sources: IEA 2023, IPCC AR6, OurWorldInData
// All output in kg CO₂e per year unless noted
// ================================================================

// ================================================================
// Types
// ================================================================
export interface TransportInputs {
  /** km driven per week */
  carKmPerWeek: number;
  /** Vehicle fuel type */
  carFuelType: 'none' | 'petrol' | 'diesel' | 'hybrid' | 'electric';
  /** Number of short-haul flights per year (< 3h) */
  shortFlightsPerYear: number;
  /** Number of long-haul flights per year (≥ 3h) */
  longFlightsPerYear: number;
  /** Public transport usage frequency */
  publicTransit: 'never' | 'occasionally' | 'regularly' | 'always';
}

export interface HomeInputs {
  /** Number of people in household */
  householdSize: number;
  /** Monthly electricity consumption in kWh */
  electricityKwhPerMonth: number;
  /** Primary heating source */
  heatingType: 'gas' | 'oil' | 'electric' | 'heat_pump' | 'wood' | 'district';
  /** Percentage of electricity from renewables (0-100) */
  renewablePercent: number;
  /** Home insulation quality */
  insulation: 'poor' | 'average' | 'good' | 'excellent';
}

export interface DietInputs {
  /** Diet category */
  dietType: 'vegan' | 'vegetarian' | 'pescatarian' | 'flexitarian' | 'omnivore' | 'high_meat';
  /** Percentage of locally sourced / seasonal food */
  localFoodPercent: number;
  /** Food waste level */
  foodWaste: 'none' | 'low' | 'medium' | 'high';
}

export interface ShoppingInputs {
  /** Estimated monthly spend on new goods (USD) */
  monthlySpend: number;
  /** Percentage of purchases that are second-hand */
  secondHandPercent: number;
  /** Electronics upgrade cycle in years */
  electronicsUpgradeCycle: number;
  /** Flights-related emissions already in transport, skip here */
  streamingHoursPerDay: number;
}

export interface CarbonInputs {
  transport: TransportInputs;
  home: HomeInputs;
  diet: DietInputs;
  shopping: ShoppingInputs;
}

export interface CarbonBreakdown {
  transport: number;
  home: number;
  diet: number;
  shopping: number;
  total: number;
}

// ================================================================
// Emission factors
// ================================================================
const EF = {
  // kg CO₂ per km
  car: {
    none:     0,
    petrol:   0.21,
    diesel:   0.17,
    hybrid:   0.11,
    electric: 0.053,
  },
  // kg CO₂ per flight (average seat)
  flight: {
    short: 130,   // e.g. London-Paris
    long:  850,   // e.g. London-New York
  },
  // Public transit reduction factor
  transitReduction: {
    never:        1.0,
    occasionally: 0.92,
    regularly:    0.82,
    always:       0.70,
  },
  // kg CO₂ per kWh of electricity
  electricity: {
    gridKgPerKwh: 0.233,    // global average
  },
  // kg CO₂ per year for heating (per person)
  heating: {
    gas:        1200,
    oil:        1500,
    electric:   900,
    heat_pump:  300,
    wood:       200,
    district:   500,
  },
  // Insulation modifier (multiplier)
  insulation: {
    poor:      1.4,
    average:   1.0,
    good:      0.75,
    excellent: 0.55,
  },
  // Diet annual kg CO₂
  diet: {
    vegan:       1500,
    vegetarian:  1700,
    pescatarian: 1900,
    flexitarian: 2100,
    omnivore:    2500,
    high_meat:   3300,
  },
  // Food waste multiplier
  foodWaste: {
    none:   0.90,
    low:    0.95,
    medium: 1.05,
    high:   1.20,
  },
  // kg CO₂ per $ spent on goods
  shoppingKgPerDollar: 0.5,
  // kg CO₂ per year for electronics (amortised)
  electronicsBase: 300,
  // kg CO₂ per hour of streaming per day (annual)
  streamingKgPerHourDay: 20,
};

// ================================================================
// Calculator functions
// ================================================================

/** Calculate transport emissions in kg CO₂e/year */
export function calcTransport(inputs: TransportInputs): number {
  const weeklyCarKm  = inputs.carKmPerWeek * EF.car[inputs.carFuelType];
  const annualCar    = weeklyCarKm * 52;
  const flightShort  = inputs.shortFlightsPerYear * EF.flight.short;
  const flightLong   = inputs.longFlightsPerYear  * EF.flight.long;
  const transitMult  = EF.transitReduction[inputs.publicTransit];
  return Math.round((annualCar + flightShort + flightLong) * transitMult);
}

/** Calculate home energy emissions in kg CO₂e/year */
export function calcHome(inputs: HomeInputs): number {
  const gridFactor   = inputs.electricityKwhPerMonth * EF.electricity.gridKgPerKwh * 12;
  const renewFactor  = 1 - (inputs.renewablePercent / 100) * 0.9;
  const electricityEmissions = gridFactor * renewFactor;

  const heatingBase  = EF.heating[inputs.heatingType];
  const insulMult    = EF.insulation[inputs.insulation];
  const heatingEmissions = (heatingBase * insulMult);

  const total = (electricityEmissions + heatingEmissions) / Math.max(inputs.householdSize, 1);
  return Math.round(total);
}

/** Calculate diet emissions in kg CO₂e/year */
export function calcDiet(inputs: DietInputs): number {
  const base      = EF.diet[inputs.dietType];
  const localMult = 1 - (inputs.localFoodPercent / 100) * 0.15;
  const wasteMult = EF.foodWaste[inputs.foodWaste];
  return Math.round(base * localMult * wasteMult);
}

/** Calculate shopping & lifestyle emissions in kg CO₂e/year */
export function calcShopping(inputs: ShoppingInputs): number {
  const goodsEmissions = inputs.monthlySpend * 12 * EF.shoppingKgPerDollar *
    (1 - (inputs.secondHandPercent / 100) * 0.7);
  const electronicsEmissions = EF.electronicsBase / Math.max(inputs.electronicsUpgradeCycle, 1);
  const streamingEmissions   = inputs.streamingHoursPerDay * EF.streamingKgPerHourDay;
  return Math.round(goodsEmissions + electronicsEmissions + streamingEmissions);
}

/** Full breakdown calculation */
export function calculateCarbonFootprint(inputs: CarbonInputs): CarbonBreakdown {
  const transport = calcTransport(inputs.transport);
  const home      = calcHome(inputs.home);
  const diet      = calcDiet(inputs.diet);
  const shopping  = calcShopping(inputs.shopping);
  return {
    transport,
    home,
    diet,
    shopping,
    total: transport + home + diet + shopping,
  };
}

// ================================================================
// Scoring & grading
// ================================================================
export type SeverityLevel = 'excellent' | 'good' | 'moderate' | 'high' | 'critical';

export interface ScoreInfo {
  level:       SeverityLevel;
  label:       string;
  color:       string;
  description: string;
  percentile:  number;   // how much lower than global average (%)
}

export const GLOBAL_AVG_KG = 4900; // kg CO₂e/year per capita (World Bank 2023)

export function getSeverity(totalKg: number): ScoreInfo {
  const pct = ((GLOBAL_AVG_KG - totalKg) / GLOBAL_AVG_KG) * 100;

  if (totalKg < 1000) {
    return { level: 'excellent', label: 'Excellent', color: '#22d37f', description: 'Your footprint is remarkably low. You\'re a climate leader!', percentile: Math.round(pct) };
  } else if (totalKg < 2500) {
    return { level: 'good', label: 'Good', color: '#00b4d8', description: 'Your footprint is well below average. Keep it up!', percentile: Math.round(pct) };
  } else if (totalKg < 4500) {
    return { level: 'moderate', label: 'Moderate', color: '#a8e063', description: 'Your footprint is around the global average. There\'s room to improve.', percentile: Math.round(Math.max(0, pct)) };
  } else if (totalKg < 7000) {
    return { level: 'high', label: 'High', color: '#f97316', description: 'Your footprint is above average. Small changes can make a big difference.', percentile: Math.round(Math.max(0, pct)) };
  } else {
    return { level: 'critical', label: 'Critical', color: '#ef4444', description: 'Your footprint is significantly above average. Let\'s work on reducing it.', percentile: Math.round(Math.max(0, pct)) };
  }
}

// ================================================================
// Action recommendations
// ================================================================
export interface RecommendedAction {
  id:           string;
  category:     'transport' | 'home' | 'diet' | 'shopping';
  title:        string;
  description:  string;
  co2Saved:     number;   // kg CO₂ saved per year
  difficulty:   'easy' | 'medium' | 'hard';
  icon:         string;
  xpReward:     number;
}

const ALL_ACTIONS: RecommendedAction[] = [
  { id: 'go-ev', category: 'transport', title: 'Switch to an Electric Vehicle', description: 'Replace your petrol/diesel car with an EV and cut driving emissions by ~75%.', co2Saved: 1400, difficulty: 'hard', icon: '⚡', xpReward: 80 },
  { id: 'public-transit', category: 'transport', title: 'Use Public Transit Daily', description: 'Commute by bus or train instead of driving — saves 2.4 tonnes per year.', co2Saved: 1200, difficulty: 'medium', icon: '🚌', xpReward: 60 },
  { id: 'no-flights', category: 'transport', title: 'Skip One Long-Haul Flight', description: 'One round-trip transatlantic flight can exceed a full year of driving.', co2Saved: 1700, difficulty: 'hard', icon: '✈️', xpReward: 90 },
  { id: 'cycle-walk', category: 'transport', title: 'Cycle or Walk Short Trips', description: 'Replace car trips under 5 km with cycling or walking.', co2Saved: 300, difficulty: 'easy', icon: '🚴', xpReward: 30 },
  { id: 'switch-renewable', category: 'home', title: 'Switch to Renewable Energy', description: 'Change to a 100% renewable electricity tariff for your home.', co2Saved: 1100, difficulty: 'easy', icon: '☀️', xpReward: 50 },
  { id: 'insulate-home', category: 'home', title: 'Improve Home Insulation', description: 'Better insulation cuts heating needs by up to 40%.', co2Saved: 600, difficulty: 'hard', icon: '🏠', xpReward: 70 },
  { id: 'heat-pump', category: 'home', title: 'Install a Heat Pump', description: 'Replace gas boiler with an air-source heat pump — 3× more efficient.', co2Saved: 900, difficulty: 'hard', icon: '🌡️', xpReward: 80 },
  { id: 'led-lighting', category: 'home', title: 'Switch All Bulbs to LED', description: 'LED bulbs use 75% less energy than incandescents.', co2Saved: 150, difficulty: 'easy', icon: '💡', xpReward: 20 },
  { id: 'reduce-heat-1c', category: 'home', title: 'Reduce Thermostat by 1°C', description: 'Lowering heating by just 1°C saves up to 10% on bills and emissions.', co2Saved: 120, difficulty: 'easy', icon: '🌡️', xpReward: 15 },
  { id: 'go-vegan', category: 'diet', title: 'Try a Plant-Based Diet', description: 'Going vegan saves ~1.5 tonnes of CO₂e per year vs. a meat-heavy diet.', co2Saved: 1500, difficulty: 'hard', icon: '🥦', xpReward: 90 },
  { id: 'meatless-monday', category: 'diet', title: 'One Meat-Free Day Per Week', description: 'Even one day makes a significant impact — saves ~300 kg CO₂/year.', co2Saved: 300, difficulty: 'easy', icon: '🥗', xpReward: 25 },
  { id: 'local-seasonal', category: 'diet', title: 'Eat Local & Seasonal', description: 'Locally grown, seasonal food has far fewer food miles and refrigeration needs.', co2Saved: 200, difficulty: 'medium', icon: '🌱', xpReward: 30 },
  { id: 'reduce-food-waste', category: 'diet', title: 'Halve Your Food Waste', description: 'Food waste accounts for ~8% of global emissions. Plan meals and compost.', co2Saved: 250, difficulty: 'medium', icon: '♻️', xpReward: 30 },
  { id: 'buy-secondhand', category: 'shopping', title: 'Buy Second-Hand First', description: 'Buying refurbished or pre-owned items cuts manufacturing emissions by ~70%.', co2Saved: 400, difficulty: 'easy', icon: '🛒', xpReward: 35 },
  { id: 'keep-devices-longer', category: 'shopping', title: 'Keep Devices 2× Longer', description: 'Extending phone and laptop life from 2 to 4 years halves electronics emissions.', co2Saved: 150, difficulty: 'easy', icon: '📱', xpReward: 20 },
  { id: 'reduce-streaming', category: 'shopping', title: 'Reduce Streaming by 1 Hour/Day', description: 'Streaming uses significant data centre and device energy.', co2Saved: 20, difficulty: 'easy', icon: '📺', xpReward: 10 },
];

/** Return the top N actions sorted by CO₂ impact */
export function getTopActions(
  breakdown: CarbonBreakdown,
  inputs:    CarbonInputs,
  limit = 5
): RecommendedAction[] {
  const relevant = ALL_ACTIONS.filter((a) => {
    if (a.id === 'go-ev' && inputs.transport.carFuelType === 'none') return false;
    if (a.id === 'go-ev' && inputs.transport.carFuelType === 'electric') return false;
    if (a.id === 'go-vegan' && inputs.diet.dietType === 'vegan') return false;
    if (a.id === 'no-flights' && inputs.transport.shortFlightsPerYear + inputs.transport.longFlightsPerYear === 0) return false;
    return true;
  });

  // Weight by the category's proportion of total footprint
  const weights: Record<string, number> = {
    transport: breakdown.transport / breakdown.total,
    home:      breakdown.home      / breakdown.total,
    diet:      breakdown.diet      / breakdown.total,
    shopping:  breakdown.shopping  / breakdown.total,
  };

  const scored = relevant.map((a) => ({
    ...a,
    score: a.co2Saved * (weights[a.category] || 1),
  }));

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ score: _s, ...rest }) => rest);
}

// ================================================================
// Comparison data
// ================================================================
export interface ComparisonData {
  label:  string;
  value:  number;
  color:  string;
}

export function getComparisonData(userTotal: number): ComparisonData[] {
  return [
    { label: 'You',         value: userTotal,  color: '#22d37f' },
    { label: 'Global Avg',  value: 4900,       color: '#94a3b8' },
    { label: 'EU Average',  value: 7600,       color: '#60a5fa' },
    { label: 'US Average',  value: 14800,      color: '#f97316' },
    { label: 'Target 2030', value: 2500,       color: '#a855f7' },
    { label: 'Target 2050', value: 600,        color: '#00b4d8' },
  ];
}

// ================================================================
// Default inputs
// ================================================================
export const DEFAULT_INPUTS: CarbonInputs = {
  transport: {
    carKmPerWeek:        150,
    carFuelType:         'petrol',
    shortFlightsPerYear: 2,
    longFlightsPerYear:  1,
    publicTransit:       'occasionally',
  },
  home: {
    householdSize:           2,
    electricityKwhPerMonth:  300,
    heatingType:             'gas',
    renewablePercent:        10,
    insulation:              'average',
  },
  diet: {
    dietType:        'omnivore',
    localFoodPercent: 20,
    foodWaste:        'medium',
  },
  shopping: {
    monthlySpend:            200,
    secondHandPercent:       10,
    electronicsUpgradeCycle: 3,
    streamingHoursPerDay:    3,
  },
};

// ================================================================
// Unit conversion
// ================================================================
export const kgToTonnes = (kg: number): number => +(kg / 1000).toFixed(2);

