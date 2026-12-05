"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type UseFormReturn } from "react-hook-form";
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
import {
  calculatorSchema,
  type CalculatorFormValues,
} from "./schema";

const INITIAL_STATE: CalculatorFormValues = {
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
  setMargin: (margin: number) => void;
  setCurrency: (currency: MarginCurrency) => void;
  setRate: (rate: number) => void;
  setLeverage: (leverage: number) => void;
  applyEntryPreset: (entry: number) => void;
};

export type LiquidationCalculator = {
  form: UseFormReturn<CalculatorFormValues>;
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

function toNumber(value: unknown): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : 0;
  }

  if (typeof value === "string") {
    const parsed = Number.parseFloat(value);

    return Number.isFinite(parsed) ? parsed : 0;
  }

  return 0;
}

function clampLeverage(value: number): number {
  return Math.min(
    MAX_LEVERAGE,
    Math.max(MIN_LEVERAGE, Math.round(value)),
  );
}

function normalize(
  values: Partial<CalculatorFormValues> | undefined,
): CalculatorFormValues {
  return {
    dir: values?.dir === "short" ? "short" : "long",
    entry: toNumber(values?.entry),
    margin: toNumber(values?.margin),
    currency: values?.currency === "IDR" ? "IDR" : "USD",
    rate: toNumber(values?.rate),
    leverage: clampLeverage(toNumber(values?.leverage)),
    mark: toNumber(values?.mark),
  };
}

export function useLiquidationCalculator(): LiquidationCalculator {
  const form = useForm<CalculatorFormValues>({
    resolver: zodResolver(calculatorSchema),
    mode: "onChange",
    defaultValues: INITIAL_STATE,
  });

  const values = normalize(form.watch());
  const parsed = calculatorSchema.safeParse(values);
  const valid = parsed.success;
  const state = parsed.success ? parsed.data : values;

  const marginUSD = toMarginUSD(state.margin, state.currency, state.rate);

  const result = valid
    ? calc(
        state.entry,
        marginUSD,
        state.leverage,
        state.mark,
        state.dir,
      )
    : null;

  const distPct = result ? Math.abs(result.liqDist) : 0;
  const distUSD = result ? Math.abs(state.entry - result.liq) : 0;
  const risk = riskFor(distPct);
  const rows = buildLeverageRows(
    state.entry,
    marginUSD,
    state.dir,
    state.leverage,
  );

  const setDir = (dir: Direction) => {
    form.setValue("dir", dir, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const setMargin = (margin: number) => {
    form.setValue("margin", margin, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const setCurrency = (currency: MarginCurrency) => {
    const current = normalize(form.getValues());

    if (current.currency === currency) {
      return;
    }

    const usd = toMarginUSD(current.margin, current.currency, current.rate);
    const margin =
      currency === "IDR"
        ? Math.round(usd * current.rate)
        : Math.round(usd * 100) / 100;

    form.setValue("currency", currency, {
      shouldValidate: true,
      shouldDirty: true,
    });
    form.setValue("margin", margin, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const setRate = (rate: number) => {
    form.setValue("rate", rate, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const setLeverage = (leverage: number) => {
    form.setValue("leverage", clampLeverage(leverage), {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const applyEntryPreset = (entry: number) => {
    form.setValue("entry", entry, {
      shouldValidate: true,
      shouldDirty: true,
    });
    form.setValue("mark", entry, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  return {
    form,
    state,
    actions: {
      setDir,
      setMargin,
      setCurrency,
      setRate,
      setLeverage,
      applyEntryPreset,
    },
    marginUSD,
    valid,
    result,
    distPct,
    distUSD,
    risk,
    rows,
  };
}
