"use client";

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
import { OrderBook } from "./OrderBook";
import { OrderPanel } from "./OrderPanel";
import { ResultsPanel } from "./ResultsPanel";
import { RiskWarning } from "./RiskWarning";
import { ScenarioTable } from "./ScenarioTable";
import { SimulationControls } from "./SimulationControls";

export function SimulatorPage() {
  const { state, orderBook, context, result, room, actions } =
    useSimulator();

  return (
    <div className="page-container py-6 pb-12">
      <IntroHeader />

      <div className="mt-4 grid grid-cols-1 overflow-hidden rounded-panel border border-hairline bg-surface md:max-[1079px]:grid-cols-[minmax(0,1fr)_324px] min-[1080px]:grid-cols-[minmax(0,1fr)_252px_324px]">
        <section
          aria-label="Chart harga BTC simulasi"
          className="min-w-0 px-4 pt-4 pb-2.5"
        >
          <MarketHeader
            price={state.price}
            open={state.open}
            hi={state.hi}
            lo={state.lo}
          />
          {state.position ? (
            <LivePnlStrip
              position={state.position}
              result={result}
              room={room}
              price={state.price}
            />
          ) : null}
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
        </section>

        <OrderBook data={orderBook} />

        <OrderPanel state={state} result={result} actions={actions} />
      </div>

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
      <FooterNote />
    </div>
  );
}
