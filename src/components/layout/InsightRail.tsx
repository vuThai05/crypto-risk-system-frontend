/* Right Insight Rail - 340px */
import type { RiskMapCoin, FreshnessStatus } from '../../api/types';

interface InsightRailProps {
  coins: RiskMapCoin[];
  freshness: { is_stale: boolean; status: FreshnessStatus } | null;
  lastUpdated: string | null;
}

export function InsightRail({ coins, freshness, lastUpdated }: InsightRailProps) {
  // Get top 5 extreme risk coins
  const extremeCoins = coins
    .filter((c) => c.risk_level === 'Extreme')
    .sort((a, b) => b.risk_score - a.risk_score)
    .slice(0, 5);
  
  // Get high risk count
  const highRiskCount = coins.filter((c) => c.risk_level === 'High').length;
  const extremeRiskCount = extremeCoins.length;
  
  // Calculate avg risk score
  const avgRisk = coins.length > 0
    ? coins.reduce((sum, c) => sum + c.risk_score, 0) / coins.length
    : 0;
  
  // Determine risk state
  const getRiskState = () => {
    if (avgRisk < 30) return { label: 'Calm', color: '#10B981' };
    if (avgRisk < 50) return { label: 'Choppy', color: '#F59E0B' };
    if (avgRisk < 70) return { label: 'Stress', color: '#F97316' };
    return { label: 'Panic', color: '#EF4444' };
  };
  
  const riskState = getRiskState();
  const freshnessStatus = freshness?.status || 'unknown';
  const isStale = freshness?.is_stale ?? true;
  
  return (
    <aside
      style={{
        width: 'var(--right-rail-width)',
        height: `calc(100vh - var(--command-bar-height) - var(--status-strip-height))`,
        background: 'var(--surface-glass)',
        backdropFilter: 'blur(12px)',
        borderLeft: '1px solid var(--border-subtle)',
        padding: 'var(--space-lg)',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-lg)',
      }}
    >
      {/* Market Weather Card */}
      <div
        style={{
          padding: 'var(--space-lg)',
          borderRadius: '12px',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid var(--border-subtle)',
        }}
      >
        <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '8px' }}>
          Market Weather
        </div>
        <div
          style={{
            fontSize: '28px',
            fontWeight: 700,
            color: riskState.color,
            fontFamily: 'var(--font-display)',
            textTransform: 'uppercase',
            letterSpacing: '2px',
          }}
        >
          {riskState.label}
        </div>
        <div style={{ marginTop: '16px', display: 'flex', gap: 'var(--space-lg)' }}>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>Avg Risk</div>
            <div style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-0)' }}>
              {avgRisk.toFixed(1)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>High/Extreme</div>
            <div style={{ fontSize: '20px', fontWeight: 600, color: 'var(--risk-high)' }}>
              {highRiskCount}/{extremeRiskCount}
            </div>
          </div>
        </div>
      </div>
      
      {/* Top 5 Extreme Assets */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
        <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-0)', margin: 0 }}>
          Top 5 Extreme Risk
        </h4>
        {extremeCoins.length === 0 ? (
          <div style={{ fontSize: '13px', color: 'var(--text-2)', padding: 'var(--space-md)' }}>
            No extreme risk assets detected
          </div>
        ) : (
          extremeCoins.map((coin) => (
            <div
              key={coin.coin_id}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-sm)',
                padding: '10px',
                borderRadius: '8px',
                background: 'rgba(239, 68, 68, 0.1)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
                cursor: 'pointer',
                transition: 'all 200ms ease',
              }}
            >
              <img
                src={coin.image_url}
                alt={coin.name}
                style={{ width: 28, height: 28, borderRadius: '50%' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-0)' }}>
                  {coin.symbol.toUpperCase()}
                </div>
                <div style={{ fontSize: '11px', color: 'var(--text-2)' }}>{coin.name}</div>
              </div>
              <div
                style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  background: 'var(--risk-extreme)',
                  color: 'white',
                  fontSize: '12px',
                  fontWeight: 600,
                }}
              >
                {coin.risk_score.toFixed(1)}
              </div>
            </div>
          ))
        )}
      </div>
      
      {/* Data Freshness */}
      <div
        style={{
          padding: 'var(--space-md)',
          borderRadius: '8px',
          background: isStale ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          border: `1px solid ${isStale ? 'rgba(239, 68, 68, 0.3)' : 'rgba(16, 185, 129, 0.3)'}`,
        }}
      >
        <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '6px' }}>
          Data Status
        </div>
        <div
          style={{
            fontSize: '14px',
            fontWeight: 600,
            color: isStale ? 'var(--status-stale)' : 'var(--status-fresh)',
            textTransform: 'capitalize',
          }}
        >
          {freshnessStatus}
        </div>
        {lastUpdated && (
          <div style={{ fontSize: '12px', color: 'var(--text-2)', marginTop: '4px' }}>
            Last updated: {new Date(lastUpdated).toLocaleTimeString()}
          </div>
        )}
      </div>
      
      {/* Insight Snippet */}
      <div style={{ padding: 'var(--space-md)', borderRadius: '8px', background: 'rgba(109, 40, 217, 0.1)' }}>
        <div style={{ fontSize: '12px', color: 'var(--text-2)', marginBottom: '8px' }}>
          Market Insight
        </div>
        <p style={{ fontSize: '13px', color: 'var(--text-0)', lineHeight: 1.5, margin: 0 }}>
          {extremeRiskCount > 0
            ? `${extremeRiskCount} asset${extremeRiskCount > 1 ? 's' : ''} in Extreme risk requires immediate attention. Market breadth suggests ${highRiskCount > 20 ? 'broad' : 'concentrated'} stress.`
            : 'Market showing relative stability. Monitor for volatility spikes.'}
        </p>
      </div>
    </aside>
  );
}
