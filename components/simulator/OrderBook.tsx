"use client";

import { m } from "motion/react";
import { cn } from "@/lib/cn";
import { fmtInt, fmtSpreadPct, fmtUSD } from "@/lib/sim/format";
import type { OrderBookData, OrderBookRow } from "@/lib/sim/types";
import { meterTransition } from "./motion/motion-tokens";

type OrderBookProps = {
  data: OrderBookData;
};

type BookRowProps = {
  row: OrderBookRow;
  side: "ask" | "bid";
  best: boolean;
};

function BookRow({ row, side, best }: BookRowProps) {
  return (
    <div
      role="row"
      className={cn(
        "relative grid grid-cols-3 px-3.5 py-[2.5px] text-right",
        best && "bg-surface-2",
      )}
    >
      <svg
        viewBox="0 0 100 1"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        <m.rect
          x="0"
          y="0"
          width="100"
          height="1"
          initial={false}
          animate={{ scaleX: row.depthPct / 100 }}
          transition={meterTransition}
          className={cn(
            side === "ask" ? "fill-error/15" : "fill-success/15",
            "[transform-box:fill-box] [transform-origin:right_center]",
          )}
        />
      </svg>
      <span
        role="cell"
        className={cn(
          "relative z-10 text-left",
          side === "ask" ? "text-error" : "text-success",
          best && "font-bold",
        )}
      >
        {fmtInt(row.price)}
      </span>
      <span role="cell" className="relative z-10 text-ink">
        {fmtInt(row.amount)}
      </span>
      <span role="cell" className="relative z-10 text-ink-3">
        {`$${fmtInt(row.total)}`}
      </span>
    </div>
  );
}

export function OrderBook({ data }: OrderBookProps) {
  return (
    <aside
      aria-label="Order book simulasi"
      className="order-3 block min-w-0 border-t border-hairline px-0 pb-2.5 pt-3.5 font-mono text-xs tabular-nums md:order-2 md:max-[1079px]:hidden md:border-t-0 min-[1080px]:border-l"
    >
      <h3 className="mx-3.5 mb-2 flex items-center justify-between font-sans text-[13px] font-semibold text-ink">
        Order Book
        <span className="text-[11px] font-medium text-ink-3">Simulasi</span>
      </h3>

      <div role="table" aria-label="Order book BTC simulasi">
        <div role="rowgroup">
          <div
            role="row"
            className="grid grid-cols-3 px-3.5 py-[2.5px] text-right font-sans text-[11px] text-ink-3"
          >
            <span role="columnheader" className="text-left">
              Harga (USD)
            </span>
            <span role="columnheader">Jumlah</span>
            <span role="columnheader">Total</span>
          </div>
        </div>

        <div role="rowgroup">
          {data.asks.map((row, index) => (
            <BookRow
              key={`ask-${index}`}
              row={row}
              side="ask"
              best={index === data.asks.length - 1}
            />
          ))}
        </div>

        <div
          role="row"
          className="my-1.5 flex justify-between border-y border-hairline bg-surface-2 px-3.5 py-1.5 text-xs text-ink-3"
        >
          <span role="cell">Spread</span>
          <b role="cell" className="font-mono font-semibold text-ink">
            {fmtUSD(data.spread, 0)}, {fmtSpreadPct(data.spreadPct)}
          </b>
        </div>

        <div role="rowgroup">
          {data.bids.map((row, index) => (
            <BookRow
              key={`bid-${index}`}
              row={row}
              side="bid"
              best={index === 0}
            />
          ))}
        </div>
      </div>
    </aside>
  );
}
