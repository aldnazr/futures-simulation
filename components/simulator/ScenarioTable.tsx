import { cn } from "@/lib/cn";
import { SCENARIO_MOVES } from "@/lib/sim/constants";
import { calc } from "@/lib/sim/engine";
import { fmtPct, fmtSign, fmtUSD } from "@/lib/sim/format";
import type { SimContext } from "@/lib/sim/types";
import { Section } from "./ui";

type ScenarioTableProps = {
  context: SimContext;
};

export function ScenarioTable({ context }: ScenarioTableProps) {
  return (
    <Section
      title="Skenario Harga untuk Posisi Kamu"
      description="Apa yang terjadi pada posisi / pengaturan kamu saat ini di berbagai level harga:"
    >
      <div className="overflow-x-auto rounded-card border border-hairline bg-surface">
        <table className="min-w-[560px] border-collapse text-sm">
          <thead className="bg-surface-2 text-ink-3">
            <tr>
              <th className="border-b border-hairline px-3.5 py-2.5 text-left text-xs font-semibold uppercase tracking-wide">
                Perubahan Harga
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                Harga BTC
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                PnL
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                ROE
              </th>
              <th className="border-b border-hairline px-3.5 py-2.5 text-right text-xs font-semibold uppercase tracking-wide">
                Status
              </th>
            </tr>
          </thead>
          <tbody className="[&>tr:last-child>td]:border-b-0">
            {SCENARIO_MOVES.map((move) => {
              const price = context.entry * (1 + move / 100);
              const scenario = calc(
                context.entry,
                context.margin,
                context.leverage,
                price,
                context.dir,
              );

              return (
                <tr
                  key={move}
                  className={cn(
                    scenario.liquidated && "font-semibold text-error",
                  )}
                >
                  <td
                    className={cn(
                      "whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-left font-sans font-semibold",
                      scenario.liquidated ? "text-error" : "text-ink",
                    )}
                  >
                    {fmtPct(move)}
                  </td>
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-mono tabular-nums">
                    {fmtUSD(price)}
                  </td>
                  <td
                    className={cn(
                      "whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-mono tabular-nums",
                      scenario.pnl >= 0 ? "text-success" : "text-error",
                    )}
                  >
                    {fmtSign(scenario.pnl)}
                  </td>
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-mono tabular-nums">
                    {fmtPct(scenario.roe)}
                  </td>
                  <td className="whitespace-nowrap border-b border-hairline px-3.5 py-2.5 text-right font-sans">
                    {scenario.liquidated ? (
                      <span className="font-extrabold text-error">
                        ⛔ TERLIKUIDASI
                      </span>
                    ) : scenario.pnl >= 0 ? (
                      <span className="font-bold text-success">Profit</span>
                    ) : (
                      <span className="font-bold text-error">
                        Rugi (belum likuidasi)
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Section>
  );
}
