# 09_PAGE_MARKET.md

## Prompt

Design the **Market Weather Briefing** page (`/market`). This is the macro view of overall crypto market risk conditions. It does not replace the bubble map but complements it with a narrative, high-level briefing. The goal is immediate comprehension of market stress without sparse card layouts.

---

## Page Purpose

- **Primary**: Answer "What is the market's current risk state?" in one glance.
- **Secondary**: Surface aggregate metrics (breadth, volatility, BTC dominance) with context.
- **Tertiary**: Provide narrative explanation of why the market feels the way it does.

---

## Layout Zones

### 1. Hero Weather Band (28–35% viewport height, full width)

**Position**: Top of page, immediately below command bar.

**This is the hero of the page.**

**Contents** (centered, typographic focus):

#### State Indicator (center)
- **Large Icon**: Weather-themed visual representing current state:
  - Calm: Sun or calm waves
  - Choppy: Partly cloudy or choppy waves
  - Stress: Storm clouds
  - Panic: Lightning/thunder
- **State Name**: Massive text (e.g., "CHOPPY"), all caps, letter-spaced.
- **Color**: Gradient by state (calm=greenish, choppy=yellow, stress=orange, panic=red).

#### Average Risk Score (below or beside state)
- **Value**: Large number (e.g., "47.2"), 72–96px font.
- **Label**: "Average Risk Score (Top 100)".
- **Trend**: Small arrow + number vs previous calculation.

#### High/Extreme Counts (right of score)
- **High Risk**: Count with label (e.g., "18 High").
- **Extreme Risk**: Count with label (e.g., "3 Extreme").
- **Visual**: Small warning icons, color-coded.

**Visual Treatment**:
- Full-bleed background with subtle animated gradient or particle effect matching the state.
- No card containers — text sits directly on the themed background.
- Glass overlay possible for text legibility.

---

### 2. Center Stress Board (largest remaining area)

**Position**: Middle of page, below hero band.

**Title**: "Risk Distribution Across Market"

**Contents** — Four clusters arranged as swimlanes or quadrant:

#### A. Low Risk Cluster
- **Header**: "Low Risk" with count badge.
- **Visual**: Horizontal strip of mini coin tiles (image + symbol).
- **Background**: Subtle teal wash.
- **Count**: "X assets".

#### B. Medium Risk Cluster
- **Header**: "Medium Risk" with count.
- **Visual**: Coin tiles.
- **Background**: Subtle yellow/amber wash.
- **Count**: "Y assets".

#### C. High Risk Cluster
- **Header**: "High Risk" with count.
- **Visual**: Coin tiles, slightly larger or more prominent.
- **Background**: Subtle orange wash.
- **Count**: "Z assets — attention needed".

#### D. Extreme Risk Cluster
- **Header**: "Extreme Risk" with count + warning icon.
- **Visual**: Coin tiles, largest, with pulsing border or glow.
- **Background**: Subtle red wash.
- **Count**: "W assets — immediate concern".

**Behavior**:
- Each cluster shows representative coins (top 5–7 by market cap in that risk level).
- Hover on coin tile: tooltip with name, risk score.
- Click on coin tile: navigate to coin dossier.
- If cluster empty: "No assets in this category" with muted styling.

**Alternative Layout** (if swimlanes feel too wide):
- Vertical stack of four "risk cards", each expanding on hover to show coins.

---

### 3. Right Market Structure Rail (320–360px)

**Position**: Right side, alongside stress board.

**Contents** (stacked):

#### Breadth Ratio Card
- **Value**: "0.43" (large).
- **Label**: "Breadth Ratio".
- **Context**: "43% of top 100 assets are up in last 24h".
- **Visual**: Mini horizontal bar (43% filled).
- **Trend**: Arrow vs previous.

#### Market Volatility Card
- **Value**: "1.25" (large).
- **Label**: "Market Volatility".
- **Context**: "Average 7-day volatility across top 100".
- **Visual**: Gauge or sparkline if history available.

#### BTC Dominance Card
- **Value**: "52.1%" (large).
- **Label**: "BTC Dominance".
- **Context**: "Market cap percentage".
- **Visual**: Donut chart segment or simple bar.

#### Timestamp Card
- **Value**: "Last updated: 3 min ago".
- **Refresh Button**: "Refresh now".

**Visual**: Each card uses glass surface, consistent padding. Icons for each metric.

---

### 4. Bottom Briefing Log (220–280px, full width)

**Position**: Below stress board, above status strip.

**Title**: "Market Briefing"

**Contents** — Narrative paragraphs generated from aggregate data:

- **Line 1**: Risk state summary. "Market is currently CHOPPY with 47.2 average risk score."
- **Line 2**: Distribution summary. "18 assets are in High risk, 3 in Extreme."
- **Line 3**: Breadth interpretation. "Breadth ratio at 0.43 indicates weak participation — fewer than half of top assets are positive."
- **Line 4**: Volatility context. "Market volatility elevated at 1.25x, suggesting increased uncertainty."
- **Line 5**: BTC context. "BTC dominance at 52.1% shows continued market leadership."
- **Line 6**: Recency. "Analysis based on data from 3 minutes ago."

**Visual**:
- Text blocks, not cards.
- Each line has subtle left border color-coded by sentiment.
- Font size slightly larger than body (18–20px) for readability.
- Fade in with stagger on page load.

**Alternative** (if paragraph feels too static):
- "News ticker" style scrolling briefing lines.

---

## Data Requirements

Uses query key `["marketWeather"]` from `04_STATE.md`.

**Endpoint**: `GET /api/v1/market-weather` (from `03_API.md`)

**Response consumed**:
```ts
{
  avg_risk_score: number;
  risk_state: "Calm" | "Choppy" | "Stress" | "Panic" | "Unknown";
  high_risk_count: number;
  extreme_risk_count: number;
  breadth_ratio: number;
  market_volatility: number;
  btc_dominance: number;
  timestamp: string;
  freshness: { is_stale: boolean; status: string };
}
```

Also uses `["riskMap"]` to get coin distribution by risk level.

---

## Color & Visual Mapping

| Risk State | Background Gradient | Text Color | Accent |
|------------|---------------------|------------|--------|
| Calm | Teal → Deep blue | White | Cyan |
| Choppy | Yellow → Orange | Dark (light mode) / White (dark) | Amber |
| Stress | Orange → Red | White | Orange |
| Panic | Red → Deep red | White | Red |
| Unknown | Gray → Slate | White | Gray |

---

## Anti-Patterns to Avoid

- **Do not** use small KPI cards scattered in the center — use the full hero band.
- **Do not** make this a table of 100 coins — that's the bubble map's job.
- **Do not** leave the stress board as simple numbers — use the swimlane/quadrant visualization.
- **Do not** omit the narrative briefing — numbers without context feel empty.

---

## Animation & Motion

- **Hero Band**: Subtle gradient animation (shifting hue or position) to create "living" feel.
- **State Transition**: If risk_state changes, icon morphs with 300ms transition.
- **Risk Score**: Count-up animation on load.
- **Stress Board**: Clusters fade in with 150ms stagger.
- **Briefing Log**: Lines type in or fade in sequentially (100ms delay each).

---

## Output Required

When this prompt is used, output:
- Exact component names and file paths (e.g., `pages/MarketPage.tsx`, `components/market/WeatherBand.tsx`).
- State-to-visual mapping table.
- Narrative generation logic from aggregates.
- Responsive behavior for narrow viewports (rail moves below).

---

## Acceptance Criteria

- [ ] Hero band immediately communicates risk state with icon + large text.
- [ ] Stress board shows distribution in visual clusters, not just counts.
- [ ] Market structure metrics (breadth, volatility, BTC dom) are prominent.
- [ ] Narrative briefing auto-generates from current data.
- [ ] Page feels like a "weather report" not a "spreadsheet".
- [ ] Stale data affects visual state (e.g., muted colors, warning banner).
- [ ] Responsive: usable on tablet and desktop (mobile is secondary for Phase 1).
