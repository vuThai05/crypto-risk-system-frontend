/* Bottom Status Strip - 48px fixed */
import type { FreshnessStatus } from '../../api/types';

interface StatusStripProps {
  lastIngestion: string | null;
  modelVersion: string;
  freshness: { is_stale: boolean; status: FreshnessStatus } | null;
  apiStatus: 'connected' | 'degraded' | 'disconnected';
}

export function StatusStrip({ lastIngestion, modelVersion, freshness, apiStatus }: StatusStripProps) {
  const isStale = freshness?.is_stale ?? true;
  const statusColors = {
    connected: '#10B981',
    degraded: '#F59E0B',
    disconnected: '#EF4444',
  };
  
  const timeAgo = lastIngestion
    ? Math.floor((Date.now() - new Date(lastIngestion).getTime()) / 60000)
    : null;
  
  return (
    <footer
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        height: 'var(--status-strip-height)',
        background: 'var(--surface-glass)',
        backdropFilter: 'blur(12px)',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 var(--space-lg)',
        zIndex: 100,
      }}
    >
      {/* Left: Last ingestion + Model version */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-2)' }}>Last ingestion:</span>
          <span style={{ fontSize: '12px', color: 'var(--text-0)' }}>
            {timeAgo !== null ? `${timeAgo}m ago` : '—'}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-2)' }}>Model:</span>
          <span style={{ fontSize: '12px', color: 'var(--text-0)' }}>{modelVersion}</span>
        </div>
      </div>
      
      {/* Center: Stale warning */}
      {isStale && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-sm)',
            padding: '6px 16px',
            borderRadius: '20px',
            background: 'rgba(239, 68, 68, 0.2)',
            border: '1px solid rgba(239, 68, 68, 0.4)',
            animation: 'pulse 2s ease-in-out infinite',
          }}
        >
          <span style={{ fontSize: '12px', color: '#EF4444', fontWeight: 500 }}>
            ⚠ Data is stale — check pipeline
          </span>
        </div>
      )}
      
      {/* Right: API status + Link to ops */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-lg)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: statusColors[apiStatus],
              boxShadow: `0 0 8px ${statusColors[apiStatus]}`,
            }}
          />
          <span style={{ fontSize: '12px', color: 'var(--text-2)', textTransform: 'capitalize' }}>
            {apiStatus}
          </span>
        </div>
        <a
          href="/ops"
          style={{
            fontSize: '12px',
            color: 'var(--accent-1)',
            textDecoration: 'none',
            transition: 'opacity 200ms ease',
          }}
        >
          Ops →
        </a>
      </div>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </footer>
  );
}
