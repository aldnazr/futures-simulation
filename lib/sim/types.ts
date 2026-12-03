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

export type SimContext = {
  dir: Direction;
  entry: number;
  margin: number;
  leverage: number;
  active: boolean;
};

export type SimActions = {
  setDir: (dir: Direction) => void;
  setMargin: (margin: number) => void;
  setLeverage: (leverage: number) => void;
  setPlaying: (playing: boolean) => void;
  setSpeed: (speed: number) => void;
  setVolatility: (volatility: number) => void;
  setDrift: (drift: number) => void;
  setTab: (tab: Tab) => void;
  open: () => void;
  close: () => void;
  shock: () => void;
};
