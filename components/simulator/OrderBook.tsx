import { cn } from "@/lib/cn";
import { fmtInt, fmtSpreadPct, fmtUSD } from "@/lib/sim/format";
import type { OrderBookData, OrderBookRow } from "@/lib/sim/types";

type OrderBookProps = {
  data: OrderBookData;
};

type BookRowProps = {
  row: OrderBookRow;
  side: "ask" | "bid";
};

function BookRow({ row, side }: BookRowProps) {
  return (
    <div className="relative grid grid-cols-3 px-3.5 py-[2.5px] text-right">
      <svg
        viewBox="0 0 100 1"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      >
        <rect
          x={100 - row.depthPct}
          y="0"
          width={row.depthPct}
          height="1"
          className={side === "ask" ? "fill-error/15" : "fill-success/15"}
        />
      </svg>
      <span
        className={cn(
          "relative z-10 text-left",
          side === "ask" ? "text-error" : "text-success",
        )}
      >
        {fmtInt(row.price)}
      </span>
      <span className="relative z-10 text-ink">{fmtInt(row.amount)}</span>
      <span className="relative z-10 text-ink-3">{`$${fmtInt(row.total)}`}</span>
    </div>
  );
}

export function OrderBook({ data }: OrderBookProps) {
  return (
    <aside
      aria-label="Order book simulasi"
      className="block min-w-0 border-t border-hairline px-0 pt-3.5 pb-2.5 font-mono text-xs tabular-nums md:max-[1079px]:hidden md:border-t-0 min-[1080px]:border-l"
    >
      <h3 className="mx-3.5 mb-2 flex items-center justify-between font-sans text-[13px] font-bold text-ink">
        Order Book{" "}
        <span className="text-[11px] font-semibold text-ink-4">simulasi</span>
      </h3>
      <div className="grid grid-cols-3 px-3.5 py-[2.5px] text-right font-sans text-[11px] text-ink-4 [&>span:first-child]:text-left">
        <span>Harga (USD)</span>
        <span>Jumlah</span>
        <span>Total</span>
      </div>
      <div>
        {data.asks.map((row) => (
          <BookRow key={`ask-${row.price}`} row={row} side="ask" />
        ))}
      </div>
      <div className="my-1.5 flex justify-between border-y border-hairline bg-surface-2 px-3.5 py-1.5 text-xs text-ink-3">
        <span>Spread</span>
        <b className="font-mono font-bold text-ink">
          {fmtUSD(data.spread, 0)} • {fmtSpreadPct(data.spreadPct)}
        </b>
      </div>
      <div>
        {data.bids.map((row) => (
          <BookRow key={`bid-${row.price}`} row={row} side="bid" />
        ))}
      </div>
    </aside>
  );
}
