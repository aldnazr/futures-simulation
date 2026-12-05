"use client";

import { useCallback, useMemo, useState } from "react";
import {
  DEFAULT_LEVERAGE,
  DEFAULT_MARGIN,
  INITIAL_PRICE,
  MAX_LEVERAGE,
  MIN_LEVERAGE,
} from "@/lib/sim/constants";
import { calc } from "@/lib/sim/engine";
import type { CalcResult, Direction } from "@/lib/sim/types";
import {
  buildLeverageRows,
  DEFAULT_RATE,
  riskFor,
  toMarginUSD,
  type CalculatorState,
  type LeverageRow,
  type MarginCurrency,
  type RiskMeta,
} from "./model";

const INITIAL_STATE: CalculatorState = {
  dir: "long",
  entry: INITIAL_PRICE,
  margin: DEFAULT_MARGIN,
  currency: "USD",
  rate: DEFAULT_RATE,
  leverage: DEFAULT_LEVERAGE,
  mark: INITIAL_PRICE,
};

export type CalculatorActions = {
  setDir: (dir: Direction) => void;
  setEntry: (entry: number) => void;
  setMargin: (margin: number) => void;
  setCurrency: (currency: MarginCurrency) => void;
  setRate: (rate: number) => void;
  setLeverage: (leverage: number) => void;
  setMark: (mark: number) => void;
  applyEntryPreset: (entry: number) => void;
};

export type LiquidationCalculator = {
  state: CalculatorState;
  actions: CalculatorActions;
  marginUSD: number;
  valid: boolean;
  result: CalcResult | null;
  distPct: number;
  distUSD: number;
  risk: RiskMeta;
  rows: LeverageRow[];
};

function nonNegative(value: number): number {
  return Number.isFinite(value) ? Math.max(0, value) : 0;
}

function clampLeverage(value: number): number {
  if (!Number.isFinite(value)) {
    return MIN_LEVERAGE;
  }

  return Math.min(
    MAX_LEVERAGE,
    Math.max(MIN_LEVERAGE, Math.round(value)),
  );
}

export function useLiquidationCalculator(): LiquidationCalculator {
  const [state, setState] = useState<CalculatorState>(INITIAL_STATE);

  const setDir = useCallback((dir: Direction) => {
    setState((current) => ({ ...current, dir }));
  }, []);

  const setEntry = useCallback((entry: number) => {
    setState((current) => ({ ...current, entry: nonNegative(entry) }));
  }, []);

  const setMargin = useCallback((margin: number) => {
    setState((current) => ({ ...current, margin: nonNegative(margin) }));
  }, []);

  const setCurrency = useCallback((currency: MarginCurrency) => {
    setState((current) => {
      if (current.currency === currency) {
        return current;
      }

      const usd = toMarginUSD(current.margin, current.currency, current.rate);
      const margin =
        currency === "IDR"
          ? Math.round(usd * current.rate)
          : Math.round(usd * 100) / 100;

      return { ...current, currency, margin };
    });
  }, []);

  const setRate = useCallback((rate: number) => {
    setState((current) => ({ ...current, rate: nonNegative(rate) }));
  }, []);

  const setLeverage = useCallback((leverage: number) => {
    setState((current) => ({
      ...current,
      leverage: clampLeverage(leverage),
    }));
  }, []);

  const setMark = useCallback((mark: number) => {
    setState((current) => ({ ...current, mark: nonNegative(mark) }));
  }, []);

  const applyEntryPreset = useCallback((entry: number) => {
    setState((current) => ({ ...current, entry, mark: entry }));
  }, []);

  const actions = useMemo<CalculatorActions>(
    () => ({
      setDir,
      setEntry,
      setMargin,
      setCurrency,
      setRate,
      setLeverage,
      setMark,
      applyEntryPreset,
    }),
    [
      setDir,
      setEntry,
      setMargin,
      setCurrency,
      setRate,
      setLeverage,
      setMark,
      applyEntryPreset,
    ],
  );

  const marginUSD = toMarginUSD(
    state.margin,
    state.currency,
    state.rate,
  );
  const valid = state.entry > 0 && marginUSD > 0;

  const result = useMemo(() => {
    if (!valid) {
      return null;
    }

    return calc(
      state.entry,
      marginUSD,
      state.leverage,
      state.mark,
      state.dir,
    );
  }, [valid, state.entry, marginUSD, state.leverage, state.mark, state.dir]);

  const distPct = result ? Math.abs(result.liqDist) : 0;
  const distUSD = result ? Math.abs(state.entry - result.liq) : 0;
  const risk = useMemo(() => riskFor(distPct), [distPct]);

  const rows = useMemo(
    () =>
      buildLeverageRows(
        state.entry,
        marginUSD,
        state.dir,
        state.leverage,
      ),
    [state.entry, marginUSD, state.dir, state.leverage],
  );

  return {
    state,
    actions,
    marginUSD,
    valid,
    result,
    distPct,
    distUSD,
    risk,
    rows,
  };
}
