/* Risk Map Page - Main Experience */
import { useState, useEffect, useCallback, useMemo } from 'react';
import { CommandBar } from '../components/layout/CommandBar';
import { FilterRail } from '../components/layout/FilterRail';
import { InsightRail } from '../components/layout/InsightRail';
import { StatusStrip } from '../components/layout/StatusStrip';
import { BubbleCanvas } from '../components/bubble/BubbleCanvas';
import { BubbleTooltip } from '../components/bubble/BubbleTooltip';
import { useRiskMapStore } from '../state/useRiskMapStore';
import type { RiskMapCoin } from '../api/types';

// Mock data for initial testing
const mockCoins: RiskMapCoin[] = Array.from({ length: 50 }, (_, i) => ({
  coin_id: `coin-${i}`,
  coingecko_id: `coin-${i}`,
  symbol: ['BTC', 'ETH', 'BNB', 'SOL', 'ADA', 'XRP', 'DOT', 'DOGE', 'AVAX', 'LINK', 'UNI', 'LTC', 'BCH', 'ALGO', 'MATIC', 'VET', 'FIL', 'TRX', 'ETC', 'XLM'][i % 20],
  name: `Coin ${i}`,
  image_url: `https://via.placeholder.com/32/${['14B8A6', 'F59E0B', 'F97316', 'EF4444'][i % 4]}/FFFFFF?text=${i}`,
  market_cap_rank: i + 1,
  price_usd: Math.random() * 50000 + 1,
  market_cap: Math.random() * 1e12 + 1e8,
  volume_24h: Math.random() * 1e10 + 1e7,
  percent_change_1h: (Math.random() - 0.5) * 5,
  percent_change_24h: (Math.random() - 0.5) * 10,
  percent_change_7d: (Math.random() - 0.5) * 20,
  risk_score: Math.random() * 100,
  risk_level: (['Low', 'Medium', 'High', 'Extreme'] as const)[i % 4],
  risk_computed_at: new Date().toISOString(),
  market_timestamp: new Date().toISOString(),
})).map((coin, i) => ({
  ...coin,
  symbol: i < 20 ? coin.symbol : `ALT${i}`,
  name: i < 20 ? coin.symbol : `Altcoin ${i}`,
}));

export function RiskMapPage() {
  const { filters, isFilterRailOpen, isInsightRailOpen } = useRiskMapStore();
  const [coins] = useState<RiskMapCoin[]>(mockCoins);
  const [loading] = useState(false);
  const [hoveredCoin] = useState<RiskMapCoin | null>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  
  // Calculate canvas dimensions
  useEffect(() => {
    const updateDimensions = () => {
      const leftRail = isFilterRailOpen ? 260 : 0;
      const rightRail = isInsightRailOpen ? 340 : 0;
      const width = window.innerWidth - leftRail - rightRail;
      const height = window.innerHeight - 64 - 48; // command bar + status strip
      setDimensions({ width, height });
    };
    
    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [isFilterRailOpen, isInsightRailOpen]);
  
  // Filter coins client-side
  const filteredCoins = useMemo(() => {
    return coins.filter((coin) => {
      // Search filter
      if (filters.query) {
        const q = filters.query.toLowerCase();
        const matches = coin.name.toLowerCase().includes(q) ||
                       coin.symbol.toLowerCase().includes(q);
        if (!matches) return false;
      }
      
      // Rank filter
      if (coin.market_cap_rank < filters.rankMin || coin.market_cap_rank > filters.rankMax) {
        return false;
      }
      
      // Risk level filter
      if (!filters.riskLevels.includes(coin.risk_level)) {
        return false;
      }
      
      return true;
    });
  }, [coins, filters]);
  
  // Handle coin click
  const handleCoinClick = useCallback((coin: RiskMapCoin) => {
    console.log('Clicked coin:', coin);
    // Navigate to coin dossier: navigate(`/coins/${coin.coin_id}`)
  }, []);
  
  // Track mouse for tooltip
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    setMousePos({ x: e.clientX, y: e.clientY });
  }, []);
  
  // Canvas dimensions
  const canvasWidth = Math.max(dimensions.width, 400);
  const canvasHeight = Math.max(dimensions.height, 300);
  
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100vh',
        background: 'linear-gradient(180deg, var(--bg-0) 0%, var(--bg-1) 100%)',
      }}
      onMouseMove={handleMouseMove}
    >
      {/* Top Command Bar */}
      <CommandBar />
      
      {/* Main Content Area */}
      <div style={{ display: 'flex', flex: 1, marginTop: 'var(--command-bar-height)' }}>
        {/* Left Filter Rail */}
        {isFilterRailOpen && <FilterRail />}
        
        {/* Center Bubble Canvas */}
        <main
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {loading && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background: 'rgba(9, 5, 20, 0.7)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 10,
              }}
            >
              <div style={{ textAlign: 'center' }}>
                <div
                  style={{
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    border: '3px solid var(--border-subtle)',
                    borderTopColor: 'var(--accent-1)',
                    animation: 'spin 1s linear infinite',
                    margin: '0 auto 16px',
                  }}
                />
                <p style={{ color: 'var(--text-1)', fontSize: '14px' }}>Loading market data...</p>
              </div>
            </div>
          )}
          
          {filteredCoins.length === 0 && !loading ? (
            <EmptyState />
          ) : (
            <BubbleCanvas
              coins={filteredCoins}
              width={canvasWidth}
              height={canvasHeight}
              onCoinClick={handleCoinClick}
            />
          )}
          
          <BubbleTooltip
            coin={hoveredCoin}
            x={mousePos.x}
            y={mousePos.y}
            visible={!!hoveredCoin}
          />
        </main>
        
        {/* Right Insight Rail */}
        {isInsightRailOpen && (
          <InsightRail
            coins={filteredCoins}
            freshness={{ is_stale: false, status: 'fresh' }}
            lastUpdated={new Date().toISOString()}
          />
        )}
      </div>
      
      {/* Bottom Status Strip */}
      <StatusStrip
        lastIngestion={new Date().toISOString()}
        modelVersion="1.0.0"
        freshness={{ is_stale: false, status: 'fresh' }}
        apiStatus="connected"
      />
    </div>
  );
}

function EmptyState() {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 'var(--space-2xl)',
      }}
    >
      <div
        style={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          background: 'conic-gradient(from 0deg, var(--accent-0), var(--accent-1), var(--accent-0))',
          animation: 'radar 3s linear infinite',
          opacity: 0.5,
          marginBottom: 'var(--space-lg)',
        }}
      />
      <h3 style={{ color: 'var(--text-0)', fontSize: '20px', marginBottom: 'var(--space-sm)' }}>
        Market radar warming up...
      </h3>
      <p style={{ color: 'var(--text-1)', fontSize: '14px', maxWidth: '400px' }}>
        Waiting for data from:
        <br />✓ Coin metadata
        <br />✓ Market snapshots
        <br />⟳ Feature metrics
        <br />⟳ Risk scores
      </p>
      <style>{`
        @keyframes radar {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
