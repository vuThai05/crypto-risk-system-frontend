/* Top Command Bar - 64px fixed */
import { useState } from 'react';
import { useRiskMapStore } from '../../state/useRiskMapStore';
import type { RiskLevel } from '../../api/types';

const riskLevels: RiskLevel[] = ['Low', 'Medium', 'High', 'Extreme'];

export function CommandBar() {
  const { 
    filters, 
    setQuery, 
    setRankRange, 
    toggleRiskLevel, 
    resetFilters 
  } = useRiskMapStore();
  
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const handleRefresh = () => {
    setIsRefreshing(true);
    // Trigger refetch via React Query
    setTimeout(() => setIsRefreshing(false), 1000);
  };
  
  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        height: 'var(--command-bar-height)',
        background: 'var(--surface-glass)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        padding: '0 var(--space-lg)',
        gap: 'var(--space-md)',
        zIndex: 100,
      }}
    >
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: '10px',
            background: 'var(--accent-gradient)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '18px',
          }}
        >
          R
        </div>
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '18px',
            fontWeight: 600,
            color: 'var(--text-0)',
          }}
        >
          Risk Cockpit
        </span>
      </div>
      
      {/* Search */}
      <div style={{ flex: 1, maxWidth: '320px' }}>
        <input
          type="text"
          placeholder="Find asset..."
          value={filters.query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '10px 14px',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
            background: 'rgba(255, 255, 255, 0.05)',
            color: 'var(--text-0)',
            fontSize: '14px',
            outline: 'none',
            transition: 'border-color 200ms ease',
          }}
        />
      </div>
      
      {/* Rank Filter */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
        <span style={{ fontSize: '13px', color: 'var(--text-1)' }}>Rank</span>
        <input
          type="number"
          min={1}
          max={100}
          value={filters.rankMin}
          onChange={(e) => setRankRange(parseInt(e.target.value) || 1, filters.rankMax)}
          style={{
            width: '50px',
            padding: '6px 10px',
            borderRadius: '6px',
            border: '1px solid var(--border-subtle)',
            background: 'rgba(255, 255, 255, 0.05)',
            color: 'var(--text-0)',
            fontSize: '13px',
          }}
        />
        <span style={{ color: 'var(--text-2)' }}>to</span>
        <input
          type="number"
          min={1}
          max={100}
          value={filters.rankMax}
          onChange={(e) => setRankRange(filters.rankMin, parseInt(e.target.value) || 100)}
          style={{
            width: '50px',
            padding: '6px 10px',
            borderRadius: '6px',
            border: '1px solid var(--border-subtle)',
            background: 'rgba(255, 255, 255, 0.05)',
            color: 'var(--text-0)',
            fontSize: '13px',
          }}
        />
      </div>
      
      {/* Risk Level Toggles */}
      <div style={{ display: 'flex', gap: 'var(--space-xs)' }}>
        {riskLevels.map((level) => (
          <button
            key={level}
            onClick={() => toggleRiskLevel(level)}
            style={{
              padding: '6px 12px',
              borderRadius: '6px',
              border: 'none',
              background: filters.riskLevels.includes(level)
                ? `var(--risk-${level.toLowerCase()})`
                : 'rgba(255, 255, 255, 0.05)',
              color: filters.riskLevels.includes(level) ? 'white' : 'var(--text-1)',
              fontSize: '12px',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 200ms ease',
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
            }}
          >
            {level.slice(0, 1)}
          </button>
        ))}
      </div>
      
      {/* Refresh */}
      <button
        onClick={handleRefresh}
        style={{
          padding: '10px',
          borderRadius: '8px',
          border: 'none',
          background: 'rgba(255, 255, 255, 0.05)',
          color: 'var(--text-0)',
          cursor: 'pointer',
          transition: 'all 200ms ease',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <RefreshIcon spinning={isRefreshing} />
      </button>
      
      {/* Reset */}
      <button
        onClick={resetFilters}
        style={{
          padding: '8px 14px',
          borderRadius: '8px',
          border: '1px solid var(--border-subtle)',
          background: 'transparent',
          color: 'var(--text-1)',
          fontSize: '13px',
          cursor: 'pointer',
          transition: 'all 200ms ease',
        }}
      >
        Reset
      </button>
    </header>
  );
}

function RefreshIcon({ spinning }: { spinning: boolean }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      style={{
        animation: spinning ? 'spin 1s linear infinite' : undefined,
      }}
    >
      <polyline points="23 4 23 10 17 10" />
      <polyline points="1 20 1 14 7 14" />
      <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
    </svg>
  );
}
