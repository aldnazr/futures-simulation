# Futures BTC Simulator — React + Design-System Refactor

## Goal

Replace the standalone dark-only `Simulasi Future BTC Long dan Short.html` with a typed, modular, client-side React experience served at `/`. Preserve all Indonesian copy, formulas, constants, and simulation behavior. Style everything with the existing Tailwind v4 design tokens in `app/globals.css`; add no new styling system, no chart library, and no dependencies.

The original HTML stays untouched as a reference artifact.

## Key Decisions

- **Target route:** replace the default `app/page.tsx` content; no new route.
- **Theme:** use semantic tokens exclusively (`bg-canvas`, `text-ink`, `border-hairline`, etc.). The simulator follows the existing light/dark `prefers-color-scheme` behavior. No hardcoded dark palette, no theme toggle.
- **Rendering:** one client boundary for the simulator. Static educational copy is still React components, but it lives under the same client root for simplicity. Do not add `ssr:false`; make the initial state deterministic so server and client markup match.
- **Charts:** keep the two `<canvas>` renderers, extracted into pure drawing functions. Do not add Recharts/Chart.js/etc.
- **State:** one `useReducer` simulation engine with pure transitions; components are presentational and receive explicit props. No DOM queries, no `innerHTML`.
- **Behavioral parity:** keep all formulas, fees, MMR, initial balance, locale formatting semantics, and copy. Fix only legacy defects (trend button class reset bug, no-op `.replace`, HTML-string rendering, login of random values in render).

## Anti-Slop Rules (enforced in review)

1. No `style=` attributes and no `style={{ ... }}` in JSX. Dynamic bars use SVG presentation attributes (`<rect width={pct} />`); charts use canvas.
2. No `dangerouslySetInnerHTML`, no `innerHTML`, no string-built markup.
3. No `document.getElementById`, no `querySelector`, no manual class swapping. Use refs, state, and conditional class names.
4. No magic numbers in components. All sim constants live in `lib/sim/constants.ts`.
5. No duplicated formatter/calculator logic. Formatting lives in `lib/sim/format.ts`; math lives in `lib/sim/engine.ts`.
6. No raw palette classes (`text-green-500`, `bg-[#...]`) in components. Use token utilities only. Raw hex is allowed only as chart fallbacks in one module.
7. No `any`; export explicit domain types.
8. No `toLocaleString` in UI code. Use deterministic `id-ID` formatters so SSR and client output match regardless of ICU.
9. Reuse small primitives (`Section`, `StatRow`, `MetricCard`, `Tag`, `SegmentedControl`) instead of repeating markup.
10. Keep components focused. If a component needs more than one responsibility, split it.

## Target File Tree

```text
app/
  layout.tsx                       # lang=id, metadata, design-system font
  page.tsx                         # server component -> <SimulatorPage />
  globals.css                      # unchanged
components/simulator/
  SimulatorPage.tsx                # client root; owns useSimulator()
  IntroHeader.tsx
  MarketHeader.tsx
  LivePnlStrip.tsx
  LivePriceChart.tsx
  SimulationControls.tsx
  OrderBook.tsx
  OrderPanel.tsx
  ResultsPanel.tsx
  PnlCurveChart.tsx
  LeverageTable.tsx
  ScenarioTable.tsx
  LongShortSection.tsx
  FormulasSection.tsx
  ConceptsSection.tsx
  FaqSection.tsx
  RiskWarning.tsx
  FooterNote.tsx
  ui.tsx                           # Section, StatRow, MetricCard, Tag, SegmentedControl
lib/
  cn.ts
  sim/
    types.ts
    constants.ts
    format.ts
    engine.ts
    reducer.ts
    useSimulator.ts
    useChartPalette.ts
    chart.ts
```

Keep `Simulasi Future BTC Long dan Short.html` in place.

## Domain Model

`lib/sim/types.ts`:

```ts
export type Direction = "long" | "short";
export type Tab = "market" | "limit";
export type Tone = "neutral" | "positive" | "negative";

export type HistPoint = { price: number; minute: number };

export type Position = {
  dir: Direction;
  entry: number;
  margin: number;
  leverage: number;
  qty: number;
  liq: number;
};

export type CalcResult = {
  notional: number;
  qty: number;
  pnl: number;
  rawPnl: number;
  liq: number;
  liquidated: boolean;
  roe: number;
  fee: number;
  net: number;
  move: number;
  liqDist: number;
};

export type LogEntry = { id: number; label: string; value: string; tone: Tone };

export type Banner = { tone: "win" | "lose"; title: string; detail: string };

export type OrderBookRow = {
  price: number;
  amount: number;
  total: number;
  depthPct: number;
};

export type OrderBookData = {
  asks: OrderBookRow[];
  bids: OrderBookRow[];
  spread: number;
  spreadPct: number;
};

export type SimState = {
  dir: Direction;
  margin: number;
  leverage: number;
  balance: number;
  price: number;
  open: number;
  hi: number;
  lo: number;
  hist: HistPoint[];
  tick: number;
  baseMinute: number;
  playing: boolean;
  speed: number;
  volatility: number;
  drift: number;
  position: Position | null;
  justLiquidated: boolean;
  tab: Tab;
  logs: LogEntry[];
  banner: Banner | null;
  nextLogId: number;
};
```

`SimContext` used by results/tables:

```ts
{ dir, entry, margin, leverage, active: boolean }
```

## Engine (`lib/sim/engine.ts`)

Extract these pure functions from the HTML:

- `mulberry32(seed)` — deterministic PRNG for initial backfill and order book.
- `gauss()` — same three-uniform bell curve, called only in event handlers/effects.
- `createInitialState()` — deterministic 110-point backfill from `95200`, same `0.015 + gauss()*0.30` drift, `tick=110`, `open=hist[0].price`, `price=last`. Seed with a fixed constant so SSR and hydration match.
- `calc(entry, margin, leverage, exit, dir): CalcResult` — identical formulas, MMR `0.005`, fee `0.0005 * 2`.
- `liqRoomPct(ctx, result, price)` — guard divide-by-zero/non-finite.
- `riskLabel(room, liquidated)`.
- `makeOrderBook(price, tickSeed): OrderBookData` — deterministic from `price + tick`; 8 asks/bids, step `max(1, round(price * 0.00003))`, cumulative totals, depth minimum 4%.
- `advance(state, randoms: number[]): SimState` — steps price once per random, floor at `1000`, appends/caps history at 420, updates hi/lo, increments tick.
- `settleAtPrice(state, price): SimState` — if a position crosses its liq threshold, close it with reason `liquidation`; otherwise return state unchanged.

Keep all numeric constants in `lib/sim/constants.ts`: `MMR`, `FEE`, `START_BALANCE`, `DEFAULT_MARGIN`, `DEFAULT_LEVERAGE`, `MIN_MARGIN`, `MAX_MARGIN`, `MIN_LEVERAGE`, `MAX_LEVERAGE`, `SPEEDS`, `TREND_OPTIONS`, `LEVERAGES`, `SCENARIO_MOVES`, `HISTORY_LIMIT`, `LIVE_CHART_POINTS`, `BASE_MINUTE`, `TICK_MS`.

## Reducer (`lib/sim/reducer.ts`)

Single reducer with immutable updates. Actions:

```ts
| { type: "tick"; randoms: number[] }
| { type: "shock"; magnitude: number; sign: 1 | -1 }
| { type: "set-dir"; dir: Direction }
| { type: "set-margin"; margin: number }
| { type: "set-leverage"; leverage: number }
| { type: "set-playing"; playing: boolean }
| { type: "set-speed"; speed: number }
| { type: "set-volatility"; volatility: number }
| { type: "set-drift"; drift: number }
| { type: "set-tab"; tab: Tab }
| { type: "open" }
| { type: "close"; reason: "manual" | "liquidation" }
```

Rules:

- `open`: no-op if a position exists, balance `< 10`, or margin `< 10`. If margin exceeds balance, clamp to `max(10, floor(balance/10)*10)` and sync state. Create position from current price, clear banner, reset `justLiquidated`, append log.
- `close`: compute with current price; when `reason === "liquidation"`, net is `-margin` and exit is `liq`. Update balance with `max(0, balance + net)`, append a structured log, set a structured banner, clear position, set `justLiquidated` only for liquidation.
- `tick`: call `advance`, then `settleAtPrice`. All randomness is supplied in the action payload so the reducer stays pure.
- Any price change (tick/shock) must re-check liquidation.
- Logs: prepend, cap at 6, monotonic `nextLogId` (no `Date.now`).
- Clamp margin/leverage/volatility/drift/speed to their configured ranges.

Banner/log content is data, not markup:

```ts
{ tone: "lose", title: "TERLIKUIDASI", detail: "Harga menyentuh $... — posisi LONG 10x ditutup paksa ..." }
{ id, label: "Buka LONG 10x @ $...", value: "$100 margin", tone: "neutral" }
```

## Hook (`lib/sim/useSimulator.ts`)

- `useReducer(simReducer, undefined, createInitialState)`.
- One `useEffect` owns the 260 ms interval. On each tick build `randoms = Array.from({ length: speed }, gauss)` and dispatch `{ type: "tick", randoms }`. Clear on unmount; respect `playing`.
- All handlers (`open`, `close`, `shock`, setters) dispatch; no side effects in render.
- Return `{ state, orderBook, context, result, room, actions }`.
- Derive `context` from position or session defaults; `result = calc(context.entry, context.margin, context.leverage, state.price, context.dir)`; `orderBook` via `useMemo(() => makeOrderBook(state.price, state.tick), [state.price, state.tick])`.
- No `Math.random` during render.

## Component Plan

### `SimulatorPage.tsx` (client)

- Calls `useSimulator()`.
- Composes: `IntroHeader`, terminal grid (`MarketHeader`, `LivePnlStrip`, `LivePriceChart`, `SimulationControls`, `OrderBook`, `OrderPanel`), `ResultsPanel`, `LongShortSection`, `LeverageTable`, `ScenarioTable`, `FormulasSection`, `ConceptsSection`, `FaqSection`, `RiskWarning`, `FooterNote`.
- Terminal grid classes replicate the old breakpoints:
  `grid grid-cols-1 md:grid-cols-[minmax(0,1fr)_324px] min-[1080px]:grid-cols-[minmax(0,1fr)_252px_324px]`.
- Order book: `border-t md:border-t-0 min-[1080px]:border-l`, `md:hidden min-[1080px]:block`.
- Page shell: `page-container py-6 pb-12`.

### Terminal components

- **MarketHeader:** BTC icon block, symbol/pair, live price, change chip (success/error), session hi/lo. Price uses `font-mono tabular-nums`.
- **LivePnlStrip:** render only when a position is open. PnL, ROE, mark price, and a liquidation-distance meter. The meter is an SVG track + fill using `width`/`fill` attributes and `fill-success`, `fill-warning`, or `fill-error` based on room.
- **LivePriceChart:** canvas `h-[280px] w-full`. `useEffect` draws on state/palette/size changes; `ResizeObserver` triggers redraws; DPR-aware. Entry/liq lines only when a position exists.
- **SimulationControls:** pause/play, speed segmented control (`SPEEDS`), trend segmented control (`TREND_OPTIONS`), volatility range with formatted output, shock button. Use `accent-link` on the range and `w-28` instead of inline width.
- **OrderBook:** heading, column head, asks, spread, bids. Each row uses a CSS grid + absolutely positioned SVG depth bar (`<rect width={depthPct}>`) so there is no inline style. Mono, tabular numbers.
- **OrderPanel:**
  - Market/Limit tabs with `aria-pressed`; Limit shows the existing note.
  - Direction toggle (`aria-pressed`, active classes `bg-success/15 text-success` / `bg-error/15 text-error`), disabled while a position is open.
  - Margin input with local draft string state, synced from external updates (pct chips, clamping). Commit valid values; clamp to `[10, 10000]` on blur. Pct chips compute `max(10, round(balance * pct / 100 / 10) * 10)`.
  - Leverage slider + number field with the same draft/clamp pattern (`1–125`).
  - Summary rows: notional, estimated liq, fee.
  - Primary order button: `bg-success text-canvas` / `bg-error text-canvas`; disabled when a position is open or balance/margin invalid.
  - Open position card: badge, entry, qty, liq, running net PnL, close button.
  - Banner (`role="status"`, win/lose tones) and session log rendered from structured entries. Empty state preserved.
- Use `useId()` for input/label associations.

### Results

- **ResultsPanel:** subtitle, PnL hero (positive/negative soft backgrounds), liquidation warning (`justLiquidated`), 8 metric cards, and `PnlCurveChart`. Risk metric uses `riskLabel`.
- **PnlCurveChart:** canvas `h-[240px] w-full`; draws range, zero line, liq band, curve, entry/liq markers, and live dot. Same math as HTML.

### Education and static sections

- **LongShortSection:** two cards with semantic top borders and tags.
- **LeverageTable:** rows from `LEVERAGES`; highlight selected leverage with `bg-link/10 font-semibold`; risk labels unchanged.
- **ScenarioTable:** rows from `SCENARIO_MOVES`; liquidation rows `text-error font-semibold`; status cells colored by tone.
- **FormulasSection:** semantic `<pre><code>`; no `&nbsp;` alignment hacks or `<br>` soup.
- **ConceptsSection:** data array -> cards.
- **FaqSection:** native `<details>/<summary>`.
- **RiskWarning:** `bg-warning-soft`, `border-warning/50`, `text-ink`.
- **FooterNote / IntroHeader:** same copy; badge dot uses `animate-pulse`.

## Styling Map (tokens only)

| Legacy | Replacement |
| --- | --- |
| `--bg`, `--panel*` | `bg-canvas`, `bg-surface`, `bg-surface-soft`, `bg-surface-2`, `bg-surface-3` |
| `--text`, `--muted*` | `text-ink`, `text-ink-2`, `text-ink-3` (`text-ink-4` only for decorative/disabled) |
| `--line*` | `border-hairline`, `border-hairline-strong` |
| `--blue*` | `text-link`, `bg-link`, `bg-link/10`, `accent-link` |
| `--green*` | `text-success`, `bg-success`, `bg-success/15`, `fill-success` |
| `--red*` | `text-error`, `bg-error`, `bg-error/15`, `fill-error` |
| `--orange`, `--amber*` | `bg-warning-deep text-canvas`, `bg-warning-soft`, `text-warning-deep` |
| `--radius` | `rounded-card`, `rounded-panel` |
| shadows | `shadow-level-1..5` |
| heading sizes | `text-display`, `text-headline`, `text-title`, `text-lead`, `text-micro` |

Other conventions:

- `font-mono tabular-nums` for all financial numbers.
- Tables: `overflow-x-auto rounded-card border border-hairline bg-surface`; `min-w-[560px]`; header `bg-surface-2 text-ink-3`; first column sans/semibold; right-aligned numeric cells; remove last-row border with `[&:last-child_td]:border-b-0` or a row variant.
- Metrics: `grid grid-cols-2 lg:grid-cols-4 gap-2.5`; cards `rounded-card bg-surface-2 p-3.5`.
- Concepts: `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3`.
- Long/Short: `grid grid-cols-1 md:grid-cols-2 gap-3`.
- Inputs/buttons: `min-h-9`; focus ring comes from the existing `:focus-visible` base rule.
- `cn()` utility: filters falsy values and joins class strings. No new Tailwind/CSS file.

### Canvas theme

`useChartPalette.ts` reads computed custom properties from `document.documentElement` and re-reads on `prefers-color-scheme` change:

- surfaces/hairlines: `--app-surface-3`, `--app-hairline`
- text: `--app-ink-3`, `--app-ink-2`
- accents: `--app-link`, `--app-success`, `--app-error`, `--app-canvas`

`chart.ts` contains only fallback hex values, a `withAlpha(hex, alpha)` helper, `prepareCanvas`, `drawLiveChart`, and `drawPnlCurve`. No hex literals in components.

## Implementation Tasks (ordered)

1. **Project alignment.** Read `AGENTS.md` and any available `node_modules/next/dist/docs/` guidance before coding. Update `app/layout.tsx`: `lang="id"`, title/description for the simulator, keep `LayoutProps<"/">`, load Plus Jakarta Sans via `next/font/google` with `variable: "--font-plus-jakarta"` (matching `globals.css`), and keep the body `min-h-full flex flex-col`. Do not modify `globals.css` unless a token is genuinely missing.
2. **Types and constants.** Create `lib/sim/types.ts` and `lib/sim/constants.ts`.
3. **Formatting.** Create `lib/sim/format.ts` with deterministic id-ID formatting: `fmtUSD`, `fmtSign`, `fmtPct`, `fmtInt`, `fmtQty`, `fmtTime`, `fmtSpreadPct`.
4. **Engine.** Create `lib/sim/engine.ts` with PRNG, initial state, calc, book generation, advance, settle, risk helpers.
5. **Reducer.** Create `lib/sim/reducer.ts` with actions, clamping, open/close/liquidation, structured logs/banners.
6. **Hook.** Create `lib/sim/useSimulator.ts` with reducer + interval + derived values.
7. **Primitives.** Create `components/simulator/ui.tsx` and `lib/cn.ts`.
8. **Terminal.** Build `MarketHeader`, `LivePnlStrip`, `LivePriceChart`, `SimulationControls`, `OrderBook`, `OrderPanel`.
9. **Charts/theme.** Build `useChartPalette` and `chart.ts`; wire both canvases.
10. **Results.** Build `ResultsPanel` and `PnlCurveChart`.
11. **Education/static.** Build `IntroHeader`, `LongShortSection`, `LeverageTable`, `ScenarioTable`, `FormulasSection`, `ConceptsSection`, `FaqSection`, `RiskWarning`, `FooterNote`.
12. **Compose and clean.** Build `SimulatorPage`; replace `app/page.tsx`; remove default Next.js template markup/imports. Leave the HTML file untouched.

## Edge Cases and Failure Modes

- Empty/unfocused margin input must not crash or silently reset; draft state handles intermediate values, clamp on blur.
- Margin above balance: open clamps it and syncs the input; balance `< 10` disables opening.
- Opening a position locks direction, margin, leverage, pct chips, and leverage controls until close.
- Liquidation can occur inside a multi-step tick or a shock; close exactly once and set the warning.
- Shock while paused must still move price, update hi/lo, log the event, and re-render PnL.
- Price floor is `$1.000`; history cap is 420; chart shows the last 160 points.
- `liqRoomPct` must handle computed zero denominators.
- Logs cap at 6 and keep a stable key from `nextLogId`.
- Banner persists after close until the next open (matching original behavior).
- Resize and theme changes must redraw canvases; clean up `ResizeObserver`, interval, and media listeners.
- Strict Mode double-mount must not create two intervals or duplicate logs.
- Deterministic initial backfill and formatters prevent hydration mismatches.

## Validation

Run from the repo root:

```powershell
npm run lint
npx tsc --noEmit
npm run build
```

Manual smoke test with `npm run dev`:

1. Page loads at `/` with no hydration warnings and no console errors.
2. Chart animates; pause/play, 1x/2x/4x, trend, volatility, and shock all work.
3. Open LONG and SHORT at several leverages; verify notional, qty, liq, fees, ROE, net, and final balance against the formulas.
4. Trigger liquidation via high leverage + shock; verify forced close, banner, red warning, log, and balance deduction.
5. Manual close verifies win/lose banner and session log.
6. Leverage and scenario tables update with margin/leverage/direction and highlight the current leverage.
7. Responsive checks at 375 px, 768 px, and 1100 px: correct columns, order-book visibility, no horizontal overflow outside tables.
8. Keyboard-tab through controls; focus rings visible; inputs have labels.
9. Switch OS light/dark: all surfaces, text, charts, and depth bars adapt.

Code checks:

```powershell
rg -n 'style=|dangerouslySetInnerHTML|getElementById|innerHTML|toLocaleString' app components lib
rg -n 'text-green-|text-red-|#[0-9a-fA-F]{3,8}' components
```

Expected: no matches in `app/`/`components/`/`lib/` except intentional chart fallbacks in `lib/sim/chart.ts`.

## Out of Scope

- New charting library, state library, UI library, or test framework.
- Live exchange data, persistence, authentication, or backend.
- A manual theme toggle; the page follows the OS scheme.
- Pixel-perfect parity with the original dark palette; visual language intentionally follows `globals.css`.
- Editing or deleting the original HTML reference file.
- New routes.
