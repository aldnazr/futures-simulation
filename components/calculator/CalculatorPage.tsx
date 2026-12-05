"use client";

import { MotionProvider } from "@/components/simulator/motion/MotionProvider";
import { ThemeProvider } from "@/components/simulator/theme/ThemeProvider";
import { useLiquidationCalculator } from "@/lib/calculator/useLiquidationCalculator";
import { CalculatorControls } from "./CalculatorControls";
import { CalculatorHeader } from "./CalculatorHeader";
import { CalculatorResults } from "./CalculatorResults";
import { LiquidationTable } from "./LiquidationTable";

export function CalculatorPage() {
  const {
    form,
    state,
    actions,
    marginUSD,
    valid,
    result,
    distPct,
    distUSD,
    risk,
    rows,
  } = useLiquidationCalculator();

  return (
    <ThemeProvider>
      <MotionProvider>
        <div className="page-container bg-canvas py-6 pb-14 text-ink">
          <CalculatorHeader />

          <main>
            <div className="mt-6 grid items-start gap-4 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)]">
              <CalculatorControls
                form={form}
                state={state}
                actions={actions}
                marginUSD={marginUSD}
              />
              <CalculatorResults
                state={state}
                result={result}
                marginUSD={marginUSD}
                valid={valid}
                distPct={distPct}
                distUSD={distUSD}
                risk={risk}
              />
            </div>

            <LiquidationTable rows={rows} valid={valid} />
          </main>

          <footer className="mt-8 border-t border-hairline pt-4 text-[12.5px] leading-relaxed text-ink-3">
            <p className="max-w-3xl">
              Perkiraan memakai maintenance margin 0,5% (MMR) dan margin
              terisolasi. Angka pasti tiap bursa seperti Binance, Bybit, dan OKX
              bisa berbeda tergantung tier posisi, biaya, dan kondisi likuiditas.
              Kalkulator ini untuk edukasi, bukan saran trading.
            </p>
          </footer>
        </div>
      </MotionProvider>
    </ThemeProvider>
  );
}
