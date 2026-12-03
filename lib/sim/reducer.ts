import {
  MAX_LEVERAGE,
  MAX_MARGIN,
  MAX_VOLATILITY,
  MIN_LEVERAGE,
  MIN_MARGIN,
  MIN_VOLATILITY,
  SPEEDS,
  TREND_OPTIONS,
} from "./constants";
import {
  advance,
  applyPriceMove,
  calc,
  closePosition,
  positionLog,
  settleAtPrice,
  shockLog,
} from "./engine";
import type { Direction, SimState, Tab } from "./types";

export type SimAction =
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
  | { type: "close"; reason: "manual" | "liquidation" };

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function openPosition(state: SimState): SimState {
  if (state.position || state.balance < MIN_MARGIN) {
    return state;
  }

  let margin = state.margin;
  if (margin > state.balance) {
    margin = Math.max(
      MIN_MARGIN,
      Math.floor(state.balance / MIN_MARGIN) * MIN_MARGIN,
    );
  }

  if (margin < MIN_MARGIN) {
    return state;
  }

  const result = calc(state.price, margin, state.leverage, state.price, state.dir);

  const opened: SimState = {
    ...state,
    margin,
    position: {
      dir: state.dir,
      entry: state.price,
      margin,
      leverage: state.leverage,
      qty: result.qty,
      liq: result.liq,
    },
    justLiquidated: false,
    banner: null,
  };

  return positionLog(opened, state.dir, state.leverage, state.price, margin);
}

export function simReducer(state: SimState, action: SimAction): SimState {
  switch (action.type) {
    case "tick": {
      if (action.randoms.length === 0) {
        return state;
      }

      const moved = advance(state, action.randoms);
      return settleAtPrice(moved, moved.price);
    }

    case "shock": {
      const signedMagnitude = action.sign * action.magnitude;
      const moved = applyPriceMove(
        state,
        state.price * (1 + signedMagnitude / 100),
      );
      const logged = shockLog(moved, signedMagnitude);

      return settleAtPrice(logged, logged.price);
    }

    case "set-dir":
      return state.position ? state : { ...state, dir: action.dir };

    case "set-margin":
      return state.position
        ? state
        : {
            ...state,
            margin: clamp(action.margin, MIN_MARGIN, MAX_MARGIN),
          };

    case "set-leverage":
      return state.position
        ? state
        : {
            ...state,
            leverage: clamp(action.leverage, MIN_LEVERAGE, MAX_LEVERAGE),
          };

    case "set-playing":
      return { ...state, playing: action.playing };

    case "set-speed":
      return {
        ...state,
        speed: clamp(
          action.speed,
          SPEEDS[0],
          SPEEDS[SPEEDS.length - 1],
        ),
      };

    case "set-volatility":
      return {
        ...state,
        volatility: clamp(
          action.volatility,
          MIN_VOLATILITY,
          MAX_VOLATILITY,
        ),
      };

    case "set-drift":
      return {
        ...state,
        drift: clamp(
          action.drift,
          TREND_OPTIONS[0].value,
          TREND_OPTIONS[TREND_OPTIONS.length - 1].value,
        ),
      };

    case "set-tab":
      return { ...state, tab: action.tab };

    case "open":
      return openPosition(state);

    case "close":
      return closePosition(state, action.reason);

    default:
      return state;
  }
}
