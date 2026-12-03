"use client";

import { AnimatePresence, m } from "motion/react";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import {
  MAX_LEVERAGE,
  MAX_MARGIN,
  MIN_LEVERAGE,
  MIN_MARGIN,
  PCT_OPTIONS,
} from "@/lib/sim/constants";
import { calc } from "@/lib/sim/engine";
import { fmtQty, fmtSign, fmtUSD } from "@/lib/sim/format";
import type { CalcResult, SimActions, SimState } from "@/lib/sim/types";
import {
  stateTransition,
  thumbTransition,
} from "./motion/motion-tokens";
import { Button, Label, LedgerRow, Status } from "./ui";

type OrderPanelProps = {
  state: SimState;
  result: CalcResult;
  actions: SimActions;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function OrderPanel({ state, result, actions }: OrderPanelProps) {
  const marginId = useId();
  const marginErrorId = useId();
  const leverageId = useId();
  const leverageErrorId = useId();
  const leverageRangeId = useId();
  const reasonId = useId();
  const directionGroupId = useId();

  const [marginEditing, setMarginEditing] = useState(false);
  const [leverageEditing, setLeverageEditing] = useState(false);
  const [marginDraft, setMarginDraft] = useState("");
  const [leverageDraft, setLeverageDraft] = useState("");

  const marginValue = marginEditing ? marginDraft : String(state.margin);
  const leverageValue = leverageEditing
    ? leverageDraft
    : String(state.leverage);

  const locked = state.position !== null;
  const exhausted = state.balance < MIN_MARGIN;
  const preview = locked
    ? result
    : calc(state.price, state.margin, state.leverage, state.price, state.dir);

  const marginParsed = Number.parseFloat(marginValue);
  const leverageParsed = Number.parseFloat(leverageValue);
  const marginValid =
    Number.isFinite(marginParsed) &&
    marginParsed >= MIN_MARGIN &&
    marginParsed <= MAX_MARGIN;
  const leverageValid =
    Number.isFinite(leverageParsed) &&
    leverageParsed >= MIN_LEVERAGE &&
    leverageParsed <= MAX_LEVERAGE;

  const orderDisabled = locked || exhausted || !marginValid || !leverageValid;

  const disabledReason = locked
    ? "Tutup posisi aktif dulu."
    : exhausted
      ? "Saldo virtual habis. Reset sesi untuk mulai lagi."
      : !marginValid
        ? `Margin harus antara ${fmtUSD(MIN_MARGIN, 0)} dan ${fmtUSD(MAX_MARGIN, 0)}.`
        : !leverageValid
          ? `Leverage harus antara ${MIN_LEVERAGE}x dan ${MAX_LEVERAGE}x.`
          : null;

  const commitMargin = (raw: string) => {
    const parsed = Number.parseFloat(raw);
    const next = Number.isFinite(parsed)
      ? clamp(parsed, MIN_MARGIN, MAX_MARGIN)
      : MIN_MARGIN;

    actions.setMargin(next);
    setMarginDraft(String(next));
  };

  const commitLeverage = (raw: string) => {
    const parsed = Number.parseFloat(raw);
    const next = Number.isFinite(parsed)
      ? clamp(parsed, MIN_LEVERAGE, MAX_LEVERAGE)
      : MIN_LEVERAGE;

    actions.setLeverage(next);
    setLeverageDraft(String(next));
  };

  const applyPercent = (percent: number) => {
    const margin = Math.min(
      MAX_MARGIN,
      Math.max(
        MIN_MARGIN,
        Math.round((state.balance * percent) / 100 / MIN_MARGIN) * MIN_MARGIN,
      ),
    );

    actions.setMargin(margin);
    setMarginDraft(String(margin));
  };

  const directionLabel = state.dir === "long" ? "Long" : "Short";
  const orderLabel = locked
    ? "Posisi sedang terbuka"
    : exhausted
      ? "Saldo virtual habis"
      : !marginValid
        ? "Periksa margin"
        : !leverageValid
          ? "Periksa leverage"
          : `Buka posisi ${directionLabel}`;

  return (
    <section
      aria-labelledby="order-panel-heading"
      className="order-2 border-t border-hairline bg-surface-soft p-4 md:order-3 md:border-l md:border-t-0"
    >
      <div className="mb-3.5">
        <h3
          id="order-panel-heading"
          className="text-base font-semibold text-ink"
        >
          Buka posisi
        </h3>
        <p className="mt-0.5 text-xs leading-relaxed text-ink-3">
          Order selalu dieksekusi di harga pasar saat ini.
        </p>
      </div>

      <AnimatePresence initial={false}>
        {exhausted ? (
          <m.div
            key="exhausted"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={stateTransition}
            className="mb-3 overflow-hidden"
          >
            <div className="rounded-card border border-warning/50 bg-warning-soft p-3.5">
              <p className="text-sm font-semibold text-warning-deep">
                Saldo virtual habis
              </p>
              <p className="mt-1 text-xs leading-relaxed text-ink-2">
                Margin minimum {fmtUSD(MIN_MARGIN, 0)}. Reset sesi untuk
                mengembalikan saldo dan chart ke kondisi awal.
              </p>
              <Button
                size="sm"
                fullWidth
                className="mt-2.5"
                onClick={actions.reset}
              >
                Reset sesi
              </Button>
            </div>
          </m.div>
        ) : null}
      </AnimatePresence>

      <div
        role="group"
        aria-label="Pilih arah posisi"
        className="relative grid grid-cols-2 gap-1 rounded-lg bg-surface-3 p-1"
      >
        {(["long", "short"] as const).map((dir) => {
          const active = state.dir === dir;
          const positive = dir === "long";

          return (
            <button
              key={dir}
              type="button"
              aria-pressed={active}
              disabled={locked}
              onClick={() => actions.setDir(dir)}
              className={cn(
                "relative min-h-11 rounded-lg px-2 py-2 text-[15px] font-bold leading-tight disabled:opacity-50",
                active
                  ? positive
                    ? "text-success"
                    : "text-error"
                  : "text-ink-3 hover:text-ink",
              )}
            >
              {active ? (
                <m.span
                  aria-hidden="true"
                  layoutId={`direction-indicator-${directionGroupId}`}
                  initial={false}
                  transition={thumbTransition}
                  className={cn(
                    "absolute inset-0 rounded-lg border",
                    positive
                      ? "border-success/40 bg-success/12"
                      : "border-error/40 bg-error/12",
                  )}
                />
              ) : null}
              <span className="relative z-10">
                {positive ? "Long" : "Short"}
                <small className="mt-0.5 block text-[11px] font-medium opacity-85">
                  {positive ? "Beli, harap naik" : "Jual, harap turun"}
                </small>
              </span>
            </button>
          );
        })}
      </div>

      <div className="pb-1 pt-4 text-center">
        <Label htmlFor={marginId} className="font-bold">
          Margin (USD)
        </Label>
        <div className="flex items-center justify-center gap-0.5">
          <span aria-hidden="true" className="text-[34px] font-bold text-ink-3">
            $
          </span>
          <input
            id={marginId}
            type="number"
            inputMode="decimal"
            min={MIN_MARGIN}
            max={MAX_MARGIN}
            step={MIN_MARGIN}
            value={marginValue}
            disabled={locked}
            aria-invalid={!marginValid}
            aria-describedby={!marginValid ? marginErrorId : undefined}
            onFocus={() => {
              setMarginEditing(true);
              setMarginDraft(String(state.margin));
            }}
            onChange={(event) => {
              const raw = event.target.value;
              setMarginDraft(raw);
              const parsed = Number.parseFloat(raw);
              if (
                Number.isFinite(parsed) &&
                parsed >= MIN_MARGIN &&
                parsed <= MAX_MARGIN
              ) {
                actions.setMargin(parsed);
              }
            }}
            onBlur={() => {
              setMarginEditing(false);
              commitMargin(marginDraft);
            }}
            className="min-h-[52px] w-[150px] border-0 bg-transparent p-0 text-center font-mono text-[40px] font-bold tabular-nums text-ink disabled:opacity-50"
          />
        </div>
        {!marginValid ? (
          <p id={marginErrorId} className="mt-0.5 text-xs text-error">
            Margin harus antara {fmtUSD(MIN_MARGIN, 0)} dan{" "}
            {fmtUSD(MAX_MARGIN, 0)}.
          </p>
        ) : null}
        <div className="mt-0.5 text-[13px] text-ink-3">
          <b className="font-mono text-ink">{fmtUSD(state.balance, 0)}</b> saldo
          virtual tersedia
        </div>
      </div>

      <div className="my-3.5 grid grid-cols-4 gap-2">
        {PCT_OPTIONS.map((percent) => (
          <Button
            key={percent}
            type="button"
            variant="secondary"
            size="sm"
            disabled={locked}
            onClick={() => applyPercent(percent)}
            className="w-full px-1"
          >
            {percent === 100 ? "Max" : `${percent}%`}
          </Button>
        ))}
      </div>

      <div className="mt-4">
        <div className="mb-0.5 flex items-center justify-between text-[14.5px] font-bold text-ink">
          <Label htmlFor={leverageId} className="text-[13px] font-bold">
            Leverage
          </Label>
          <span className="flex items-center gap-0.5 rounded-lg bg-surface-3 px-2.5 py-0.5">
            <input
              id={leverageId}
              type="number"
              inputMode="numeric"
              min={MIN_LEVERAGE}
              max={MAX_LEVERAGE}
              value={leverageValue}
              disabled={locked}
              aria-invalid={!leverageValid}
              aria-describedby={!leverageValid ? leverageErrorId : undefined}
              onFocus={() => {
                setLeverageEditing(true);
                setLeverageDraft(String(state.leverage));
              }}
              onChange={(event) => {
                const raw = event.target.value;
                setLeverageDraft(raw);
                const parsed = Number.parseFloat(raw);
                if (
                  Number.isFinite(parsed) &&
                  parsed >= MIN_LEVERAGE &&
                  parsed <= MAX_LEVERAGE
                ) {
                  actions.setLeverage(parsed);
                }
              }}
              onBlur={() => {
                setLeverageEditing(false);
                commitLeverage(leverageDraft);
              }}
              className="min-h-11 w-12 border-0 bg-transparent p-0 text-right font-mono text-[14.5px] font-bold tabular-nums text-ink disabled:opacity-50"
            />
            <span className="font-bold text-ink-3">x</span>
          </span>
        </div>
        <label htmlFor={leverageRangeId} className="sr-only">
          Slider leverage
        </label>
        <input
          id={leverageRangeId}
          type="range"
          min={MIN_LEVERAGE}
          max={MAX_LEVERAGE}
          step={1}
          value={state.leverage}
          disabled={locked}
          aria-valuetext={`${state.leverage}x`}
          onChange={(event) =>
            actions.setLeverage(Number.parseFloat(event.target.value))
          }
          className="h-11 w-full accent-link disabled:opacity-50"
        />
        {!leverageValid ? (
          <p id={leverageErrorId} className="mt-0.5 text-xs text-error">
            Leverage harus antara {MIN_LEVERAGE}x dan {MAX_LEVERAGE}x.
          </p>
        ) : null}
      </div>

      <div className="mt-2.5 border-t border-hairline pt-2.5">
        <LedgerRow label="Nilai posisi" value={fmtUSD(preview.notional)} />
        <LedgerRow
          label="Harga likuidasi (est.)"
          value={fmtUSD(preview.liq)}
          valueClassName="text-error"
        />
        <LedgerRow
          label="Fee buka dan tutup (est.)"
          value={fmtUSD(preview.fee)}
        />
        <LedgerRow label="Jumlah" value={fmtQty(preview.qty)} />
      </div>

      <Button
        type="button"
        variant={locked ? "secondary" : state.dir === "long" ? "long" : "short"}
        size="lg"
        fullWidth
        disabled={orderDisabled}
        aria-describedby={disabledReason ? reasonId : undefined}
        onClick={actions.open}
        className="mt-3.5"
      >
        {orderLabel}
      </Button>
      {disabledReason ? (
        <p id={reasonId} className="mt-2 text-xs leading-relaxed text-ink-3">
          {disabledReason}
        </p>
      ) : null}

      <AnimatePresence initial={false}>
        {state.banner ? (
          <m.div
            key="banner"
            role="status"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={stateTransition}
            className={cn(
              "mt-3.5 rounded-card border px-3.5 py-3 text-[13.5px] font-semibold leading-relaxed text-ink",
              state.banner.tone === "win"
                ? "border-success/50 bg-success/8"
                : "border-error/50 bg-error/8",
            )}
          >
            <p
              className={cn(
                "font-bold",
                state.banner.tone === "win" ? "text-success" : "text-error",
              )}
            >
              {state.banner.title}
            </p>
            <p className="font-normal">{state.banner.detail}</p>
          </m.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence initial={false}>
        {state.position ? (
          <m.div
            key="position"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={stateTransition}
            className="mt-3.5 overflow-hidden rounded-card border border-hairline-strong bg-surface px-3.5 py-3"
          >
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <b className="text-sm text-ink">Posisi terbuka</b>
              <Status tone={state.position.dir === "long" ? "positive" : "negative"}>
                {state.position.dir === "long" ? "Long" : "Short"}{" "}
                {state.position.leverage}x
              </Status>
            </div>
            <LedgerRow
              label="Harga entry"
              value={fmtUSD(state.position.entry)}
            />
            <LedgerRow label="Jumlah" value={fmtQty(state.position.qty)} />
            <LedgerRow
              label="Harga likuidasi"
              value={fmtUSD(state.position.liq)}
              valueClassName="text-error"
            />
            <LedgerRow
              label="PnL berjalan"
              value={`${fmtSign(result.net)} (bersih)`}
              tone={result.net >= 0 ? "positive" : "negative"}
            />
            <Button
              type="button"
              variant="danger"
              size="md"
              fullWidth
              onClick={actions.close}
              className="mt-2.5"
            >
              Tutup posisi
            </Button>
          </m.div>
        ) : null}
      </AnimatePresence>

      <div className="mt-3.5">
        <h4 className="mb-1.5 text-xs font-semibold text-ink-3">
          Riwayat sesi
        </h4>
        <ul aria-label="Riwayat sesi" className="text-[12.5px] text-ink-3">
          {state.logs.length === 0 ? (
            <li className="border-t border-dashed border-hairline py-2 leading-relaxed">
              Belum ada aktivitas. Atur margin dan leverage, lalu buka posisi
              untuk memulai.
            </li>
          ) : (
            state.logs.map((entry) => (
              <li
                key={entry.id}
                className="flex justify-between gap-2.5 border-t border-dashed border-hairline py-1.5"
              >
                <span>{entry.label}</span>
                <b
                  className={cn(
                    "whitespace-nowrap font-mono tabular-nums",
                    entry.tone === "positive" && "text-success",
                    entry.tone === "negative" && "text-error",
                    entry.tone === "neutral" && "text-ink-2",
                  )}
                >
                  {entry.value}
                </b>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="mt-4 border-t border-hairline pt-3">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          fullWidth
          onClick={actions.reset}
        >
          Reset sesi
        </Button>
      </div>
    </section>
  );
}
