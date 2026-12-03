"use client";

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
import { StatRow } from "./ui";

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
  const leverageId = useId();
  const leverageRangeId = useId();
  const [marginEditing, setMarginEditing] = useState(false);
  const [leverageEditing, setLeverageEditing] = useState(false);
  const [marginDraft, setMarginDraft] = useState("");
  const [leverageDraft, setLeverageDraft] = useState("");
  const marginValue = marginEditing ? marginDraft : String(state.margin);
  const leverageValue = leverageEditing
    ? leverageDraft
    : String(state.leverage);

  const locked = state.position !== null;
  const preview = locked
    ? result
    : calc(state.price, state.margin, state.leverage, state.price, state.dir);
  const marginDraftValue = Number.parseFloat(marginValue);
  const leverageDraftValue = Number.parseFloat(leverageValue);
  const marginDraftValid =
    Number.isFinite(marginDraftValue) &&
    marginDraftValue >= MIN_MARGIN &&
    marginDraftValue <= MAX_MARGIN;
  const leverageDraftValid =
    Number.isFinite(leverageDraftValue) &&
    leverageDraftValue >= MIN_LEVERAGE &&
    leverageDraftValue <= MAX_LEVERAGE;
  const orderDisabled =
    locked ||
    state.balance < MIN_MARGIN ||
    state.margin < MIN_MARGIN ||
    !marginDraftValid ||
    !leverageDraftValid;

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
    const margin = Math.max(
      MIN_MARGIN,
      Math.round(
        (state.balance * percent) / 100 / MIN_MARGIN,
      ) * MIN_MARGIN,
    );

    actions.setMargin(margin);
    setMarginDraft(String(margin));
  };

  const directionLabel = state.dir === "long" ? "Long" : "Short";
  const orderLabel = locked
    ? "● Posisi Sedang Terbuka"
    : `Buka Posisi ${directionLabel}`;

  return (
    <section
      aria-label="Panel order"
      className="border-t border-hairline bg-surface-soft p-4 md:border-t-0 md:border-l"
    >
      <div className="mb-3.5 flex items-center gap-1.5">
        <button
          type="button"
          aria-pressed={state.tab === "market"}
          onClick={() => actions.setTab("market")}
          className={cn(
            "rounded-full px-3.5 py-1.5 text-sm font-bold",
            state.tab === "market"
              ? "bg-surface-3 text-ink"
              : "text-ink-3 hover:text-ink",
          )}
        >
          Market
        </button>
        <button
          type="button"
          aria-pressed={state.tab === "limit"}
          onClick={() => actions.setTab("limit")}
          className={cn(
            "rounded-full px-3.5 py-1.5 text-sm font-bold",
            state.tab === "limit"
              ? "bg-surface-3 text-ink"
              : "text-ink-3 hover:text-ink",
          )}
        >
          Limit
        </button>
        <span className="ml-auto px-1 font-black tracking-widest text-ink-4">
          •••
        </span>
      </div>

      {state.tab === "limit" ? (
        <p className="-mt-1.5 mb-3 rounded-lg bg-warning-soft px-2.5 py-2 text-xs text-warning-deep">
          Mode Limit tidak dipakai di simulasi ini — posisi selalu dibuka di
          harga chart saat ini (market).
        </p>
      ) : null}

      <div
        role="group"
        aria-label="Pilih arah posisi"
        className="grid grid-cols-2 gap-1 rounded-xl bg-surface-3 p-1"
      >
        <button
          type="button"
          aria-pressed={state.dir === "long"}
          disabled={locked}
          onClick={() => actions.setDir("long")}
          className={cn(
            "min-h-9 rounded-lg px-2 py-2.5 text-[15.5px] font-extrabold leading-tight disabled:cursor-not-allowed disabled:opacity-50",
            state.dir === "long"
              ? "bg-success/15 text-success"
              : "text-ink-3",
          )}
        >
          Long
          <small className="mt-0.5 block text-[11px] font-semibold opacity-85">
            Beli — harap naik
          </small>
        </button>
        <button
          type="button"
          aria-pressed={state.dir === "short"}
          disabled={locked}
          onClick={() => actions.setDir("short")}
          className={cn(
            "min-h-9 rounded-lg px-2 py-2.5 text-[15.5px] font-extrabold leading-tight disabled:cursor-not-allowed disabled:opacity-50",
            state.dir === "short"
              ? "bg-error/15 text-error"
              : "text-ink-3",
          )}
        >
          Short
          <small className="mt-0.5 block text-[11px] font-semibold opacity-85">
            Jual — harap turun
          </small>
        </button>
      </div>

      <div className="pt-4.5 pb-1 text-center">
        <label
          htmlFor={marginId}
          className="text-[13px] font-bold tracking-wide text-ink-3"
        >
          MARGIN (USD)
        </label>
        <div className="flex items-center justify-center gap-0.5">
          <span className="text-[34px] font-extrabold text-ink-4">$</span>
          <input
            id={marginId}
            type="number"
            inputMode="decimal"
            min={MIN_MARGIN}
            max={MAX_MARGIN}
            step={MIN_MARGIN}
            value={marginValue}
            disabled={locked}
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
            className="min-h-[52px] w-[150px] border-0 bg-transparent p-0 text-center font-mono text-[40px] font-extrabold tabular-nums text-ink disabled:opacity-50"
          />
        </div>
        <div className="text-[13px] text-ink-3">
          <b className="font-mono text-ink">{fmtUSD(state.balance, 0)}</b>{" "}
          saldo virtual tersedia
        </div>
      </div>

      <div className="my-3.5 grid grid-cols-4 gap-2">
        {PCT_OPTIONS.map((percent) => (
          <button
            key={percent}
            type="button"
            disabled={locked}
            onClick={() => applyPercent(percent)}
            className="min-h-9 rounded-[10px] border border-hairline-strong px-1 py-2 text-[13.5px] font-bold text-ink hover:border-link disabled:cursor-not-allowed disabled:opacity-50"
          >
            {percent === 100 ? "Max" : `${percent}%`}
          </button>
        ))}
      </div>

      <div className="mt-4">
        <div className="mb-0.5 flex items-center justify-between text-[14.5px] font-bold text-ink">
          <label htmlFor={leverageId}>Leverage</label>
          <span className="flex items-center gap-0.5 rounded-lg bg-surface-3 px-2.5 py-0.5">
            <input
              id={leverageId}
              type="number"
              inputMode="numeric"
              min={MIN_LEVERAGE}
              max={MAX_LEVERAGE}
              value={leverageValue}
              disabled={locked}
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
              className="min-h-8 w-10 border-0 bg-transparent p-0 text-right font-mono text-[14.5px] font-extrabold tabular-nums text-ink disabled:opacity-50"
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
          onChange={(event) =>
            actions.setLeverage(Number.parseFloat(event.target.value))
          }
          className="w-full accent-link disabled:cursor-not-allowed disabled:opacity-50"
        />
      </div>

      <div className="mt-2.5 border-t border-hairline pt-2.5">
        <StatRow label="Nilai posisi" value={fmtUSD(preview.notional)} />
        <StatRow
          label="Harga likuidasi (est.)"
          value={fmtUSD(preview.liq)}
          valueClassName="text-error"
        />
        <StatRow
          label="Fee buka + tutup (est.)"
          value={fmtUSD(preview.fee)}
        />
      </div>

      <button
        type="button"
        disabled={orderDisabled}
        onClick={actions.open}
        className={cn(
          "mt-3.5 w-full rounded-xl p-3.5 text-[16.5px] font-extrabold transition-colors disabled:cursor-not-allowed disabled:opacity-50",
          locked
            ? "bg-surface-3 text-ink-3"
            : state.dir === "long"
              ? "bg-success text-canvas"
              : "bg-error text-canvas",
        )}
      >
        {orderLabel}
      </button>

      {state.banner ? (
        <div
          role="status"
          className={cn(
            "mt-3.5 rounded-xl border px-3.5 py-3 text-[13.5px] font-semibold leading-relaxed text-ink",
            state.banner.tone === "win"
              ? "border-success/50 bg-success/10"
              : "border-error/50 bg-error/10",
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
          <p>{state.banner.detail}</p>
        </div>
      ) : null}

      {state.position ? (
        <div className="mt-3.5 rounded-xl border border-hairline-strong bg-surface px-3.5 py-3">
          <div className="mb-1.5 flex items-center justify-between">
            <b className="text-sm text-ink">Posisi Terbuka</b>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-[11.5px] font-extrabold uppercase tracking-wide",
                state.position.dir === "long"
                  ? "bg-success/15 text-success"
                  : "bg-error/15 text-error",
              )}
            >
              {state.position.dir === "long" ? "Long" : "Short"}{" "}
              {state.position.leverage}x
            </span>
          </div>
          <StatRow label="Harga entry" value={fmtUSD(state.position.entry)} />
          <StatRow label="Jumlah" value={fmtQty(state.position.qty)} />
          <StatRow
            label="Harga likuidasi"
            value={fmtUSD(state.position.liq)}
            valueClassName="text-error"
          />
          <StatRow
            label="PnL berjalan"
            value={`${fmtSign(result.net)} (bersih)`}
            valueClassName={result.net >= 0 ? "text-success" : "text-error"}
          />
          <button
            type="button"
            onClick={actions.close}
            className="mt-2.5 w-full rounded-[10px] border border-error/55 bg-error/10 py-2.5 text-[14.5px] font-extrabold text-error hover:bg-error/20"
          >
            Tutup Posisi
          </button>
        </div>
      ) : null}

      <div className="mt-3.5">
        <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wider text-ink-4">
          Riwayat Sesi
        </h4>
        <ul className="text-[12.5px] text-ink-3">
          {state.logs.length === 0 ? (
            <li className="text-ink-4">
              Belum ada aktivitas. Atur posisi lalu klik tombol buka posisi.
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
    </section>
  );
}
