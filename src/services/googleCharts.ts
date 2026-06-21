// ================================================================
// googleCharts.ts — Google Charts loader and chart config helpers
// ================================================================

let chartsLoaded  = false;
let loadPromise: Promise<void> | null = null;

/** Load Google Charts once and cache the promise */
export function loadGoogleCharts(): Promise<void> {
  if (chartsLoaded) return Promise.resolve();
  if (loadPromise) return loadPromise;

  loadPromise = new Promise<void>((resolve, reject) => {
    if (typeof window === 'undefined' || !('google' in window)) {
      reject(new Error('Google Charts script not loaded'));
      return;
    }
    (window as typeof window & { google: GoogleNamespace }).google.charts.load('current', {
      packages: ['corechart', 'bar', 'gauge'],
    });
    (window as typeof window & { google: GoogleNamespace }).google.charts.setOnLoadCallback(() => {
      chartsLoaded = true;
      resolve();
    });
  });

  return loadPromise;
}

// ================================================================
// Shared chart options (dark theme)
// ================================================================
export const DARK_CHART_OPTIONS = {
  backgroundColor:  'transparent',
  chartArea:        { width: '88%', height: '80%' },
  legend:           { textStyle: { color: '#94a3b8', fontSize: 13 } },
  tooltip:          { isHtml: false },
  fontName:         'Inter',
};

export const PIE_COLORS = ['#22d37f', '#00b4d8', '#f97316', '#a855f7'];

/** Donut chart options for category breakdown */
export function getPieChartOptions(title?: string) {
  return {
    ...DARK_CHART_OPTIONS,
    pieHole: 0.5,
    colors:  PIE_COLORS,
    title:   title || '',
    titleTextStyle: { color: '#f0f4ff', fontSize: 14, bold: true },
    sliceVisibilityThreshold: 0.01,
    pieSliceTextStyle: { color: '#fff', fontSize: 12 },
  };
}

/** Line chart options for trend data */
export function getLineChartOptions(unit: string) {
  return {
    ...DARK_CHART_OPTIONS,
    curveType: 'function',
    lineWidth: 3,
    colors: ['#22d37f', '#00b4d8'],
    vAxis: {
      title: `CO₂ (${unit})`,
      titleTextStyle: { color: '#94a3b8' },
      textStyle: { color: '#94a3b8' },
      gridlines: { color: 'rgba(255,255,255,0.05)' },
    },
    hAxis: {
      textStyle: { color: '#94a3b8' },
      gridlines: { color: 'transparent' },
    },
    series: {
      0: { pointSize: 6, pointShape: 'circle' },
    },
  };
}

/** Bar chart options for comparison */
export function getBarChartOptions(unit: string) {
  return {
    ...DARK_CHART_OPTIONS,
    bars: 'horizontal',
    colors: ['#22d37f', '#94a3b8', '#60a5fa', '#f97316', '#a855f7', '#00b4d8'],
    hAxis: {
      title: `kg CO₂e / year`,
      titleTextStyle: { color: '#94a3b8' },
      textStyle: { color: '#94a3b8' },
      gridlines: { color: 'rgba(255,255,255,0.05)' },
    },
    vAxis: {
      textStyle: { color: '#94a3b8' },
    },
  };
}

/** Gauge chart options */
export function getGaugeOptions(max: number) {
  return {
    min:   0,
    max:   max,
    width: 200,
    height: 200,
    yellowFrom:  max * 0.4,
    yellowTo:    max * 0.7,
    redFrom:     max * 0.7,
    redTo:       max,
    majorTicks:  ['0', String(Math.round(max / 2)), String(max)],
    minorTicks:  5,
  };
}

// Type shim for Google namespace
interface GoogleNamespace {
  charts: {
    load: (version: string, options: Record<string, unknown>) => void;
    setOnLoadCallback: (cb: () => void) => void;
  };
}
