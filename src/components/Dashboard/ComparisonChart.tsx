// ================================================================
// ComparisonChart.tsx — Google Bar Chart for global comparison
// ================================================================
import React, { useEffect, useRef } from 'react';
import { loadGoogleCharts, getBarChartOptions } from '../../services/googleCharts';
import { getComparisonData } from '../../services/carbonCalculator';

interface Props {
  userTotal: number;
}

const ComparisonChart: React.FC<Props> = ({ userTotal }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadGoogleCharts().then(() => {
      if (!chartRef.current) return;
      const g = (window as typeof window & { google: GoogleNamespace }).google;

      const comparisons = getComparisonData(userTotal);
      const rows: (string | number)[][] = comparisons.map((c) => [c.label, c.value]);

      const data = g.visualization.arrayToDataTable([
        ['Country / Target', 'kg CO₂e / year', { role: 'style' }],
        ...comparisons.map((c) => [c.label, c.value, `color: ${c.color}`]),
      ]);

      const options = {
        ...getBarChartOptions('kg'),
        legend: { position: 'none' },
        hAxis: {
          textStyle: { color: '#94a3b8', fontSize: 12 },
          gridlines: { color: 'rgba(255,255,255,0.05)' },
        },
        vAxis: { textStyle: { color: '#f0f4ff', fontSize: 12 } },
        chartArea: { width: '65%', height: '85%' },
        annotations: { textStyle: { color: '#f0f4ff', fontSize: 11 } },
      };

      const chart = new g.visualization.BarChart(chartRef.current);
      chart.draw(data, options);
    }).catch(() => {});
  }, [userTotal]);

  return (
    <div
      ref={chartRef}
      id="comparison-chart"
      className="chart-container"
      role="img"
      aria-label="Bar chart comparing your carbon footprint to global benchmarks"
    />
  );
};

export default ComparisonChart;

interface GoogleNamespace {
  visualization: {
    arrayToDataTable: (data: (string | number | object)[][]) => unknown;
    BarChart: new (el: HTMLElement) => { draw: (data: unknown, opts: unknown) => void };
  };
}
