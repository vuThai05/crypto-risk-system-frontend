/* Left Filter Rail - 260px */
import { useRiskMapStore } from '../../state/useRiskMapStore';
import type { SortMode, Timeframe } from '../../state/useRiskMapStore';

export function FilterRail() {
  const { 
    filters, 
    sortMode, 
    timeframe,
    setTimeframe,
    setSortMode,
    toggleRiskLevel,
    resetFilters 
  } = useRiskMapStore();
  
  const riskCounts = { Low: 25, Medium: 35, High: 30, Extreme: 10 }; // Mock counts
  
  return (
    <aside
      style={{
        width: 'var(--left-rail-width)',
        height: `calc(100vh - var(--command-bar-height) - var(--status-strip-height))`,
        background: 'var(--surface-glass)',
        backdropFilter: 'blur(12px)',
        borderRight: '1px solid var(--border-subtle)',
        padding: 'var(--space-lg)',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-lg)',
      }}
    >
      <h3 style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-0)', margin: 0 }}>
        Filters
      </h3>
      
      {/* Timeframe */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
        <label style={{ fontSize: '13px', color: 'var(--text-1)' }}>Timeframe</label>
        <select
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value as Timeframe)}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
            background: 'rgba(255, 255, 255, 0.05)',
            color: 'var(--text-0)',
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
        </select>
      </div>
      
      {/* Risk Levels with counts */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
        <label style={{ fontSize: '13px', color: 'var(--text-1)' }}>Risk Levels</label>
        {(['Low', 'Medium', 'High', 'Extreme'] as const).map((level) => (
          <label
            key={level}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-sm)',
              padding: '8px',
              borderRadius: '6px',
              cursor: 'pointer',
              transition: 'background 200ms ease',
            }}
          >
            <input
              type="checkbox"
              checked={filters.riskLevels.includes(level)}
              onChange={() => toggleRiskLevel(level)}
              style={{ cursor: 'pointer' }}
            />
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: `var(--risk-${level.toLowerCase()})`,
              }}
            />
            <span style={{ flex: 1, fontSize: '13px', color: 'var(--text-0)' }}>{level}</span>
            <span style={{ fontSize: '12px', color: 'var(--text-2)' }}>
              {riskCounts[level]}
            </span>
          </label>
        ))}
      </div>
      
      {/* Sort Mode */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
        <label style={{ fontSize: '13px', color: 'var(--text-1)' }}>Sort By</label>
        <select
          value={sortMode}
          onChange={(e) => setSortMode(e.target.value as SortMode)}
          style={{
            padding: '10px 12px',
            borderRadius: '8px',
            border: '1px solid var(--border-subtle)',
            background: 'rgba(255, 255, 255, 0.05)',
            color: 'var(--text-0)',
            fontSize: '13px',
            cursor: 'pointer',
          }}
        >
          <option value="rank">Market Cap Rank</option>
          <option value="risk_desc">Risk Score (High-Low)</option>
          <option value="market_cap">Market Cap</option>
        </select>
      </div>
      
      {/* Reset */}
      <button
        onClick={resetFilters}
        style={{
          marginTop: 'auto',
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid var(--border-subtle)',
          background: 'transparent',
          color: 'var(--text-1)',
          fontSize: '13px',
          cursor: 'pointer',
          transition: 'all 200ms ease',
        }}
      >
        Reset All Filters
      </button>
    </aside>
  );
}
