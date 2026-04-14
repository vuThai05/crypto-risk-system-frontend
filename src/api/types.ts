/* API Types - Matches 03_API.md contract */

export type RiskLevel = 'Low' | 'Medium' | 'High' | 'Extreme';
export type RiskState = 'Calm' | 'Choppy' | 'Stress' | 'Panic' | 'Unknown';
export type FreshnessStatus = 'fresh' | 'lagging' | 'stale' | 'empty' | 'error';

export interface RiskMapCoin {
  coin_id: string;
  coingecko_id: string;
  symbol: string;
  name: string;
  image_url: string;
  market_cap_rank: number;
  price_usd: number;
  market_cap: number;
  volume_24h: number;
  percent_change_1h: number;
  percent_change_24h: number;
  percent_change_7d: number;
  risk_score: number;
  risk_level: RiskLevel;
  risk_computed_at: string;
  market_timestamp: string;
}

export interface FreshnessInfo {
  is_stale: boolean;
  lag_seconds: number;
  status: FreshnessStatus;
}

export interface RiskMapResponse {
  data: RiskMapCoin[];
  count: number;
  generated_at: string;
  freshness: FreshnessInfo;
}

export interface MarketWeatherResponse {
  avg_risk_score: number;
  risk_state: RiskState;
  high_risk_count: number;
  extreme_risk_count: number;
  breadth_ratio: number;
  market_volatility: number;
  btc_dominance: number;
  timestamp: string;
  freshness: FreshnessInfo;
}

export interface CoinDossierResponse {
  coin: {
    id: string;
    coingecko_id: string;
    symbol: string;
    name: string;
    market_cap_rank: number;
    image_url: string;
  };
  market: {
    price_usd: number;
    market_cap: number;
    volume_24h: number;
    percent_change_1h: number;
    percent_change_24h: number;
    percent_change_7d: number;
    timestamp: string;
  };
  risk: {
    risk_score: number;
    risk_level: RiskLevel;
    model_version: string;
    config_hash: string;
    computed_at: string;
  };
  features: Array<{
    window: '7d' | '30d';
    volatility: number;
    drawdown: number;
    avg_return: number;
    computed_at: string;
  }>;
  freshness: FreshnessInfo;
}

export interface DataFreshnessResponse {
  market_snapshot_latest_at: string;
  risk_metric_latest_at: string;
  market_aggregate_latest_at: string;
  lag_seconds: number;
  is_stale: boolean;
  status: FreshnessStatus;
  warnings: string[];
}
