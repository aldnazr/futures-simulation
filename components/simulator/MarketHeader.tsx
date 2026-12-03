"use client";

import { cn } from "@/lib/cn";
import { fmtPct, fmtSign, fmtUSD } from "@/lib/sim/format";
import { TickerValue } from "./ui";

type MarketHeaderProps = {
  price: number;
  open: number;
  hi: number;
  lo: number;
};

export function MarketHeader({ price, open, hi, lo }: MarketHeaderProps) {
  const change = price - open;
  const changePct = (change / open) * 100;
  const positive = change >= 0;

  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-semibold leading-tight text-ink">
            BTC
          </span>
          <span className="font-mono text-sm font-medium text-ink-3">
            / USD
          </span>
          <span className="text-xs text-ink-3">Perpetual sintetis</span>
        </div>

        <div className="mt-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <TickerValue
            value={fmtUSD(price, 0)}
            srLabel={`Harga terakhir ${fmtUSD(price, 0)}`}
            className="font-mono text-title font-bold leading-tight text-ink"
          />
          <span
            className={cn(
              "font-mono text-[13px] font-semibold tabular-nums",
              positive ? "text-success" : "text-error",
            )}
          >
            {positive ? "▲" : "▼"} {fmtSign(change, 0)} ({fmtPct(changePct)})
          </span>
        </div>
      </div>

      <dl className="flex flex-wrap gap-x-6 gap-y-2">
        <div>
          <dt className="text-[11px] text-ink-3">Tertinggi sesi</dt>
          <dd className="font-mono text-xs font-semibold tabular-nums text-ink">
            {fmtUSD(hi, 0)}
          </dd>
        </div>
        <div>
          <dt className="text-[11px] text-ink-3">Terendah sesi</dt>
          <dd className="font-mono text-xs font-semibold tabular-nums text-ink">
            {fmtUSD(lo, 0)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
