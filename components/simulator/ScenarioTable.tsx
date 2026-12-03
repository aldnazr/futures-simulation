import { cn } from "@/lib/cn";
import { SCENARIO_MOVES } from "@/lib/sim/constants";
import { calc } from "@/lib/sim/engine";
import { fmtPct, fmtSign, fmtUSD } from "@/lib/sim/format";
import type { SimContext, Tone } from "@/lib/sim/types";
import { Section, Status } from "./ui";

type ScenarioTableProps = {
  context: SimContext;
};

function scenarioStatus(
  liquidated: boolean,
  pnl: number,
): { label: string; tone: Tone } {
  if (liquidated) return { label: "Terlikuidasi", tone: "negative" };
  if (pnl >= 0) return { label: "Profit", tone: "positive" };

  return { label: "Rugi", tone: "negative" };
}

export function ScenarioTable({ context }: ScenarioTableProps) {
  return (
    <Section
      index="03"
      variant="split"
      title="Skenario harga untuk posisi kamu"
      description="Apa yang terjadi pada posisi atau pengaturan kamu saat ini di beberapa level harga."
    >
      <div className="hidden overflow-hidden rounded-card border border-hairline bg-surface md:block">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">
            PnL, ROE, dan status posisi pada berbagai perubahan harga.
          </caption>
          <thead className="bg-surface-2 text-ink-3">
            <tr>
              <th scope="col" className="px-3 py-2.5 text-left text-xs font-semibold">
                Perubahan harga
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Harga BTC
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                PnL
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                ROE
              </th>
              <th scope="col" className="px-3 py-2.5 text-right text-xs font-semibold">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {SCENARIO_MOVES.map((move) => {
              const price = context.entry * (1 + move / 100);
              const scenario = calc(
                context.entry,
                context.margin,
                context.leverage,
                price,
                context.dir,
              );
              const status = scenarioStatus(
                scenario.liquidated,
                scenario.pnl,
              );

              return (
                <tr
                  key={move}
                  className={cn(
                    "border-t border-hairline",
                    scenario.liquidated && "bg-error/8",
                  )}
                >
                  <th
                    scope="row"
                    className={cn(
                      "whitespace-nowrap px-3 py-2.5 text-left font-semibold",
                      scenario.liquidated ? "text-error" : "text-ink",
                    )}
                  >
                    {fmtPct(move)}
                  </th>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                    {fmtUSD(price)}
                  </td>
                  <td
                    className={cn(
                      "whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums",
                      scenario.pnl >= 0 ? "text-success" : "text-error",
                    )}
                  >
                    {fmtSign(scenario.pnl)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right font-mono tabular-nums text-ink">
                    {fmtPct(scenario.roe)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5 text-right">
                    <Status tone={status.tone}>{status.label}</Status>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="space-y-2 md:hidden">
        {SCENARIO_MOVES.map((move) => {
          const price = context.entry * (1 + move / 100);
          const scenario = calc(
            context.entry,
            context.margin,
            context.leverage,
            price,
            context.dir,
          );
          const status = scenarioStatus(scenario.liquidated, scenario.pnl);

          return (
            <div
              key={move}
              className={cn(
                "rounded-card border border-hairline bg-surface p-3",
                scenario.liquidated && "border-error/40 bg-error/8",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "font-mono text-sm font-semibold tabular-nums",
                    scenario.liquidated ? "text-error" : "text-ink",
                  )}
                >
                  {fmtPct(move)}
                </span>
                <Status tone={status.tone}>{status.label}</Status>
              </div>
              <dl className="mt-2 grid gap-1 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">Harga BTC</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    {fmtUSD(price)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">PnL</dt>
                  <dd
                    className={cn(
                      "font-mono tabular-nums",
                      scenario.pnl >= 0 ? "text-success" : "text-error",
                    )}
                  >
                    {fmtSign(scenario.pnl)}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-3">ROE</dt>
                  <dd className="font-mono tabular-nums text-ink">
                    {fmtPct(scenario.roe)}
                  </dd>
                </div>
              </dl>
            </div>
          );
        })}
      </div>
    </Section>
  );
}
