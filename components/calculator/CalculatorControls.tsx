"use client";

import { useEffect, useId, useState } from "react";
import { Button, Label, SegmentedControl } from "@/components/simulator/ui";
import { cn } from "@/lib/cn";
import {
  ENTRY_PRESETS,
  IDR_MARGIN_PRESETS,
  LEVERAGE_PRESETS,
  RATE_PRESETS,
  USD_MARGIN_PRESETS,
  fmtIDR,
  type CalculatorState,
  type MarginCurrency,
} from "@/lib/calculator/model";
import type { CalculatorActions } from "@/lib/calculator/useLiquidationCalculator";
import { MAX_LEVERAGE, MIN_LEVERAGE } from "@/lib/sim/constants";
import { fmtUSD } from "@/lib/sim/format";

type CalculatorControlsProps = {
  state: CalculatorState;
  actions: CalculatorActions;
  marginUSD: number;
};

type NumberFieldProps = {
  id: string;
  value: number;
  onChange: (value: number) => void;
  prefix: string;
  suffix: string;
  step?: number;
  invalid?: boolean;
  describedBy?: string;
};

function NumberField({
  id,
  value,
  onChange,
  prefix,
  suffix,
  step,
  invalid = false,
  describedBy,
}: NumberFieldProps) {
  const [draft, setDraft] = useState(() => (value > 0 ? String(value) : ""));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(value > 0 ? String(value) : "");
    }
  }, [value, focused]);

  return (
    <div
      className={cn(
        "mt-1.5 flex items-stretch overflow-hidden rounded-lg border bg-surface-soft transition-colors focus-within:ring-2 focus-within:ring-focus focus-within:ring-offset-2 focus-within:ring-offset-canvas",
        invalid
          ? "border-error"
          : "border-hairline-strong focus-within:border-link",
      )}
    >
      <span
        aria-hidden="true"
        className="flex items-center border-r border-hairline px-3 text-sm font-semibold text-ink-3"
      >
        {prefix}
      </span>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min="0"
        step={step}
        value={draft}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(event) => {
          const raw = event.target.value;
          setDraft(raw);
          const parsed = Number.parseFloat(raw);
          onChange(Number.isFinite(parsed) ? parsed : 0);
        }}
        className="min-h-11 w-full min-w-0 flex-1 border-0 bg-transparent px-3 font-mono text-base font-semibold tabular-nums text-ink focus-visible:outline-none"
      />
      <span
        aria-hidden="true"
        className="flex items-center border-l border-hairline px-3 text-[11px] font-semibold uppercase tracking-wide text-ink-3"
      >
        {suffix}
      </span>
    </div>
  );
}

const CURRENCY_OPTIONS: ReadonlyArray<{
  value: MarginCurrency;
  label: string;
}> = [
  { value: "USD", label: "USD $" },
  { value: "IDR", label: "IDR Rp" },
];

const DIRECTION_OPTIONS = [
  { value: "long" as const, label: "Long", tone: "positive" as const },
  { value: "short" as const, label: "Short", tone: "negative" as const },
];

function idrPresetLabel(value: number): string {
  if (value >= 1000000) {
    return `Rp${value / 1000000} jt`;
  }

  return `Rp${value / 1000} rb`;
}

export function CalculatorControls({
  state,
  actions,
  marginUSD,
}: CalculatorControlsProps) {
  const entryId = useId();
  const marginId = useId();
  const rateId = useId();
  const leverageId = useId();
  const markId = useId();
  const entryHintId = useId();
  const marginHintId = useId();
  const markHintId = useId();

  const isIDR = state.currency === "IDR";
  const marginInvalid = state.margin <= 0 || marginUSD <= 0;
  const equivalence =
    state.rate > 0
      ? isIDR
        ? `Modal kamu ${fmtIDR(state.margin)} = ${fmtUSD(marginUSD, 2)} USDT, kurs ${fmtIDR(state.rate)} per USD.`
        : `Modal kamu ${fmtUSD(state.margin, 2)} = ${fmtIDR(state.margin * state.rate)}, kurs ${fmtIDR(state.rate)} per USD.`
      : "Isi kurs USD ke IDR supaya nilai modal bisa ditampilkan.";

  return (
    <section
      aria-labelledby="calculator-controls-heading"
      className="rounded-panel border border-hairline bg-surface p-5 shadow-level-3"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="calculator-controls-heading"
          className="text-sm font-semibold text-ink"
        >
          Input posisi
        </h2>
        <span className="font-mono text-[11px] text-ink-3">
          margin terisolasi
        </span>
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <Label>Arah posisi</Label>
          <SegmentedControl
            label="Arah posisi"
            value={state.dir}
            options={DIRECTION_OPTIONS}
            onChange={actions.setDir}
            className="mt-1.5 w-full [&>button]:flex-1"
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <Label htmlFor={entryId}>Harga BTC saat entry</Label>
            <span className="text-[11px] text-ink-3">harga buka posisi</span>
          </div>
          <NumberField
            id={entryId}
            value={state.entry}
            onChange={actions.setEntry}
            prefix="$"
            suffix="USD"
            step={100}
            invalid={state.entry <= 0}
            describedBy={state.entry <= 0 ? entryHintId : undefined}
          />
          {state.entry <= 0 ? (
            <p id={entryHintId} className="mt-1.5 text-xs text-error">
              Harga entry harus lebih besar dari nol.
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {ENTRY_PRESETS.map((value) => (
              <Button
                key={value}
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => actions.applyEntryPreset(value)}
                className="px-2.5 font-mono text-[12.5px]"
              >
                {fmtUSD(value, 0)}
              </Button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Label htmlFor={marginId}>Modal margin</Label>
            <SegmentedControl
              label="Mata uang margin"
              value={state.currency}
              options={CURRENCY_OPTIONS}
              onChange={actions.setCurrency}
              className="[&>button]:px-2.5 [&>button]:text-[12.5px]"
            />
          </div>
          <NumberField
            id={marginId}
            value={state.margin}
            onChange={actions.setMargin}
            prefix={isIDR ? "Rp" : "$"}
            suffix={isIDR ? "IDR" : "USDT"}
            step={isIDR ? 10000 : 10}
            invalid={marginInvalid}
            describedBy={marginInvalid ? marginHintId : undefined}
          />
          {marginInvalid ? (
            <p id={marginHintId} className="mt-1.5 text-xs text-error">
              {isIDR && state.rate <= 0
                ? "Isi kurs USD ke IDR lebih besar dari nol."
                : "Modal margin harus lebih besar dari nol."}
            </p>
          ) : null}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(isIDR ? IDR_MARGIN_PRESETS : USD_MARGIN_PRESETS).map((value) => (
              <Button
                key={value}
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => actions.setMargin(value)}
                className="px-2.5 font-mono text-[12.5px]"
              >
                {isIDR ? idrPresetLabel(value) : fmtUSD(value, 0)}
              </Button>
            ))}
          </div>
          <p className="mt-2 rounded-card border border-link/25 bg-link/8 px-3 py-2 text-[12.5px] leading-relaxed text-ink">
            {equivalence}
          </p>

          {isIDR ? (
            <div className="mt-2.5 rounded-card border border-dashed border-hairline-strong bg-surface-soft p-3">
              <div className="flex items-baseline justify-between gap-3">
                <Label htmlFor={rateId}>Kurs USD ke IDR</Label>
                <span className="text-[11px] text-ink-3">
                  sesuaikan dengan kurs kamu
                </span>
              </div>
              <NumberField
                id={rateId}
                value={state.rate}
                onChange={actions.setRate}
                prefix="1 USD ="
                suffix="IDR"
                step={50}
                invalid={state.rate <= 0}
              />
              <div className="mt-2 flex flex-wrap gap-1.5">
                {RATE_PRESETS.map((value) => (
                  <Button
                    key={value}
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => actions.setRate(value)}
                    className="px-2.5 font-mono text-[12.5px]"
                  >
                    {fmtIDR(value)}
                  </Button>
                ))}
              </div>
              <p className="mt-2 text-[11.5px] leading-relaxed text-ink-3">
                Kurs bawaan Rp16.500 hanya contoh. Semua hitungan memakai nilai
                USD hasil konversi ini.
              </p>
            </div>
          ) : null}
        </div>

        <div>
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor={leverageId}>Leverage</Label>
            <output
              htmlFor={leverageId}
              className="font-mono text-lg font-bold tabular-nums text-ink"
            >
              {state.leverage}x
            </output>
          </div>
          <input
            id={leverageId}
            type="range"
            min={MIN_LEVERAGE}
            max={MAX_LEVERAGE}
            step={1}
            value={state.leverage}
            aria-valuetext={`${state.leverage}x`}
            onChange={(event) =>
              actions.setLeverage(Number.parseFloat(event.target.value))
            }
            className="mt-2 h-11 w-full cursor-pointer accent-link"
          />
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {LEVERAGE_PRESETS.map((value) => {
              const active = state.leverage === value;

              return (
                <Button
                  key={value}
                  type="button"
                  variant={active ? "primary" : "secondary"}
                  size="sm"
                  aria-pressed={active}
                  onClick={() => actions.setLeverage(value)}
                  className="min-w-11 flex-1 px-1 font-mono"
                >
                  {value}x
                </Button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-3">
            <Label htmlFor={markId}>Harga pasar sekarang</Label>
            <span className="text-[11px] text-ink-3">cek status posisi</span>
          </div>
          <NumberField
            id={markId}
            value={state.mark}
            onChange={actions.setMark}
            prefix="$"
            suffix="USD"
            step={100}
            describedBy={markHintId}
          />
          <p
            id={markHintId}
            className="mt-1.5 text-[11.5px] leading-relaxed text-ink-3"
          >
            Isi harga BTC terkini untuk melihat PnL berjalan dan seberapa dekat
            posisi ke likuidasi.
          </p>
        </div>
      </div>
    </section>
  );
}
