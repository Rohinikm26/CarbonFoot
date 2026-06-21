// ================================================================
// useCarbon.ts — Carbon state management hook (localStorage + Firestore)
// ================================================================
import { useState, useEffect, useCallback } from 'react';
import type { User } from 'firebase/auth';
import {
  calculateCarbonFootprint,
  getTopActions,
  getSeverity,
  DEFAULT_INPUTS,
  type CarbonInputs,
  type CarbonBreakdown,
  type RecommendedAction,
  type ScoreInfo,
} from '../services/carbonCalculator';
import { saveCarbonEntry, getCarbonHistory, type CarbonEntry } from '../services/firebase';

const LS_KEY_INPUTS   = 'carbonfoot_inputs';
const LS_KEY_HISTORY  = 'carbonfoot_history';
const LS_KEY_ACTIONS  = 'carbonfoot_completed_actions';
const LS_KEY_XP       = 'carbonfoot_xp';

export interface CarbonState {
  inputs:            CarbonInputs;
  breakdown:         CarbonBreakdown | null;
  severity:          ScoreInfo | null;
  recommendations:   RecommendedAction[];
  history:           CarbonEntry[];
  completedActions:  Set<string>;
  xp:                number;
  level:             number;
  hasCalculated:     boolean;
  isSaving:          boolean;

  updateInputs:      (partial: Partial<CarbonInputs>) => void;
  calculate:         () => void;
  saveEntry:         (user: User | null) => Promise<void>;
  completeAction:    (actionId: string, xpReward: number) => void;
  resetAll:          () => void;
}

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
  } catch { return fallback; }
}

function saveToStorage(key: string, value: unknown): void {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export function useCarbon(user: User | null): CarbonState {
  const [inputs,           setInputs]           = useState<CarbonInputs>(() => loadFromStorage(LS_KEY_INPUTS, DEFAULT_INPUTS));
  const [breakdown,        setBreakdown]         = useState<CarbonBreakdown | null>(null);
  const [severity,         setSeverity]          = useState<ScoreInfo | null>(null);
  const [recommendations,  setRecommendations]   = useState<RecommendedAction[]>([]);
  const [history,          setHistory]           = useState<CarbonEntry[]>(() => loadFromStorage(LS_KEY_HISTORY, []));
  const [completedActions, setCompletedActions]  = useState<Set<string>>(() => new Set(loadFromStorage<string[]>(LS_KEY_ACTIONS, [])));
  const [xp,               setXP]               = useState<number>(() => loadFromStorage(LS_KEY_XP, 0));
  const [hasCalculated,    setHasCalculated]     = useState(false);
  const [isSaving,         setIsSaving]          = useState(false);

  const level = Math.floor(xp / 200) + 1;

  // Persist inputs to localStorage whenever they change
  useEffect(() => { saveToStorage(LS_KEY_INPUTS, inputs); }, [inputs]);
  useEffect(() => { saveToStorage(LS_KEY_HISTORY, history); }, [history]);
  useEffect(() => { saveToStorage(LS_KEY_ACTIONS, [...completedActions]); }, [completedActions]);
  useEffect(() => { saveToStorage(LS_KEY_XP, xp); }, [xp]);

  // Load Firestore history when user signs in
  useEffect(() => {
    if (!user) return;
    getCarbonHistory(user.uid).then((entries) => {
      if (entries.length > 0) setHistory(entries);
    });
  }, [user]);

  const updateInputs = useCallback((partial: Partial<CarbonInputs>) => {
    setInputs((prev) => ({ ...prev, ...partial }));
  }, []);

  const calculate = useCallback(() => {
    const result = calculateCarbonFootprint(inputs);
    const sev    = getSeverity(result.total);
    const recs   = getTopActions(result, inputs, 6);
    setBreakdown(result);
    setSeverity(sev);
    setRecommendations(recs);
    setHasCalculated(true);
  }, [inputs]);

  const saveEntry = useCallback(async (currentUser: User | null) => {
    if (!breakdown) return;
    setIsSaving(true);
    const today = new Date().toISOString().slice(0, 7); // YYYY-MM
    const entry: CarbonEntry = {
      userId:           currentUser?.uid ?? 'guest',
      date:             today,
      transport:        breakdown.transport,
      home:             breakdown.home,
      diet:             breakdown.diet,
      shopping:         breakdown.shopping,
      total:            breakdown.total,
      completedActions: [...completedActions],
    };

    // Update history locally
    setHistory((prev) => {
      const without = prev.filter((e) => e.date !== today);
      return [entry, ...without].slice(0, 12);
    });

    // Persist to Firestore (if configured)
    if (currentUser) {
      await saveCarbonEntry(entry);
    }
    setIsSaving(false);
  }, [breakdown, completedActions]);

  const completeAction = useCallback((actionId: string, xpReward: number) => {
    setCompletedActions((prev) => {
      if (prev.has(actionId)) return prev;
      const next = new Set(prev);
      next.add(actionId);
      return next;
    });
    setXP((prev) => prev + xpReward);
  }, []);

  const resetAll = useCallback(() => {
    setInputs(DEFAULT_INPUTS);
    setBreakdown(null);
    setSeverity(null);
    setRecommendations([]);
    setHasCalculated(false);
    localStorage.removeItem(LS_KEY_INPUTS);
  }, []);

  return {
    inputs, breakdown, severity, recommendations,
    history, completedActions, xp, level,
    hasCalculated, isSaving,
    updateInputs, calculate, saveEntry,
    completeAction, resetAll,
  };
}
