// ================================================================
// CategoryChart.tsx — Google Donut Chart for category breakdown
// ================================================================
import React, { useEffect, useRef } from 'react';
import type { CarbonBreakdown } from '../../services/carbonCalculator';
import { loadGoogleCharts, getPieChartOptions } from '../../services/googleCharts';

interface Props {
  breakdown: CarbonBreakdown;
}

const CategoryChart: React.FC<Props> = ({ breakdown }) => {
  const chartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadGoogleCharts().then(() => {
      if (!chartRef.current) return;
      const g = (window as typeof window & { google: GoogleNamespace }).google;
      const data = g.visualization.arrayToDataTable([
        ['Category', 'kg CO₂e'],
        ['Transport 🚗', breakdown.transport],
        ['Home 🏠',      breakdown.home],
        ['Diet 🥗',      breakdown.diet],
        ['Shopping 🛒',  breakdown.shopping],
      ]);
      const options = getPieChartOptions();
      const chart   = new g.visualization.PieChart(chartRef.current);
      chart.draw(data, options);
    }).catch(() => {});
  }, [breakdown]);

  return (
    <div
      ref={chartRef}
      id="category-chart"
      className="chart-container"
      role="img"
      aria-label="Donut chart showing carbon footprint breakdown by category"
    />
  );
};

export default CategoryChart;

interface GoogleNamespace {
  visualization: {
    arrayToDataTable: (data: (string | number)[][]) => unknown;
    PieChart: new (el: HTMLElement) => { draw: (data: unknown, opts: unknown) => void };
  };
}
