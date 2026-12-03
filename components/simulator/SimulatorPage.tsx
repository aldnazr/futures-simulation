"use client";

import { AnimatePresence, m } from "motion/react";
import { useSimulator } from "@/lib/sim/useSimulator";
import { ConceptsSection } from "./ConceptsSection";
import { FaqSection } from "./FaqSection";
import { FooterNote } from "./FooterNote";
import { FormulasSection } from "./FormulasSection";
import { IntroHeader } from "./IntroHeader";
import { LeverageTable } from "./LeverageTable";
import { LivePriceChart } from "./LivePriceChart";
import { LivePnlStrip } from "./LivePnlStrip";
import { LongShortSection } from "./LongShortSection";
import { MarketHeader } from "./MarketHeader";
import { MotionProvider } from "./motion/MotionProvider";
import { OrderBook } from "./OrderBook";
import { OrderPanel } from "./OrderPanel";
import { ResultsPanel } from "./ResultsPanel";
import { RiskWarning } from "./RiskWarning";
import { ScenarioTable } from "./ScenarioTable";
import { SimulationControls } from "./SimulationControls";
import { ThemeProvider } from "./theme/ThemeProvider";

export function SimulatorPage() {
  const { state, orderBook, context, result, room, actions } = useSimulator();

  return (
    <ThemeProvider>
      <MotionProvider>
        <div className="page-container py-6 pb-14">
          <IntroHeader />

          <main>
            <section
              aria-labelledby="terminal-heading"
              className="mt-6 overflow-hidden rounded-panel border border-hairline bg-surface shadow-level-3"
            >
              <h2 id="terminal-heading" className="sr-only">
                Terminal simulasi BTC
              </h2>

              <m.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 md:max-[1079px]:grid-cols-[minmax(0,1fr)_324px] min-[1080px]:grid-cols-[minmax(0,1fr)_252px_324px]"
              >
                <div className="order-1 min-w-0 px-4 pb-2.5 pt-4">
                  <MarketHeader
                    price={state.price}
                    open={state.open}
                    hi={state.hi}
                    lo={state.lo}
                  />

                  <AnimatePresence initial={false}>
                    {state.position ? (
                      <LivePnlStrip
                        key="position"
                        position={state.position}
                        result={result}
                        room={room}
                        price={state.price}
                      />
                    ) : null}
                  </AnimatePresence>

                  <LivePriceChart
                    hist={state.hist}
                    price={state.price}
                    position={state.position}
                  />

                  <SimulationControls
                    playing={state.playing}
                    speed={state.speed}
                    drift={state.drift}
                    volatility={state.volatility}
                    actions={actions}
                  />
                </div>

                <OrderBook data={orderBook} />

                <OrderPanel state={state} result={result} actions={actions} />
              </m.div>
            </section>

            <ResultsPanel
              context={context}
              result={result}
              room={room}
              price={state.price}
              justLiquidated={state.justLiquidated}
            />

            <LongShortSection />
            <LeverageTable context={context} />
            <ScenarioTable context={context} />
            <FormulasSection />
            <ConceptsSection />
            <FaqSection />
            <RiskWarning />
          </main>

          <FooterNote />
        </div>
      </MotionProvider>
    </ThemeProvider>
  );
}
