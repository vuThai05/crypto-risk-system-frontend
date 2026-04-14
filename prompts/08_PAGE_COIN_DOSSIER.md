# 08_PAGE_COIN_DOSSIER.md

## Prompt

Design the **Coin Risk Dossier** page (`/coins/:coinId`). This is the drill-down view when a user clicks a bubble from the Risk Map. The experience should feel like opening an "investigation file" on that asset's risk profile — not a generic coin info page.

---

## Page Purpose

- **Primary**: Deep-dive into a single coin's risk characteristics.
- **Secondary**: Explain *why* the risk score is what it is (Risk DNA breakdown).
- **Tertiary**: Establish data provenance and model trust.

---

## Layout Zones

### 1. Header Band (96–120px, full width)

**Position**: Top of page, below global command bar.

**Contents** (left to right):
- **Back Button**: Arrow left + "Risk Map" text.
- **Coin Identity**: 
  - Coin image (48–56px).
  - Symbol (large, bold).
  - Full name (smaller, secondary).
  - Market cap rank badge (e.g., "#12").
- **Risk Score Hero**: 
  - Large risk score number (e.g., "72.5").
  - Risk level label below (e.g., "High Risk").
  - Color-coded (gradient by level).

**Behavior**:
- Back button returns to `/risk-map` with previous filters preserved.
- Risk score animates counting up on page load.

---

### 2. Left Identity Panel (260–300px)

**Position**: Left column, below header.

**Contents** (card style, glass surface):

#### Market Data Card
- **Current Price**: Large, with 24h change % badge.
- **Market Cap**: Formatted (e.g., "$1.28T").
- **24h Volume**: Formatted.
- **Price Changes**:
  - 1h: small percent with indicator arrow.
  - 24h: medium percent.
  - 7d: medium percent.
- **Last Updated**: Timestamp from market snapshot.

**Visual**: Each metric in its own row with label above, value below. Changes color-coded (green/red).

---

### 3. Center Risk Explanation (50–60% width)

**Position**: Center stage, the **hero zone** of this page.

**Title**: "Risk DNA — How we calculated this score"

**Contents** — Three large "contribution" blocks arranged horizontally or in a 2x2 grid:

#### A. Volatility Contribution (40% weight)
- **Visual**: Horizontal bar or radial gauge showing contribution magnitude.
- **Value**: "1.18" (volatility value).
- **Label**: "Volatility (40%)".
- **Context**: Small text — "7-day price swing magnitude".
- **Color**: Purple family (accent brand).

#### B. Drawdown Contribution (35% weight)
- **Visual**: Similar gauge/bar.
- **Value**: "0.21" (max drawdown).
- **Label**: "Max Drawdown (35%)".
- **Context**: "Largest peak-to-trough decline".
- **Color**: Violet family.

#### C. Return Contribution (25% weight)
- **Visual**: Gauge/bar.
- **Value": "-0.02" (avg return).
- **Label**: "Avg Return (25%)".
- **Context**: "Mean daily return over window".
- **Color**: Blue family.

#### D. Combined Score (center or top)
- **Visual**: Large circular or semicircular gauge.
- **Value**: Final risk score (72.5).
- **Segments**: Colored by the three contributions blended.

**Interaction**:
- Hover each contribution block: tooltip explains the metric calculation.
- Click: Could expand to mini-explanation modal.

**Empty State**:
- If no feature data: "Risk analysis pending — waiting for feature computation."

---

### 4. Right Evidence Panel (320–360px)

**Position**: Right column, full height.

**Title**: "Model Evidence & Trust"

**Contents** (stacked cards):

#### Feature Windows Card
- **7-Day Window**:
  - Volatility: value
  - Drawdown: value  
  - Avg Return: value
  - Computed: timestamp
- **30-Day Window** (if available, collapsed by default):
  - Same metrics.
- **Toggle**: Switch between 7d/30d for Risk DNA display.

#### Model Metadata Card
- **Model Version**: "1.0.0"
- **Config Hash**: "abc123..." (truncated, copy button).
- **Computed At**: Full timestamp.
- **Weights Summary**: "Vol 40% / DD 35% / Ret 25%"

#### Freshness Card
- **Status Badge**: Fresh / Lagging / Stale.
- **Data Age**: "Computed 3 minutes ago".
- **Source**: "CoinGecko → Ingestion → Features → Risk".

**Visual**: Cards use glass surface, subtle borders. Icons for each section.

---

### 5. Bottom Timeline Area (280–360px, full width)

**Position**: Below the three-column section.

**Title**: "Risk History & Evidence"

**Contents** — Two modes depending on data availability:

#### Mode A: History Available (preferred)
- **Mini Chart**: Risk score over time (sparkline or small area chart).
- **Time Range**: Last 7d or 30d selector.
- **Annotations**: Mark significant events (if any).

#### Mode B: Current Evidence Only (Phase 1 fallback)
- **Three Large Evidence Blocks**:
  - **Volatility Evidence**: Explanation of current reading + comparison to market average.
  - **Drawdown Evidence**: Peak/trough dates and magnitude narrative.
  - **Return Evidence**: Trend direction narrative.
- **Price/Risk Overlay**: Mini OHLCV chart with risk score color overlay if available.

**Visual**: Full-width panel with subtle background different from main area.

---

## Data Requirements

Uses query key `["coinDossier", coinId]` from `04_STATE.md`.

**Endpoint**: `GET /api/v1/coins/{coin_id}/risk-dossier` (from `03_API.md`)

**Response consumed**:
```ts
{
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
    risk_level: "Low" | "Medium" | "High" | "Extreme";
    model_version: string;
    config_hash: string;
    computed_at: string;
  };
  features: Array<{
    window: "7d" | "30d";
    volatility: number;
    drawdown: number;
    avg_return: number;
    computed_at: string;
  }>;
  freshness: { is_stale: boolean; status: string };
}
```

---

## Navigation & Routing

- **Entry**: Click bubble from `/risk-map`.
- **Exit**: Back button to `/risk-map` (preserves filters via URL state).
- **Direct URL**: Page loads correctly if user navigates directly to `/coins/{id}`.

---

## Anti-Patterns to Avoid

- **Do not** make this look like a generic crypto price page (CoinGecko clone).
- **Do not** hide the Risk DNA behind tabs — it's the main content, show immediately.
- **Do not** leave large empty areas if history unavailable — fill with current evidence narrative.
- **Do not** use only tables — use visual gauges and narratives.

---

## Animation & Motion

- **Page Load**: Stagger fade-in: header → left panel → center → right panel → bottom (100ms stagger).
- **Risk Score**: Count-up animation from 0 to actual score.
- **Gauges**: Fill animation from 0 to value.
- **Tab Switch (7d/30d)**: Cross-fade between feature sets.

---

## Output Required

When this prompt is used, output:
- Exact component names and file paths (e.g., `pages/CoinDossierPage.tsx`, `components/dossier/RiskDnaPanel.tsx`).
- Gauge/visualization component strategy.
- Color mapping for risk levels and contributions.
- Error states: coin not found, no risk data, stale data.

---

## Acceptance Criteria

- [ ] Page loads dossier data in single request.
- [ ] Risk DNA visualization clearly explains score composition.
- [ ] All three weights (40/35/25) are visually represented.
- [ ] Back navigation preserves risk-map filter state.
- [ ] Direct URL access works (load coin by ID).
- [ ] Stale data warnings shown without blocking content.
- [ ] Empty/no-data states are helpful and actionable.
- [ ] Page feels like "opening a file" not "viewing a dashboard".
