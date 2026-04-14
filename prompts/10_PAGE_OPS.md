# 10_PAGE_OPS.md

## Prompt

Design the **Data Trust & Pipeline** page (`/ops`). This is the admin/developer view for understanding data health and system status. Unlike other pages focused on risk intelligence, this page focuses on **data trustworthiness** — answering "Can I trust what I'm seeing?"

---

## Page Purpose

- **Primary**: Surface system health and data freshness transparently.
- **Secondary**: Provide manual controls for pipeline triggers.
- **Tertiary**: Debug visibility into recent ingestion runs and error states.

---

## Layout Zones

### 1. Top Health Summary (100–140px, full width)

**Position**: Below command bar, spanning full width.

**Contents** — Three status cards arranged horizontally:

#### A. API Status Card
- **Indicator**: Large status dot (green/yellow/red).
- **Label**: "API".
- **Value**: "Operational" / "Degraded" / "Down".
- **Detail**: Response time in ms (e.g., "45ms avg").

#### B. Database Status Card
- **Indicator**: Status dot.
- **Label**: "Database".
- **Value**: "Connected" / "Lagging" / "Stale".
- **Detail**: Last successful query time.

#### C. Pipeline Status Card
- **Indicator**: Status dot.
- **Label": "Risk Pipeline".
- **Value**: "Running" / "Stale" / "Error".
- **Detail**: Last computation timestamp + "X min ago".

**Visual**:
- Cards use glass surface with left border colored by status.
- Critical status (red) gets subtle pulse animation.
- Each card clickable to expand details (modal or accordion).

---

### 2. Center Pipeline Map (60% width, tall)

**Position**: Center stage, the **hero component** of this page.

**Title**: "Data Pipeline Flow"

**Contents** — Visual flow diagram showing the data journey:

```
[CoinGecko API] → [Ingestion] → [Features] → [Risk Engine] → [Aggregates] → [UI]
```

**Each Stage Node**:
- **Icon**: Representative icon (cloud, download, calculator, etc.).
- **Name**: Stage name.
- **Status**: Small dot + text ("OK", "Stale", "Error").
- **Last Run**: Timestamp or "Running now" with spinner.
- **Next Run**: Countdown or scheduled time.

**Connecting Lines**:
- Animated pulse traveling left-to-right when data is flowing.
- Line color: green (fresh), yellow (lagging), red (stale/broken).

**Stage Details** (click to expand sidebar or modal):
- **CoinGecko API**: Rate limit status, last fetch timestamp, errors if any.
- **Ingestion**: Last run result, records processed, duration.
- **Features**: Last computation, window sizes (7d/30d), coins processed.
- **Risk Engine**: Model version, config hash, computation time.
- **Aggregates**: Last aggregate timestamp, record counts.
- **UI**: Client freshness, cache status.

**Visual Treatment**:
- Horizontal timeline layout (desktop) or vertical stack (mobile).
- Nodes are circles or rounded rectangles, 80–100px.
- Connecting lines are thick (4–6px) with gradient.
- Background has subtle grid or circuit pattern.

**Empty/Error States**:
- If stage hasn't run: "Not yet run" with gray styling.
- If stage failed: Red node with error icon, expandable for traceback.

---

### 3. Right Control Panel (320–360px)

**Position**: Right side, full height.

**Title**: "Manual Controls"

**Contents**:

#### Trigger Ingestion Button
- **Button**: Large CTA, "Trigger Ingestion Now".
- **Icon**: Refresh or lightning.
- **State**: 
  - Default: Ready.
  - Clicked: "Triggering..." with spinner.
  - Success: "Triggered ✓" (green, 3s timeout).
  - Error: "Failed ✗" (red, persistent until retry).
- **Effect**: On success, invalidates all risk queries (riskMap, marketWeather, etc.).

#### Intervals Display (Read-Only)
- **Market Ingestion**: "Every 15 minutes".
- **OHLCV**: "Every 12 hours".
- **Backfill**: "Every 7 days".
- **Visual**: Clean list with clock icons.

#### Latest Errors Panel
- **Title**: "Recent Issues".
- **List**: Last 3–5 errors with timestamp and stage.
- **Example**: "2h ago — Ingestion: CoinGecko rate limited".
- **Empty State**: "No recent issues ✓" with green check.

**Visual**:
- Control button uses accent gradient (CTA style from design system).
- Errors use subtle red background or left border.

---

### 4. Bottom Tables/Logs (300–420px, full width)

**Position**: Below pipeline map.

**Tab Switcher**: "Ingestion Log" | "Data Counts" | "Raw Status"

#### Tab A: Ingestion Log Table
- **Columns**: Timestamp, Stage, Status, Records, Duration, Actions.
- **Rows**: Last 10–20 runs, newest first.
- **Status Badge**: Green (success), Yellow (partial), Red (failed).
- **Actions**: "Details" button to expand row for full log.

#### Tab B: Data Counts
- **Metrics** (grid layout):
  - Coins: "100"
  - Market Snapshots: "14,230"
  - Feature Metrics: "12,400"
  - Risk Metrics: "100"
  - Market Aggregates: "96"
  - OHLCV Candles: "8,500"
- **Visual**: Large numbers with labels below, 3-column grid.
- **Trend**: Small sparkline or change indicator if historical counts available.

#### Tab C: Raw Status (JSON)
- **Content**: Pretty-printed JSON from `/system/data-freshness` endpoint.
- **Use**: For debugging, copying to support.
- **Button**: "Copy to clipboard".

**Visual**:
- Tables use glass row backgrounds with subtle hover states.
- Numbers in data counts use monospace font for alignment.

---

## Data Requirements

Uses query key `["dataFreshness"]` from `04_STATE.md`.

**Endpoint**: `GET /api/v1/system/data-freshness` (from `03_API.md`)

**Response consumed**:
```ts
{
  market_snapshot_latest_at: string;
  risk_metric_latest_at: string;
  market_aggregate_latest_at: string;
  lag_seconds: number;
  is_stale: boolean;
  status: "fresh" | "lagging" | "stale" | "empty" | "error";
  warnings: string[];
}
```

Also uses `["triggerIngestion"]` mutation for manual trigger.

**Endpoint**: `POST /api/v1/trigger-ingestion`

---

## Stale Data Handling (Critical for Free API)

Given CoinGecko free tier limitations, stale data is common. This page must surface it clearly:

| Status | Visual Treatment | Action Suggested |
|--------|------------------|------------------|
| Fresh (< 20 min) | Green pulse | None |
| Lagging (20–60 min) | Yellow dot, "Lagging" text | Monitor |
| Stale (> 60 min) | Red pulse, banner | "Check CoinGecko quota" |
| Empty | Gray, "No data" | "Trigger ingestion" |

**Stale Banner** (appears in health summary when stale):
- "Data is stale — last successful ingestion was X minutes ago."
- "Free API quotas may be exhausted. Consider retrying in Y minutes."

---

## Anti-Patterns to Avoid

- **Do not** make this page a wall of tables from top to bottom — the pipeline map is the visual anchor.
- **Do not** hide stale status in small text — make it prominent.
- **Do not** allow trigger spam — debounce the trigger button (30s cooldown).
- **Do not** show raw database IDs or internal keys to users.

---

## Animation & Motion

- **Pipeline Flow**: Continuous subtle pulse animation along connecting lines when healthy.
- **Status Transitions**: Smooth color transitions (green → yellow → red) over 300ms.
- **Trigger Button**: 
  - Click: Ripple effect.
  - Processing: Spinner + button disabled.
  - Success: Checkmark morph + green flash.
- **Table Rows**: Stagger fade-in on tab switch.

---

## Output Required

When this prompt is used, output:
- Exact component names and file paths (e.g., `pages/OpsPage.tsx`, `components/ops/PipelineMap.tsx`).
- Pipeline stage definitions and status logic.
- Stale/lagging/fresh thresholds and visual mapping.
- Trigger ingestion cooldown logic.
- Error display and expansion behavior.

---

## Acceptance Criteria

- [ ] Pipeline map is the visual center of the page, not tables.
- [ ] Each stage shows status, last run, and next run clearly.
- [ ] Stale data is prominently flagged with explanation.
- [ ] Manual trigger button works with proper loading/success/error states.
- [ ] Ingestion log shows recent runs with status.
- [ ] Data counts surface volume of stored data.
- [ ] Page helps answer "Can I trust this data?" within 5 seconds.
- [ ] Responsive: pipeline map adapts to vertical on mobile.

---

## Priority Note

Per Phase 1 priorities from discussion: `/ops` should be built **before** `/market` if pipeline testing is ongoing. Once `/risk-map` exists, `/ops` provides the confidence that the data is real and fresh. `/market` can follow when aggregates are stable.
