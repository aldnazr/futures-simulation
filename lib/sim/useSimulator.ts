"use client";

import { useEffect, useMemo, useReducer } from "react";
import { SHOCK_MAX_PCT, SHOCK_MIN_PCT, TICK_MS } from "./constants";
import {
  calc,
  createInitialState,
  gauss,
  liqRoomPct,
  makeOrderBook,
} from "./engine";
import { simReducer } from "./reducer";
import type { SimActions, SimContext } from "./types";

export function useSimulator() {
  const [state, dispatch] = useReducer(
    simReducer,
    undefined,
    createInitialState,
  );

  useEffect(() => {
    if (!state.playing) {
      return;
    }

    const interval = window.setInterval(() => {
      const randoms = Array.from(
        { length: Math.max(1, Math.round(state.speed)) },
        () => gauss(),
      );
      dispatch({ type: "tick", randoms });
    }, TICK_MS);

    return () => window.clearInterval(interval);
  }, [state.playing, state.speed]);

  const orderBook = useMemo(
    () => makeOrderBook(state.price, state.tick),
    [state.price, state.tick],
  );

  const context = useMemo<SimContext>(
    () =>
      state.position
        ? {
            dir: state.position.dir,
            entry: state.position.entry,
            margin: state.position.margin,
            leverage: state.position.leverage,
            active: true,
          }
        : {
            dir: state.dir,
            entry: state.open,
            margin: state.margin,
            leverage: state.leverage,
            active: false,
          },
    [
      state.dir,
      state.leverage,
      state.margin,
      state.open,
      state.position,
    ],
  );

  const result = useMemo(
    () =>
      calc(
        context.entry,
        context.margin,
        context.leverage,
        state.price,
        context.dir,
      ),
    [context, state.price],
  );

  const room = useMemo(
    () => liqRoomPct(context, result, state.price),
    [context, result, state.price],
  );

  const actions = useMemo<SimActions>(
    () => ({
      setDir: (dir) => dispatch({ type: "set-dir", dir }),
      setMargin: (margin) => dispatch({ type: "set-margin", margin }),
      setLeverage: (leverage) =>
        dispatch({ type: "set-leverage", leverage }),
      setPlaying: (playing) => dispatch({ type: "set-playing", playing }),
      setSpeed: (speed) => dispatch({ type: "set-speed", speed }),
      setVolatility: (volatility) =>
        dispatch({ type: "set-volatility", volatility }),
      setDrift: (drift) => dispatch({ type: "set-drift", drift }),
      setTab: (tab) => dispatch({ type: "set-tab", tab }),
      open: () => dispatch({ type: "open" }),
      close: () => dispatch({ type: "close", reason: "manual" }),
      shock: () => {
        const magnitude =
          SHOCK_MIN_PCT + Math.random() * (SHOCK_MAX_PCT - SHOCK_MIN_PCT);
        const sign = Math.random() < 0.5 ? -1 : 1;
        dispatch({ type: "shock", magnitude, sign });
      },
    }),
    [],
  );

  return { state, orderBook, context, result, room, actions };
}
