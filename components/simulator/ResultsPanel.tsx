import { cn } from "@/lib/cn";
import { riskLabel } from "@/lib/sim/engine";
import {
  fmtPct,
  fmtQty,
  fmtSign,
  fmtUSD,
} from "@/lib/sim/format";
import type { CalcResult, SimContext } from "@/lib/sim/types";
import { MetricCard } from "./ui";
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
  const directionLabel = context.dir === "long" ? "LONG ▲" : "SHORT ▼";
  const subtitle = context.active
    ? `Posisi ${directionLabel} aktif • Entry ${fmtUSD(context.entry)} • ${context.leverage}x leverage • Margin ${fmtUSD(context.margin)} — semua angka bergerak mengikuti chart.`
    : `Belum ada posisi terbuka — skenario ${directionLabel} seandainya kamu membuka posisi di awal sesi (${fmtUSD(context.entry)}) dengan margin ${fmtUSD(context.margin)} & leverage ${context.leverage}x.`;
  const positive = result.pnl >= 0;

  return (
    <section
      aria-label="Hasil simulasi"
      className="mt-4 rounded-card border border-hairline bg-surface p-5"
    >
      <h2 className="text-title text-ink">Hasil Simulasi</h2>
      <p className="mt-1 mb-3.5 text-[13.5px] text-ink-3">{subtitle}</p>

      <div
        className={cn(
          "rounded-xl border p-4.5 text-center",
          positive
            ? "border-success/45 bg-success/10"
            : "border-error/45 bg-error/10",
        )}
      >
        <div className="text-xs font-extrabold uppercase tracking-widest text-ink-3">
          {context.active
            ? "Profit / Loss (PnL) Berjalan"
            : "PnL Skenario (dari Harga Awal Sesi)"}
        </div>
        <div
          className={cn(
            "my-1.5 font-mono text-4xl font-black leading-none tracking-tight tabular-nums sm:text-[42px]",
            positive ? "text-success" : "text-error",
          )}
        >
          {fmtSign(result.pnl)}
        </div>
        <div
          className={cn(
            "font-mono text-base font-extrabold tabular-nums",
            result.roe >= 0 ? "text-success" : "text-error",
          )}
        >
          ROE {fmtPct(result.roe)} dari margin
          {context.active ? "" : " — buka posisi untuk PnL sungguhan"}
        </div>
      </div>

      {justLiquidated ? (
        <div className="mt-3 rounded-xl border border-error/50 bg-error/10 px-3.5 py-3 text-[13.5px] font-semibold text-ink">
          ⛔ <b>Posisi TERLIKUIDASI.</b> Harga menyentuh harga likuidasi — di
          bursa asli, posisi ditutup paksa dan margin hangus.
        </div>
      ) : null}

      <div className="mt-3 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <MetricCard
          label="Nilai Posisi (Notional)"
          value={fmtUSD(result.notional)}
          note="Margin × Leverage — ukuran posisi yang dikendalikan"
        />
        <MetricCard
          label="Jumlah BTC"
          value={fmtQty(result.qty)}
          note="Notional ÷ Harga Entry"
        />
        <MetricCard
          label="Harga Likuidasi"
          value={fmtUSD(result.liq)}
          note={`Berjarak ${fmtPct(result.liqDist)} dari entry — harga harus bergerak sejauh itu melawan arahmu`}
          tone="danger"
        />
        <MetricCard
          label="Pergerakan Harga"
          value={fmtPct(result.move)}
          note="Dari entry ke harga sekarang"
        />
        <MetricCard
          label="Estimasi Fee (buka + tutup)"
          value={fmtUSD(result.fee)}
          note="Asumsi taker fee 0,05% × 2 sisi dari notional"
        />
        <MetricCard
          label="PnL Bersih (setelah fee)"
          value={fmtSign(result.net)}
          note="PnL kotor dikurangi estimasi fee"
          tone={result.net >= 0 ? "positive" : "negative"}
        />
        <MetricCard
          label="Saldo Akhir (jika ditutup)"
          value={fmtUSD(Math.max(0, context.margin + result.net))}
          note="Margin awal + PnL bersih"
        />
        <MetricCard
          label="Status Risiko"
          value={riskLabel(room, result.liquidated)}
          note="Jarak harga sekarang ke harga likuidasi"
          tone={result.liquidated ? "danger" : "neutral"}
        />
      </div>

      <div className="mt-4.5">
        <h3 className="mb-0.5 text-[15px] font-semibold text-ink">
          Kurva PnL vs Harga BTC
        </h3>
        <p className="mb-2 text-[13.5px] text-ink-3">
          {context.active
            ? "Kurva PnL untuk posisi aktifmu. Titik biru = harga live dari chart di atas — ia bergerak mengikuti simulasi."
            : "Kurva PnL untuk skenario dari harga awal sesi. Titik biru = harga live dari chart di atas — ia bergerak mengikuti simulasi."}
        </p>
        <PnlCurveChart context={context} result={result} price={price} />
      </div>
    </section>
  );
}
