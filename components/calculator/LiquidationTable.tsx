import { cn } from "@/lib/cn";
import { fmtPlainPct, fmtUSD } from "@/lib/sim/format";
import type { LeverageRow, RiskTone } from "@/lib/calculator/model";
import { Status } from "@/components/simulator/ui";

type LiquidationTableProps = {
  rows: LeverageRow[];
  valid: boolean;
};

function riskClass(tone: RiskTone): string {
  if (tone === "positive") return "text-success";
  if (tone === "warning") return "text-warning-deep";
  if (tone === "negative") return "text-error";

  return "text-ink-2";
}

function money(value: number | null, decimals?: number): string {
  return value === null ? "-" : fmtUSD(value, decimals);
}

export function LiquidationTable({ rows, valid }: LiquidationTableProps) {
  return (
    <section
      aria-labelledby="leverage-table-heading"
      className="mt-8 border-t border-hairline pt-10 md:mt-12 md:pt-12"
    >
      <h2 id="leverage-table-heading" className="text-title text-ink">
        Bandingkan semua leverage
      </h2>
      <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed text-ink-3">
        Dengan harga entry dan modal yang sama, lihat bagaimana harga likuidasi
        makin menempel ke entry saat leverage naik. Baris yang disorot adalah
        leverage yang sedang kamu pilih.
      </p>

      {!valid ? (
        <p className="mt-3 rounded-card border border-warning/45 bg-warning-soft px-3.5 py-2.5 text-[13px] leading-relaxed text-ink">
          Isi harga entry dan margin yang valid supaya nilai posisi dan harga
          likuidasi terisi. Kolom gerakan maksimum tetap bisa dibaca.
        </p>
      ) : null}

      <div className="mt-4 hidden overflow-hidden rounded-card border border-hairline bg-surface md:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">
            Perbandingan leverage terhadap ukuran posisi, harga likuidasi,
            gerakan maksimum, dan status risiko contoh.
          </caption>
          <thead className="bg-surface-2 text-ink-3">
            <tr>
              <th scope="col" className="px-3 py-2.5 text-left text-xs font-semibold">
                Leverage
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Ukuran posisi
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Harga likuidasi
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Gerakan maksimum
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Status contoh
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr
                key={row.leverage}
                aria-current={row.selected ? "true" : undefined}
                className={cn(
                  "border-t border-hairline",
                  row.selected && "bg-link/8",
                )}
              >
                <th
                  scope="row"
                  className="whitespace-nowrap px-3 py-2.5 text-left font-semibold text-ink"
                >
                  <span className="inline-flex items-center gap-2">
                    {row.leverage}x
                    {row.selected ? (
                      <Status tone="neutral">Dipilih</Status>
                    ) : null}
                  </span>
                </th>
                <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                  {money(row.notional)}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                  {money(row.liq)}
                </td>
                <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                  ±{fmtPlainPct(row.maxMovePct)}
                </td>
                <td
                  className={cn(
                    "whitespace-nowrap px-3 py-2.5 text-right font-semibold",
                    riskClass(row.riskTone),
                  )}
                >
                  {row.riskLabel}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 space-y-2 md:hidden">
        {rows.map((row) => (
          <div
            key={row.leverage}
            aria-current={row.selected ? "true" : undefined}
            className={cn(
              "rounded-card border border-hairline bg-surface p-3",
              row.selected && "border-link/50 bg-link/8",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-sm font-semibold text-ink">
                {row.leverage}x
              </span>
              {row.selected ? <Status tone="neutral">Dipilih</Status> : null}
            </div>
            <dl className="mt-2 grid gap-1 text-xs">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-3">Ukuran posisi</dt>
                <dd className="font-mono tabular-nums text-ink">
                  {money(row.notional)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-3">Harga likuidasi</dt>
                <dd className="font-mono tabular-nums text-ink">
                  {money(row.liq)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-3">Gerakan maksimum</dt>
                <dd className="font-mono tabular-nums text-ink">
                  ±{fmtPlainPct(row.maxMovePct)}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-3">Status contoh</dt>
                <dd className={cn("font-semibold", riskClass(row.riskTone))}>
                  {row.riskLabel}
                </dd>
              </div>
            </dl>
          </div>
        ))}
      </div>

      <p className="mt-2 text-[12.5px] leading-relaxed text-ink-3">
        Perkiraan memakai maintenance margin 0,5% (MMR). Angka pasti tiap bursa
        seperti Binance, Bybit, dan OKX sedikit berbeda tergantung tier posisi.
      </p>
    </section>
  );
}
