/* Bubble Tooltip - Shows on hover */
import type { RiskMapCoin } from '../../api/types';

interface BubbleTooltipProps {
  coin: RiskMapCoin | null;
  x: number;
  y: number;
  visible: boolean;
}

export function BubbleTooltip({ coin, x, y, visible }: BubbleTooltipProps) {
  if (!coin || !visible) return null;
  
  const change24h = coin.percent_change_24h || 0;
  const changeColor = change24h >= 0 ? 'var(--change-positive)' : 'var(--change-negative)';
  const changeSymbol = change24h >= 0 ? '▲' : '▼';
  
  return (
    <div
      style={{
        position: 'fixed',
        left: x + 15,
        top: y - 10,
        background: 'var(--surface-glass)',
        backdropFilter: 'blur(12px)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '12px',
        padding: '12px 16px',
        minWidth: '200px',
        pointerEvents: 'none',
        zIndex: 1000,
        opacity: visible ? 1 : 0,
        transition: 'opacity 180ms ease-out',
        boxShadow: 'var(--shadow-glow-sm)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
        <img
          src={coin.image_url}
          alt={coin.name}
          style={{ width: 28, height: 28, borderRadius: '50%' }}
        />
        <div>
          <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-0)' }}>
            {coin.name}
          </div>
          <div style={{ fontSize: '12px', color: 'var(--text-1)', textTransform: 'uppercase' }}>
            {coin.symbol} · Rank #{coin.market_cap_rank}
          </div>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', fontSize: '13px' }}>
        <div>
          <span style={{ color: 'var(--text-2)' }}>Price: </span>
          <span style={{ color: 'var(--text-0)', fontWeight: 500 }}>
            ${coin.price_usd.toLocaleString(undefined, { maximumFractionDigits: 2 })}
          </span>
        </div>
        <div>
          <span style={{ color: 'var(--text-2)' }}>Risk: </span>
          <span style={{ 
            color: `var(--risk-${coin.risk_level.toLowerCase()})`,
            fontWeight: 600 
          }}>
            {coin.risk_score.toFixed(1)} · {coin.risk_level}
          </span>
        </div>
        <div>
          <span style={{ color: 'var(--text-2)' }}>24h: </span>
          <span style={{ color: changeColor, fontWeight: 500 }}>
            {changeSymbol} {Math.abs(change24h).toFixed(2)}%
          </span>
        </div>
        <div>
          <span style={{ color: 'var(--text-2)' }}>Cap: </span>
          <span style={{ color: 'var(--text-0)', fontWeight: 500 }}>
            ${(coin.market_cap / 1e9).toFixed(1)}B
          </span>
        </div>
      </div>
    </div>
  );
}
