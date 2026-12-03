import { cn } from "@/lib/cn";
import { LEVERAGES, MMR } from "@/lib/sim/constants";
import { fmtPlainPct, fmtUSD } from "@/lib/sim/format";
import type { SimContext } from "@/lib/sim/types";
import { Section, Status } from "./ui";

type LeverageTableProps = {
  context: SimContext;
};

function leverageRisk(leverage: number): { label: string; tone: string } {
  if (leverage <= 3) return { label: "Rendah", tone: "text-success" };
  if (leverage <= 10) return { label: "Sedang", tone: "text-ink" };
  if (leverage <= 25) return { label: "Tinggi", tone: "text-warning-deep" };
  if (leverage <= 50)
    return { label: "Sangat tinggi", tone: "text-error" };
  return { label: "Ekstrem", tone: "text-error" };
}

export function LeverageTable({ context }: LeverageTableProps) {
  return (
    <Section
      index="02"
      variant="split"
      title="Seberapa cepat kamu bisa kena likuidasi?"
      description="Semakin besar leverage, semakin kecil gerakan harga yang dibutuhkan untuk menghabiskan margin kamu. Semua angka dihitung dari pengaturan kamu saat ini."
    >
      <div className="hidden overflow-hidden rounded-card border border-hairline bg-surface md:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">
            Dampak leverage terhadap nilai posisi, jarak likuidasi, ROE, dan
            level risiko.
          </caption>
          <thead className="bg-surface-2 text-ink-3">
            <tr>
              <th scope="col" className="px-3 py-2.5 text-left text-xs font-semibold">
                Leverage
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Nilai posisi
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Gerak harga = likuidasi
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Gerak 1% = ROE
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Gerak 5% = ROE
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Level risiko
              </th>
            </tr>
          </thead>
          <tbody>
            {LEVERAGES.map((leverage) => {
              const selected = leverage === context.leverage;
              const risk = leverageRisk(leverage);

              return (
                <tr
                  key={leverage}
                  aria-current={selected ? "true" : undefined}
                  className={cn(
                    "border-t border-hairline",
                    selected && "bg-link/8",
                  )}
                >
                  <th
                    scope="row"
                    className="whitespace-nowrap px-3 py-2.5 text-left font-semibold text-ink"
                  >
                    <span className="mr-2 inline-flex items-center gap-2">
                      {leverage}x
                      {selected ? <Status tone="neutral">Aktif</Status> : null}
                    </span>
                  </th>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                    {fmtUSD(context.margin * leverage)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                    ±{fmtPlainPct((1 / leverage - MMR) * 100)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                    {leverage}%
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                    {leverage * 5}%
                  </td>
                  <td
                    className={cn(
                      "whitespace-nowrap px-3 py-2.5 text-right font-semibold",
                      risk.tone,
                    )}
                  >
                    {risk.label}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-2 md:hidden">
        {LEVERAGES.map((leverage) => {
          const selected = leverage === context.leverage;
          const risk = leverageRisk(leverage);

          return (
            <div
              key={leverage}
              aria-current={selected ? "true" : undefined}
              className={cn(
                "rounded-card border border-hairline bg-surface p-3",
                selected && "border-link/50 bg-link/8",
              )}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-semibold text-ink">
                  {leverage}x
                </span>
                {selected ? <Status tone="neutral">Aktif</Status> : null}
              </div>
              <dl className="mt-2 grid gap-1 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Nilai posisi</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    {fmtUSD(context.margin * leverage)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Gerak harga = likuidasi</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    ±{fmtPlainPct((1 / leverage - MMR) * 100)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Gerak 1% = ROE</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    {leverage}%
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Gerak 5% = ROE</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    {leverage * 5}%
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Level risiko</dt>
                  <dd className={cn("font-semibold", risk.tone)}>
                    {risk.label}
                  </dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>

      <p className="mt-2 text-[12.5px] leading-relaxed text-ink-3">
        Perkiraan dengan maintenance margin 0,5%. Angka pasti tiap bursa
        (Binance, Bybit, OKX, dan lainnya) sedikit berbeda tergantung tier
        posisi. Baris yang disorot adalah leverage yang sedang kamu pilih.
      </p>
    </Section>
  );
}
