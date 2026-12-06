import type { Tone } from "./types";

export const MMR = 0.005;
export const FEE = 0.0005;

export const START_BALANCE = 10000;
export const DEFAULT_MARGIN = 100;
export const DEFAULT_LEVERAGE = 10;

export const MIN_MARGIN = 10;
export const MAX_MARGIN = 10000;
export const MIN_LEVERAGE = 1;
export const MAX_LEVERAGE = 125;

export const INITIAL_PRICE = 50000;
export const PRICE_FLOOR = 1000;
export const INITIAL_SEED = 0x5eed1234;
export const INITIAL_BACKFILL_POINTS = 110;
export const INITIAL_DRIFT = 0.015;
export const INITIAL_NOISE = 0.3;

export const DEFAULT_VOLATILITY = 0.3;
export const MIN_VOLATILITY = 0.05;
export const MAX_VOLATILITY = 1.2;
export const VOLATILITY_STEP = 0.05;

export const SHOCK_MIN_PCT = 2;
export const SHOCK_MAX_PCT = 6;

export const SPEEDS = [1, 2, 4] as const;
export const TREND_OPTIONS: ReadonlyArray<{
  value: number;
  label: string;
  tone: Tone;
}> = [
  { value: -0.05, label: "Turun", tone: "negative" },
  { value: 0, label: "Acak", tone: "neutral" },
  { value: 0.05, label: "Naik", tone: "positive" },
];

export const LEVERAGES = [1, 2, 3, 5, 10, 20, 25, 50, 75, 100, 125] as const;
export const SCENARIO_MOVES = [
  -50, -25, -10, -5, -2, 2, 5, 10, 25, 50,
] as const;
export const PCT_OPTIONS = [25, 50, 75, 100] as const;

export const HISTORY_LIMIT = 420;
export const LIVE_CHART_POINTS = 160;
export const LOG_LIMIT = 6;
export const BASE_MINUTE = 17 * 60 + 30;
export const TICK_MS = 260;

export const LIVE_CHART_HEIGHT = 280;
export const PNL_CHART_HEIGHT = 240;

export const ORDER_BOOK_DEPTH = 8;
export const ORDER_BOOK_STEP_RATE = 0.00003;
export const ORDER_BOOK_MIN_DEPTH_PCT = 4;
export const ORDER_BOOK_MIN_AMOUNT = 400;
export const ORDER_BOOK_AMOUNT_RANGE = 180000;

export const RISK_DANGER_ROOM = 25;
export const RISK_SAFE_ROOM = 55;
export const RISK_FULL_ROOM = 100;
