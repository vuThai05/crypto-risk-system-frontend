# 07_PAGE_RISK_MAP.md

## Prompt

Design the **primary experience** for the Crypto Risk System: the **Risk Bubble Map** page (`/risk-map`). This is the homepage that users see after activating the system. The goal is immediate visual comprehension of market risk — not a sparse dashboard with scattered cards.

---

## Page Purpose

- **Primary**: Surface the "risk landscape" of top-100 crypto assets at a glance.
- **Secondary**: Allow quick filtering, search, and discovery of extreme-risk assets.
- **Tertiary**: Establish trust through data freshness and model transparency.

---

## Layout Zones

### 1. Top Command Bar (64px, fixed)

**Position**: Full width, top of viewport.

**Contents** (left to right):
- **Logo/Brand**: App name "Risk System" or icon + wordmark.
- **Global Search**: Search input for coin symbol/name (placeholder: "Find asset...").
- **Rank Filter**: Compact slider or min/max inputs ("Rank 1–100").
- **Risk Level Toggles**: Chip/toggle group — Low, Medium, High, Extreme (multi-select).
- **Refresh Button**: Icon button with spin animation during refetch.
- **Theme Toggle**: Moon/sun icon (from design system).

**Behavior**:
- Search filters client-side on the loaded risk-map data (no new fetch).
- Rank and risk level filters update the bubble canvas immediately.
- Refresh triggers `refetch()` on the risk-map query and shows loading state.

---

### 2. Left Filter Rail (240–280px, collapsible)

**Position**: Left side, below command bar, full remaining height.

**Contents**:
- **Timeframe Selector**: Dropdown — "Last 7 days" | "Last 30 days". Changes which feature window drives bubble coloring.
- **Risk Level Deep Filter**: Checkboxes for each level with counts (e.g., "Extreme (3)").
- **Market Cap Range**: Dual slider or min/max inputs.
- **Sort Mode**: Dropdown — "By Rank" | "By Risk (High-Low)" | "By Market Cap".
- **Reset Filters**: Text button to clear all filters.

**Behavior**:
- Filters apply to bubble visibility and sort order.
- Collapses to icon-only on narrow viewports.

---

### 3. Center Bubble Canvas (60–70% width, full-bleed)

**Position**: Center stage, between left and right rails.

**This is the hero of the page.**

**Visualization Spec**:
- **Layout**: Force-directed bubble packing via `d3-force`.
- **Bubble Size**: Radius scaled by `market_cap` (sqrt scale).
- **Bubble Color**: Filled by `risk_level` or `risk_score` gradient:
  - Low: teal/cyan family
  - Medium: yellow/amber family  
  - High: orange family
  - Extreme: red family
- **Bubble Glow/Border**: Subtle stroke or outer glow by `percent_change_24h`:
  - Positive: faint green glow
  - Negative: faint red glow
  - Magnitude affects glow intensity
- **Labels**:
  - Large bubbles (top 20): Show `symbol` + small `rank` badge.
  - Small bubbles: Show nothing until hovered.
- **Interaction**:
  - Hover: Tooltip with name, symbol, price, risk score, 24h change.
  - Click: Navigate to `/coins/{coin_id}` (Coin Dossier).
  - Drag: Reposition bubble within force bounds.

**Empty State** (no data yet):
- Center: Large animated "radar sweep" or pulsing circle.
- Text: "Market radar warming up..."
- Subtext: Checklist of what's loading (coins, snapshots, features, risk scores).

**Loading State**:
- Fade canvas to 50% opacity, show subtle spinner overlay.
- Keep previous bubbles visible until new data arrives (no flash).

---

### 4. Right Insight Rail (320–380px)

**Position**: Right side, full height below command bar.

**Contents** (top to bottom):

#### A. Market Weather Card (compact)
- Current `risk_state` (Calm/Choppy/Stress/Panic) with color icon.
- Avg risk score (large number).
- High/Extreme counts.
- Click navigates to `/market` page.

#### B. Top 5 Extreme Assets
- List of highest risk score coins.
- Each row: mini thumbnail, symbol, name, risk score badge.
- Click navigates to coin dossier.

#### C. Data Freshness Panel
- Status indicator (fresh/lagging/stale).
- "Last updated: X minutes ago".
- "Next refresh in: Y minutes".
- Link to `/ops` for detailed pipeline status.

#### D. "Why Market Is Risky Now" (Insight Snippet)
- One-sentence summary generated from aggregates:
  - "18 assets are in High/Extreme risk, with breadth ratio at 0.43."
  - "Market volatility elevated at 1.25x average."

**Behavior**:
- Collapses to bottom sheet on mobile.
- Individual cards can be collapsed/expanded.

---

### 5. Bottom Status Strip (44–56px, fixed)

**Position**: Full width, bottom of viewport.

**Contents**:
- **Left**: Last ingestion timestamp, risk model version (e.g., "v1.0.0").
- **Center**: Stale warning banner (only if `is_stale` true): "Data is stale — check pipeline".
- **Right**: API status dot (green/yellow/red), link to `/ops`.

**Behavior**:
- Persistent across all pages (global component).
- Stale warning pulses gently to draw attention without panic.

---

## Data Requirements

Uses query key `["riskMap"]` from `04_STATE.md`.

**Endpoint**: `GET /api/v1/risk-map?limit=100` (from `03_API.md`)

**Response consumed**:
```ts
{
  data: Array<{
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
    risk_level: "Low" | "Medium" | "High" | "Extreme";
    risk_computed_at: string;
    market_timestamp: string;
  }>;
  count: number;
  freshness: { is_stale: boolean; status: string };
}
```

---

## Anti-Patterns to Avoid

- **Do not** wrap the bubble canvas in a large card with heavy borders — it needs to breathe.
- **Do not** show all 100 coin labels simultaneously — label only top 20, rest on hover.
- **Do not** leave empty white space if data missing — use intentional empty states.
- **Do not** fetch on every filter change — filter client-side on cached data.

---

## Animation & Motion

- **Initial Load**: Bubbles fade in with stagger (50ms between groups by rank).
- **Filter Change**: Bubbles that remain stay in place; removed fade out; new fade in.
- **Hover**: Bubble scales 1.05x with 180ms ease-out, glow intensifies.
- **Click**: Brief "press" animation before navigation.

---

## Output Required

When this prompt is used, output:
- Exact component names and file paths (e.g., `pages/RiskMapPage.tsx`, `components/bubble/BubbleCanvas.tsx`).
- Canvas rendering strategy (React + D3-force + Canvas 2D context).
- Scale functions for radius and color.
- URL param sync for filters (shareable views).

---

## Acceptance Criteria

- [ ] Bubble canvas renders 100 bubbles smoothly without lag.
- [ ] Filters update bubble visibility instantly (no refetch).
- [ ] Clicking any bubble navigates to its dossier.
- [ ] Empty state shows when no data, loading state shows during fetch.
- [ ] Stale data warning appears in status strip when appropriate.
- [ ] Page feels like a "risk landscape" not a spreadsheet.
