// ================================================================
// tests/setup.ts — Vitest global test setup
// ================================================================
import '@testing-library/jest-dom';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem:    (key: string) => store[key] ?? null,
    setItem:    (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear:      () => { store = {}; },
  };
})();

Object.defineProperty(window, 'localStorage', { value: localStorageMock });

// Mock Google Charts (not loaded in test env)
Object.defineProperty(window, 'google', {
  value: {
    charts: {
      load: vi.fn(),
      setOnLoadCallback: vi.fn(),
    },
    visualization: {
      arrayToDataTable: vi.fn(() => ({})),
      PieChart: vi.fn(() => ({ draw: vi.fn() })),
      LineChart: vi.fn(() => ({ draw: vi.fn() })),
      BarChart: vi.fn(() => ({ draw: vi.fn() })),
    },
  },
  writable: true,
});
