import { cn } from "@/lib/cn";
import { LEVERAGES, MMR } from "@/lib/sim/constants";
import { fmtPlainPct, fmtUSD } from "@/lib/sim/format";
import type { SimContext } from "@/lib/sim/types";
import { Section } from "./ui";

type LeverageTableProps = {
  context: SimContext;
};

function leverageRisk(leverage: number): string {
  if (leverage <= 3) return "Rendah";
  if (leverage <= 10) return "Sedang";
  if (leverage <= 25) return "Tinggi";
  if (leverage <= 50) return "Sangat Tinggi";
  return "Ekstrem";
}

export function LeverageTable({ context }: LeverageTableProps) {
  return (
    <Section
      title="Tabel Leverage: Seberapa Cepat Kamu Bisa Kena Likuidasi?"
      description="Ini tabel terpenting di halaman ini. Semakin besar leverage, semakin kecil gerakan harga yang dibutuhkan untuk menghabiskan margin kamu. Dihitung dari posisi / pengaturan kamu saat ini."
    >
      <div className="overflow-x-auto rounded-card border border-hairline bg-surface">
        <table className="min-w-[560px] border-collapse text-sm">
          <thead className="bg-surface-2 text-ink-3">
            <tr>
              <th className="border-b border-hairline px-3.5 py-2.5 text-left text-xs font-semibold uppercase tracking-wide">
                Leverage
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                Nilai Posisi
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                Gerak Harga = Likuidasi*
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                Naik/Turun 1% = ROE
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                Naik/Turun 5% = ROE
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                Level Risiko
              </th>
            </tr>
          </thead>
          <tbody className="[&>tr:last-child>td]:border-b-0">
            {LEVERAGES.map((leverage) => {
              const selected = leverage === context.leverage;

              return (
                <tr
                  key={leverage}
                  className={cn(selected && "bg-link/10 font-semibold")}
                >
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-left font-sans font-semibold text-ink">
                    {leverage}x{selected ? " ← kamu" : ""}
                  </td>
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-mono tabular-nums text-ink">
                    {fmtUSD(context.margin * leverage)}
                  </td>
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-mono tabular-nums text-ink">
                    ±{fmtPlainPct((1 / leverage - MMR) * 100)}
                  </td>
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-mono tabular-nums text-ink">
                    {leverage * 1}%
                  </td>
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-mono tabular-nums text-ink">
                    {leverage * 5}%
                  </td>
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-sans font-bold text-ink">
                    {leverageRisk(leverage)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[12.5px] text-ink-3">
        *Perkiraan dengan maintenance margin 0,5%. Angka pasti tiap bursa
        (Binance, Bybit, OKX, dll.) sedikit berbeda tergantung tier posisi. Baris
        yang disorot = leverage yang sedang kamu pilih.
      </p>
    </Section>
  );
}
