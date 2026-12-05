import { Status, Metric, TickerValue } from "@/components/simulator/ui";
import { cn } from "@/lib/cn";
import type { CalculatorState, RiskMeta } from "@/lib/calculator/model";
import { fmtIDR } from "@/lib/calculator/model";
import type { CalcResult } from "@/lib/sim/types";
import {
  fmtPct,
  fmtPlainPct,
  fmtQty,
  fmtSign,
  fmtUSD,
} from "@/lib/sim/format";
import { PriceMap } from "./PriceMap";

type CalculatorResultsProps = {
  state: CalculatorState;
  result: CalcResult | null;
  marginUSD: number;
  valid: boolean;
  distPct: number;
  distUSD: number;
  risk: RiskMeta;
};

const HERO_CLASS: Record<RiskMeta["level"], string> = {
  safe: "border-success/45 bg-success/8",
  warn: "border-warning/45 bg-warning-soft",
  danger: "border-error/45 bg-error/8",
};

const DOT_CLASS = {
  safe: "bg-success",
  warn: "bg-warning",
  danger: "bg-error",
  neutral: "bg-ink-4",
} as const;

const TITLE_CLASS = {
  safe: "text-success",
  warn: "text-warning-deep",
  danger: "text-error",
  neutral: "text-ink",
} as const;

export function CalculatorResults({
  state,
  result,
  marginUSD,
  valid,
  distPct,
  distUSD,
  risk,
}: CalculatorResultsProps) {
  const isIDR = state.currency === "IDR";
  const directionWord = state.dir === "long" ? "turun" : "naik";
  const directionLabel = state.dir === "long" ? "LONG" : "SHORT";
  const liqText = result
    ? fmtUSD(result.liq, result.liq < 1000 ? 2 : 0)
    : "-";

  const maxLoss = isIDR
    ? `-${fmtIDR(state.margin)}`
    : `-${fmtUSD(state.margin, 2)}`;
  const maxLossNote = isIDR
    ? `Sekitar -${fmtUSD(marginUSD, 2)} dari margin terisolasi.`
    : `Sekitar -${fmtIDR(state.margin * state.rate)} dari margin terisolasi.`;

  let statusTone: keyof typeof DOT_CLASS = "neutral";
  let statusTitle = "Lengkapi input";
  let statusDetail =
    "Isi harga entry dan modal margin yang valid untuk melihat posisi terhadap likuidasi.";

  if (valid && result) {
    const remaining =
      state.dir === "long"
        ? state.mark - result.liq
        : result.liq - state.mark;
    const remainingPct = state.entry > 0 ? (remaining / state.entry) * 100 : 0;
    const pnlText = fmtSign(result.pnl, 2);

    if (result.liquidated) {
      statusTone = "danger";
      statusTitle = "Posisi sudah terlikuidasi di harga sekarang";
      statusDetail = `Harga pasar ${fmtUSD(state.mark)} sudah melewati harga likuidasi ${fmtUSD(result.liq)}. Di margin terisolasi, seluruh margin ${fmtUSD(marginUSD, 2)} hilang.`;
    } else if (remainingPct < 2) {
      statusTone = "danger";
      statusTitle = "Kritis, sangat dekat ke likuidasi";
      statusDetail = `Sisa jarak hanya ${fmtUSD(remaining)} (${fmtPlainPct(remainingPct)}) dari harga sekarang. Satu wick kecil bisa menutup posisi ini.`;
    } else if (remainingPct < 5) {
      statusTone = "warn";
      statusTitle = "Waspada, jarak mulai tipis";
      statusDetail = `Sisa jarak ${fmtUSD(remaining)} (${fmtPlainPct(remainingPct)}) dari harga sekarang. Pertimbangkan kurangi leverage atau tambah margin.`;
    } else {
      statusTone = "safe";
      statusTitle = "Posisi masih aman di harga sekarang";
      statusDetail = `Harga sekarang ${fmtUSD(state.mark)} masih berjarak ${fmtUSD(remaining)} (${fmtPlainPct(remainingPct)}) dari likuidasi ${fmtUSD(result.liq)}. PnL berjalan ${pnlText}.`;
    }
  }

  return (
    <section
      aria-labelledby="calculator-results-heading"
      className="rounded-panel border border-hairline bg-surface p-5 shadow-level-3"
    >
      <div className="flex items-baseline justify-between gap-3">
        <h2
          id="calculator-results-heading"
          className="text-sm font-semibold text-ink"
        >
          Hasil
        </h2>
        <span className="font-mono text-[11px] text-ink-3">
          {directionLabel} / {state.leverage}x
        </span>
      </div>

      <div
        className={cn(
          "mt-4 rounded-card border p-5",
          valid ? HERO_CLASS[risk.level] : "border-hairline bg-surface-soft",
        )}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-3">
            Harga likuidasi
          </span>
          <Status tone={valid ? risk.tone : "neutral"}>
            {valid ? risk.label : "Belum dihitung"}
          </Status>
        </div>

        {valid && result ? (
          <TickerValue
            value={liqText}
            srLabel={`Harga likuidasi ${liqText}`}
            className="mt-2 block font-mono text-4xl font-bold leading-none tracking-tight tabular-nums text-ink sm:text-[42px]"
          />
        ) : (
          <div className="mt-2 font-mono text-4xl font-bold leading-none tracking-tight text-ink-3 sm:text-[42px]">
            -
          </div>
        )}

        <p className="mt-2 text-[13.5px] leading-relaxed text-ink-3">
          {valid && result ? (
            <>
              Posisi <b className="text-ink">{directionLabel} {state.leverage}x</b>{" "}
              dari <b className="text-ink">{fmtUSD(state.entry)}</b> terlikuidasi
              jika BTC {directionWord} ke harga ini. Gerakan{" "}
              <b className="text-ink">{fmtPlainPct(distPct)}</b> (
              {fmtUSD(distUSD)}) melawan arahmu.
            </>
          ) : (
            "Harga likuidasi muncul setelah harga entry dan modal margin diisi."
          )}
        </p>
      </div>

      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <div className="rounded-card border border-hairline bg-surface-soft p-3.5">
          <Metric
            label="Ukuran posisi"
            value={result ? fmtUSD(result.notional) : "-"}
            note={
              result
                ? isIDR
                  ? `Margin ${fmtIDR(state.margin)} x ${state.leverage}x`
                  : "Margin x leverage"
                : "Menunggu margin valid"
            }
          />
        </div>
        <div className="rounded-card border border-hairline bg-surface-soft p-3.5">
          <Metric
            label="Jumlah BTC"
            value={result ? fmtQty(result.qty) : "-"}
            note="Ukuran posisi dibagi harga entry"
          />
        </div>
        <div className="rounded-card border border-hairline bg-surface-soft p-3.5">
          <Metric
            label="Jarak ke likuidasi"
            value={result ? fmtPlainPct(distPct) : "-"}
            note={
              result
                ? `${fmtUSD(distUSD)} ruang gerak sebelum likuidasi`
                : "Butuh harga entry valid"
            }
          />
        </div>
        <div className="rounded-card border border-hairline bg-surface-soft p-3.5">
          <Metric
            label="Kerugian maksimum"
            value={valid ? maxLoss : "-"}
            note={valid ? maxLossNote : "Seluruh margin terisolasi"}
            tone="negative"
          />
        </div>
        <div className="rounded-card border border-hairline bg-surface-soft p-3.5">
          <Metric
            label="PnL di harga sekarang"
            value={result ? fmtSign(result.pnl, 2) : "-"}
            note={
              result
                ? isIDR
                  ? `Sekitar ${fmtIDR(result.pnl * state.rate)}. Belum termasuk fee dan funding.`
                  : "Belum termasuk fee dan funding"
                : "Butuh harga pasar valid"
            }
            tone={result ? (result.pnl >= 0 ? "positive" : "negative") : "neutral"}
          />
        </div>
        <div className="rounded-card border border-hairline bg-surface-soft p-3.5">
          <Metric
            label="ROE di harga sekarang"
            value={result ? fmtPct(result.roe) : "-"}
            note="PnL dibagi modal margin"
            tone={result ? (result.roe >= 0 ? "positive" : "negative") : "neutral"}
          />
        </div>
      </div>

      <PriceMap
        entry={state.entry}
        liq={result ? result.liq : null}
        mark={state.mark}
        dir={state.dir}
        valid={valid}
      />

      <div className="mt-3 flex items-start gap-3 rounded-card border border-hairline bg-surface p-3.5">
        <span
          aria-hidden="true"
          className={cn(
            "mt-1 h-2.5 w-2.5 shrink-0 rounded-full",
            DOT_CLASS[statusTone],
          )}
        />
        <div>
          <strong className={cn("text-sm font-semibold", TITLE_CLASS[statusTone])}>
            {statusTitle}
          </strong>
          <p className="mt-0.5 text-[13px] leading-relaxed text-ink-3">
            {statusDetail}
          </p>
        </div>
      </div>
    </section>
  );
}
