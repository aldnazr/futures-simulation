"use client";

import { useEffect, useMemo } from "react";
import { TICK_MS } from "./constants";
import { calc, gauss, liqRoomPct, makeOrderBook } from "./engine";
import { useSimStore } from "./store";
import type { SimContext } from "./types";

export function useSimulator() {
  const state = useSimStore((store) => store.state);
  const tick = useSimStore((store) => store.tick);
  const actions = useSimStore((store) => store.actions);

  useEffect(() => {
    if (!state.playing) {
      return;
    }

    const interval = window.setInterval(() => {
      const randoms = Array.from(
        { length: Math.max(1, Math.round(state.speed)) },
        () => gauss(),
      );
      tick(randoms);
    }, TICK_MS);

    return () => window.clearInterval(interval);
  }, [state.playing, state.speed, tick]);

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

  return { state, orderBook, context, result, room, actions };
}
