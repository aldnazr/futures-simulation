import {
  BASE_MINUTE,
  DEFAULT_LEVERAGE,
  DEFAULT_MARGIN,
  DEFAULT_VOLATILITY,
  FEE,
  HISTORY_LIMIT,
  INITIAL_BACKFILL_POINTS,
  INITIAL_DRIFT,
  INITIAL_NOISE,
  INITIAL_PRICE,
  INITIAL_SEED,
  LOG_LIMIT,
  MMR,
  ORDER_BOOK_AMOUNT_RANGE,
  ORDER_BOOK_DEPTH,
  ORDER_BOOK_MIN_AMOUNT,
  ORDER_BOOK_MIN_DEPTH_PCT,
  ORDER_BOOK_STEP_RATE,
  PRICE_FLOOR,
  RISK_DANGER_ROOM,
  START_BALANCE,
} from "./constants";
import { fmtPct, fmtSign, fmtUSD } from "./format";
import type {
  CalcResult,
  Direction,
  HistPoint,
  OrderBookData,
  OrderBookRow,
  SimContext,
  SimState,
  Tone,
} from "./types";

export function mulberry32(seed: number): () => number {
  let value = seed >>> 0;

  return () => {
    value = (value + 0x6d2b79f5) >>> 0;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);

    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussFrom(random: () => number): number {
  return (random() * 2 - 1 + random() * 2 - 1 + random() * 2 - 1) / 3;
}

export function gauss(): number {
  return gaussFrom(Math.random);
}

export function createInitialState(): SimState {
  const random = mulberry32(INITIAL_SEED);
  const hist: HistPoint[] = [];
  let price = INITIAL_PRICE;
  let hi = -Infinity;
  let lo = Infinity;

  for (let index = 0; index < INITIAL_BACKFILL_POINTS; index++) {
    price =
      price *
      (1 + (INITIAL_DRIFT + gaussFrom(random) * INITIAL_NOISE) / 100);
    hist.push({ price, minute: BASE_MINUTE + index });
    hi = Math.max(hi, price);
    lo = Math.min(lo, price);
  }

  return {
    dir: "long",
    margin: DEFAULT_MARGIN,
    leverage: DEFAULT_LEVERAGE,
    balance: START_BALANCE,
    price,
    open: hist[0].price,
    hi,
    lo,
    hist,
    tick: INITIAL_BACKFILL_POINTS,
    baseMinute: BASE_MINUTE,
    playing: true,
    speed: 1,
    volatility: DEFAULT_VOLATILITY,
    drift: 0,
    position: null,
    justLiquidated: false,
    tab: "market",
    logs: [],
    banner: null,
    nextLogId: 1,
  };
}

export function calc(
  entry: number,
  margin: number,
  leverage: number,
  exit: number,
  dir: Direction,
): CalcResult {
  const notional = margin * leverage;
  const qty = notional / entry;
  const rawPnl = dir === "long" ? qty * (exit - entry) : qty * (entry - exit);

  let liq: number;
  if (dir === "long") {
    liq = entry * (1 - 1 / leverage + MMR);
    if (liq < 0) liq = 0;
  } else {
    liq = entry * (1 + 1 / leverage - MMR);
  }

  const liquidated = dir === "long" ? exit <= liq : exit >= liq;
  const pnl = liquidated ? -margin : rawPnl;
  const fee = notional * FEE * 2;

  return {
    notional,
    qty,
    pnl,
    rawPnl,
    liq,
    liquidated,
    roe: (pnl / margin) * 100,
    fee,
    net: liquidated ? -margin : rawPnl - fee,
    move: ((exit - entry) / entry) * 100,
    liqDist: ((liq - entry) / entry) * 100,
  };
}

export function liqRoomPct(
  context: SimContext,
  result: CalcResult,
  price: number,
): number {
  const denominator =
    context.dir === "long"
      ? context.entry - result.liq
      : result.liq - context.entry;

  if (!Number.isFinite(denominator) || denominator === 0) {
    return 0;
  }

  const room =
    context.dir === "long"
      ? ((price - result.liq) / denominator) * 100
      : ((result.liq - price) / denominator) * 100;

  return Number.isFinite(room) ? room : 0;
}

export function riskLabel(room: number, liquidated: boolean): string {
  if (liquidated) {
    return "TERLIKUIDASI ⛔";
  }

  if (room < RISK_DANGER_ROOM) {
    return `BERBAHAYA — ruang ke likuidasi tersisa ${room.toFixed(0)}%`;
  }

  return `Aman — ruang ke likuidasi tersisa ${room.toFixed(0)}%`;
}

export function makeOrderBook(price: number, tick: number): OrderBookData {
  const random = mulberry32((Math.floor(price) + tick * 104729) >>> 0);
  const step = Math.max(1, Math.round(price * ORDER_BOOK_STEP_RATE));

  const buildRows = (isAsk: boolean): OrderBookRow[] => {
    const amounts: number[] = [];
    const totals: number[] = [];
    let cumulative = 0;
    let maxTotal = 0;

    for (let index = 0; index < ORDER_BOOK_DEPTH; index++) {
      const amount =
        ORDER_BOOK_MIN_AMOUNT + random() * ORDER_BOOK_AMOUNT_RANGE;
      amounts.push(amount);
      cumulative += amount;
      totals.push(cumulative);
      maxTotal = Math.max(maxTotal, cumulative);
    }

    return amounts.map((amount, index) => {
      const level = isAsk ? ORDER_BOOK_DEPTH - index : index + 1;
      const rowPrice = isAsk ? price + level * step : price - level * step;

      return {
        price: rowPrice,
        amount,
        total: totals[index],
        depthPct: Math.max(
          ORDER_BOOK_MIN_DEPTH_PCT,
          (totals[index] / maxTotal) * 100,
        ),
      };
    });
  };

  const asks = buildRows(true);
  const bids = buildRows(false);
  const spread = 2 * step;

  return {
    asks,
    bids,
    spread,
    spreadPct: (spread / price) * 100,
  };
}

export function advance(state: SimState, randoms: number[]): SimState {
  let next = state;

  for (const random of randoms) {
    const change = next.drift + random * next.volatility;
    const price = Math.max(PRICE_FLOOR, next.price * (1 + change / 100));
    const tick = next.tick + 1;
    const hist = [...next.hist, { price, minute: next.baseMinute + tick }];

    next = {
      ...next,
      price,
      tick,
      hist:
        hist.length > HISTORY_LIMIT ? hist.slice(-HISTORY_LIMIT) : hist,
      hi: Math.max(next.hi, price),
      lo: Math.min(next.lo, price),
    };
  }

  return next;
}

export function applyPriceMove(state: SimState, price: number): SimState {
  const nextPrice = Math.max(PRICE_FLOOR, price);
  const tick = state.tick + 1;
  const hist = [
    ...state.hist,
    { price: nextPrice, minute: state.baseMinute + tick },
  ];

  return {
    ...state,
    price: nextPrice,
    tick,
    hist: hist.length > HISTORY_LIMIT ? hist.slice(-HISTORY_LIMIT) : hist,
    hi: Math.max(state.hi, nextPrice),
    lo: Math.min(state.lo, nextPrice),
  };
}

function withLog(
  state: SimState,
  label: string,
  value: string,
  tone: Tone,
): SimState {
  const entry = { id: state.nextLogId, label, value, tone };

  return {
    ...state,
    logs: [entry, ...state.logs].slice(0, LOG_LIMIT),
    nextLogId: state.nextLogId + 1,
  };
}

export function settleAtPrice(state: SimState, price: number): SimState {
  const position = state.position;

  if (!position) {
    return state;
  }

  const crossed =
    position.dir === "long" ? price <= position.liq : price >= position.liq;

  return crossed ? closePosition(state, "liquidation") : state;
}

export function closePosition(
  state: SimState,
  reason: "manual" | "liquidation",
): SimState {
  const position = state.position;

  if (!position) {
    return state;
  }

  const result = calc(
    position.entry,
    position.margin,
    position.leverage,
    state.price,
    position.dir,
  );
  const net = reason === "liquidation" ? -position.margin : result.net;
  const exitPrice = reason === "liquidation" ? position.liq : state.price;
  const balance = Math.max(0, state.balance + net);
  const dirLabel = position.dir === "long" ? "LONG" : "SHORT";

  const closed: SimState = {
    ...state,
    balance,
    position: null,
    justLiquidated: reason === "liquidation",
    banner:
      reason === "liquidation"
        ? {
            tone: "lose",
            title: "TERLIKUIDASI",
            detail: `Harga menyentuh ${fmtUSD(position.liq)} — posisi ${dirLabel} ${position.leverage}x ditutup paksa dan margin ${fmtUSD(position.margin, 0)} hangus. Saldo virtual: ${fmtUSD(balance, 0)}. Coba leverage lebih kecil, lalu buka posisi baru.`,
          }
        : {
            tone: net >= 0 ? "win" : "lose",
            title: `Posisi ${dirLabel} ${position.leverage}x ditutup`,
            detail: `Di ${fmtUSD(exitPrice)}. PnL bersih ${fmtSign(net)} (ROE ${fmtPct(result.roe)}). Saldo virtual sekarang ${fmtUSD(balance, 0)}.`,
          },
  };

  if (reason === "liquidation") {
    return withLog(
      closed,
      `LIKUIDASI ${dirLabel} ${position.leverage}x`,
      fmtSign(net),
      "negative",
    );
  }

  return withLog(
    closed,
    `Tutup ${dirLabel} ${position.leverage}x @ ${fmtUSD(exitPrice, 0)}`,
    fmtSign(net),
    net >= 0 ? "positive" : "negative",
  );
}

export function positionLog(
  state: SimState,
  dir: Direction,
  leverage: number,
  entry: number,
  margin: number,
): SimState {
  return withLog(
    state,
    `Buka ${dir === "long" ? "LONG" : "SHORT"} ${leverage}x @ ${fmtUSD(entry, 0)}`,
    `${fmtUSD(margin, 0)} margin`,
    "neutral",
  );
}

export function shockLog(state: SimState, magnitude: number): SimState {
  return withLog(
    state,
    "Lonjakan harga pasar",
    fmtPct(magnitude),
    magnitude >= 0 ? "positive" : "negative",
  );
}
