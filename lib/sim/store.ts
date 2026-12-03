import { create } from "zustand";
import {
  MAX_LEVERAGE,
  MAX_MARGIN,
  MAX_VOLATILITY,
  MIN_LEVERAGE,
  MIN_MARGIN,
  MIN_VOLATILITY,
  SHOCK_MAX_PCT,
  SHOCK_MIN_PCT,
  SPEEDS,
  TREND_OPTIONS,
} from "./constants";
import {
  advance,
  applyPriceMove,
  calc,
  closePosition,
  createInitialState,
  positionLog,
  settleAtPrice,
  shockLog,
} from "./engine";
import type { SimActions, SimState } from "./types";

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

type SimStore = {
  state: SimState;
  tick: (randoms: number[]) => void;
  actions: SimActions;
};

export const useSimStore = create<SimStore>()((set) => {
  const update = (updater: (state: SimState) => SimState) =>
    set((store) => {
      const next = updater(store.state);

      return next === store.state ? store : { state: next };
    });

  return {
    state: createInitialState(),

    tick: (randoms) => {
      update((state) => {
        if (randoms.length === 0) {
          return state;
        }

        const moved = advance(state, randoms);

        return settleAtPrice(moved, moved.price);
      });
    },

    actions: {
      setDir: (dir) =>
        update((state) => (state.position ? state : { ...state, dir })),

      setMargin: (margin) =>
        update((state) =>
          state.position
            ? state
            : { ...state, margin: clamp(margin, MIN_MARGIN, MAX_MARGIN) },
        ),

      setLeverage: (leverage) =>
        update((state) =>
          state.position
            ? state
            : {
                ...state,
                leverage: clamp(leverage, MIN_LEVERAGE, MAX_LEVERAGE),
              },
        ),

      setPlaying: (playing) => update((state) => ({ ...state, playing })),

      setSpeed: (speed) =>
        update((state) => ({
          ...state,
          speed: clamp(speed, SPEEDS[0], SPEEDS[SPEEDS.length - 1]),
        })),

      setVolatility: (volatility) =>
        update((state) => ({
          ...state,
          volatility: clamp(volatility, MIN_VOLATILITY, MAX_VOLATILITY),
        })),

      setDrift: (drift) =>
        update((state) => ({
          ...state,
          drift: clamp(
            drift,
            TREND_OPTIONS[0].value,
            TREND_OPTIONS[TREND_OPTIONS.length - 1].value,
          ),
        })),

      open: () => update(openPosition),

      close: () => update((state) => closePosition(state, "manual")),

      shock: () => {
        update((state) => {
          const magnitude =
            SHOCK_MIN_PCT + Math.random() * (SHOCK_MAX_PCT - SHOCK_MIN_PCT);
          const sign: 1 | -1 = Math.random() < 0.5 ? -1 : 1;
          const signedMagnitude = sign * magnitude;
          const moved = applyPriceMove(
            state,
            state.price * (1 + signedMagnitude / 100),
          );
          const logged = shockLog(moved, signedMagnitude);

          return settleAtPrice(logged, logged.price);
        });
      },

      reset: () => update(createInitialState),
    },
  };
});
