// ================================================================
// TrendChart.tsx — Google Line Chart for monthly history
// ================================================================
import React, { useEffect, useRef } from 'react';
import type { CarbonEntry } from '../../services/carbonCalculator';
import { loadGoogleCharts, getLineChartOptions } from '../../services/googleCharts';

interface Props {
  history: CarbonEntry[];
}

const TrendChart: React.FC<Props> = ({ history }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadGoogleCharts().then(() => {
      if (!chartRef.current || history.length < 2) return;
      const g = (window as typeof window & { google: GoogleNamespace }).google;

      const sorted = [...history].sort((a, b) => a.date.localeCompare(b.date));
      const rows: (string | number)[][] = sorted.map((e) => [e.date, e.total, 4900]);
      const data = g.visualization.arrayToDataTable([
        ['Month', 'Your CO₂ (kg)', 'Global Avg (kg)'],
        ...rows,
      ]);

      const options = {
        ...getLineChartOptions('kg'),
        series: {
          0: { color: '#22d37f', lineWidth: 3, pointSize: 6 },
          1: { color: '#475569', lineWidth: 2, lineDashStyle: [6, 4], pointSize: 0 },
        },
        legend: { position: 'bottom', textStyle: { color: '#94a3b8' } },
      };

      const chart = new g.visualization.LineChart(chartRef.current);
      chart.draw(data, options);
    }).catch(() => {});
  }, [history]);

  if (history.length < 2) return null;

  return (
    <div
      ref={chartRef}
      id="trend-chart"
      className="chart-container"
      style={{ minHeight: '300px' }}
      role="img"
      aria-label="Line chart showing monthly carbon footprint trend"
    />
  );
};

export default TrendChart;

interface GoogleNamespace {
  visualization: {
    arrayToDataTable: (data: (string | number)[][]) => unknown;
    LineChart: new (el: HTMLElement) => { draw: (data: unknown, opts: unknown) => void };
  };
}
