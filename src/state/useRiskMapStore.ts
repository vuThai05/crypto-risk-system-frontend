/* Risk Map Store - Zustand for UI State */
import { create } from 'zustand';
import type { RiskLevel } from '../api/types';

export type SortMode = 'rank' | 'risk_desc' | 'market_cap';
export type Timeframe = '7d' | '30d';

export interface RiskMapFilters {
  query: string;
  rankMin: number;
  rankMax: number;
  riskLevels: RiskLevel[];
  sizeBy: 'market_cap' | 'risk_score';
  colorBy: 'risk_level' | 'percent_change_24h';
}

export interface RiskMapUiState {
  filters: RiskMapFilters;
  selectedCoinId: string | null;
  isInsightRailOpen: boolean;
  isFilterRailOpen: boolean;
  timeframe: Timeframe;
  sortMode: SortMode;
}

interface RiskMapStore extends RiskMapUiState {
  // Filter actions
  setQuery: (query: string) => void;
  setRankRange: (min: number, max: number) => void;
  toggleRiskLevel: (level: RiskLevel) => void;
  setRiskLevels: (levels: RiskLevel[]) => void;
  setSizeBy: (by: 'market_cap' | 'risk_score') => void;
  setColorBy: (by: 'risk_level' | 'percent_change_24h') => void;
  setSortMode: (mode: SortMode) => void;
  setTimeframe: (tf: Timeframe) => void;
  resetFilters: () => void;
  
  // UI actions
  selectCoin: (coinId: string | null) => void;
  toggleInsightRail: () => void;
  toggleFilterRail: () => void;
}

const defaultFilters: RiskMapFilters = {
  query: '',
  rankMin: 1,
  rankMax: 100,
  riskLevels: ['Low', 'Medium', 'High', 'Extreme'],
  sizeBy: 'market_cap',
  colorBy: 'risk_level',
};

export const useRiskMapStore = create<RiskMapStore>((set) => ({
  filters: defaultFilters,
  selectedCoinId: null,
  isInsightRailOpen: true,
  isFilterRailOpen: true,
  timeframe: '7d',
  sortMode: 'rank',
  
  setQuery: (query) => set((state) => ({
    filters: { ...state.filters, query }
  })),
  
  setRankRange: (min, max) => set((state) => ({
    filters: { ...state.filters, rankMin: min, rankMax: max }
  })),
  
  toggleRiskLevel: (level) => set((state) => {
    const levels = state.filters.riskLevels;
    const newLevels = levels.includes(level)
      ? levels.filter((l) => l !== level)
      : [...levels, level];
    return { filters: { ...state.filters, riskLevels: newLevels } };
  }),
  
  setRiskLevels: (levels) => set((state) => ({
    filters: { ...state.filters, riskLevels: levels }
  })),
  
  setSizeBy: (by) => set((state) => ({
    filters: { ...state.filters, sizeBy: by }
  })),
  
  setColorBy: (by) => set((state) => ({
    filters: { ...state.filters, colorBy: by }
  })),
  
  setSortMode: (mode) => set({ sortMode: mode }),
  
  setTimeframe: (tf) => set({ timeframe: tf }),
  
  resetFilters: () => set(() => ({
    filters: defaultFilters,
    sortMode: 'rank',
  })),
  
  selectCoin: (coinId) => set({ selectedCoinId: coinId }),
  
  toggleInsightRail: () => set((state) => ({
    isInsightRailOpen: !state.isInsightRailOpen
  })),
  
  toggleFilterRail: () => set((state) => ({
    isFilterRailOpen: !state.isFilterRailOpen
  })),
}));
