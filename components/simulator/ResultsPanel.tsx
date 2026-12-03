"use client";

import { AnimatePresence, m } from "motion/react";
import { cn } from "@/lib/cn";
import { RISK_DANGER_ROOM } from "@/lib/sim/constants";
import { riskLabel } from "@/lib/sim/engine";
import { fmtPct, fmtQty, fmtSign, fmtUSD } from "@/lib/sim/format";
import type { CalcResult, SimContext } from "@/lib/sim/types";
import { stateTransition } from "./motion/motion-tokens";
import { LedgerRow, Metric, TickerValue } from "./ui";
import { PnlCurveChart } from "./PnlCurveChart";

type ResultsPanelProps = {
  context: SimContext;
  result: CalcResult;
  room: number;
  price: number;
  justLiquidated: boolean;
};

export function ResultsPanel({
  context,
  result,
  room,
  price,
  justLiquidated,
}: ResultsPanelProps) {
  const directionLabel = context.dir === "long" ? "Long" : "Short";
  const subtitle = context.active
    ? `Posisi ${directionLabel} aktif, entry ${fmtUSD(context.entry)}, ${context.leverage}x leverage, margin ${fmtUSD(context.margin)}. Semua angka bergerak mengikuti chart.`
    : `Belum ada posisi terbuka. Ini skenario ${directionLabel} seandainya kamu membuka posisi di awal sesi (${fmtUSD(context.entry)}) dengan margin ${fmtUSD(context.margin)} dan leverage ${context.leverage}x.`;
  const positive = result.pnl >= 0;
  const riskTone =
    result.liquidated || room < RISK_DANGER_ROOM
      ? "negative"
      : ("neutral" as const);

  return (
    <section
      aria-labelledby="results-heading"
      className="mt-8 border-t border-hairline pt-10 md:mt-12 md:pt-12"
    >
      <h2 id="results-heading" className="text-title text-ink">
        Hasil simulasi
      </h2>
      <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed text-ink-3">
        {subtitle}
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div
          className={cn(
            "rounded-card border p-5",
            positive
              ? "border-success/45 bg-success/8"
              : "border-error/45 bg-error/8",
          )}
        >
          <div className="text-xs font-semibold text-ink-3">
            {context.active
              ? "PnL berjalan"
              : "PnL skenario dari harga awal sesi"}
          </div>
          <TickerValue
            value={fmtSign(result.pnl)}
            srLabel={`PnL ${fmtSign(result.pnl)}`}
            className={cn(
              "mt-1.5 block font-mono text-4xl font-bold leading-none tracking-tight sm:text-[42px]",
              positive ? "text-success" : "text-error",
            )}
          />
          <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm">
            <span className="text-ink-3">ROE</span>
            <TickerValue
              value={fmtPct(result.roe)}
              srLabel={`ROE ${fmtPct(result.roe)}`}
              className={cn(
                "font-mono font-semibold",
                result.roe >= 0 ? "text-success" : "text-error",
              )}
            />
            <span className="text-ink-3">dari margin</span>
          </div>

          <AnimatePresence initial={false}>
            {justLiquidated ? (
              <m.div
                key="liquidation"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={stateTransition}
                className="mt-3 rounded-card border border-error/50 bg-error/10 px-3.5 py-3 text-[13px] font-semibold leading-relaxed text-ink"
              >
                <b>Posisi terlikuidasi.</b> Harga menyentuh harga likuidasi. Di
                bursa asli, posisi ditutup paksa dan margin hangus.
              </m.div>
            ) : null}
          </AnimatePresence>
        </div>

        <div className="grid gap-4">
          <div className="grid grid-cols-1 gap-4 rounded-card border border-hairline bg-surface p-4 sm:grid-cols-3">
            <Metric
              label="Nilai posisi"
              value={fmtUSD(result.notional)}
              note="Margin x leverage"
            />
            <Metric
              label="Harga likuidasi"
              value={fmtUSD(result.liq)}
              note={`Berjarak ${fmtPct(result.liqDist)} dari entry`}
              tone={result.liquidated ? "negative" : "neutral"}
            />
            <Metric
              label="PnL bersih"
              value={fmtSign(result.net)}
              note="Setelah estimasi fee"
              tone={result.net >= 0 ? "positive" : "negative"}
            />
          </div>

          <div className="rounded-card border border-hairline bg-surface p-4">
            <h3 className="mb-1.5 text-xs font-semibold text-ink-3">
              Rincian skenario
            </h3>
            <LedgerRow label="Jumlah BTC" value={fmtQty(result.qty)} />
            <LedgerRow
              label="Estimasi fee (buka dan tutup)"
              value={fmtUSD(result.fee)}
            />
            <LedgerRow
              label="Pergerakan harga"
              value={fmtPct(result.move)}
              tone={result.move >= 0 ? "positive" : "negative"}
            />
            <LedgerRow
              label="Saldo akhir jika ditutup"
              value={fmtUSD(Math.max(0, context.margin + result.net))}
            />
            <LedgerRow
              label="Status risiko"
              value={riskLabel(room, result.liquidated)}
              tone={riskTone}
            />
          </div>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-[15px] font-semibold text-ink">
          Kurva PnL vs harga BTC
        </h3>
        <p className="mb-2 mt-0.5 text-[13.5px] leading-relaxed text-ink-3">
          {context.active
            ? "Kurva PnL untuk posisi aktifmu. Titik biru adalah harga live dari chart di atas dan bergerak mengikuti simulasi."
            : "Kurva PnL untuk skenario dari harga awal sesi. Titik biru adalah harga live dari chart di atas dan bergerak mengikuti simulasi."}
        </p>
        <PnlCurveChart context={context} result={result} price={price} />
      </div>
    </section>
  );
}
