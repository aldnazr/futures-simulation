"use client";

import { m } from "motion/react";
import { cn } from "@/lib/cn";
import {
  RISK_DANGER_ROOM,
  RISK_FULL_ROOM,
  RISK_SAFE_ROOM,
} from "@/lib/sim/constants";
import { fmtInt, fmtPct, fmtSign, fmtUSD } from "@/lib/sim/format";
import type { CalcResult, Position } from "@/lib/sim/types";
import { meterTransition, stateTransition } from "./motion/motion-tokens";
import { TickerValue } from "./ui";

type LivePnlStripProps = {
  position: Position;
  result: CalcResult;
  room: number;
  price: number;
};

export function LivePnlStrip({
  position,
  result,
  room,
  price,
}: LivePnlStripProps) {
  const clampedRoom = Math.max(0, Math.min(RISK_FULL_ROOM, room));
  const fillTone =
    clampedRoom < RISK_DANGER_ROOM
      ? "fill-error"
      : clampedRoom < RISK_SAFE_ROOM
        ? "fill-warning"
        : "fill-success";

  return (
    <m.div
      initial={{ opacity: 0, y: -6, height: 0 }}
      animate={{ opacity: 1, y: 0, height: "auto" }}
      exit={{ opacity: 0, y: -6, height: 0 }}
      transition={stateTransition}
      className="overflow-hidden"
    >
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-card border border-hairline-strong bg-surface-soft px-3.5 py-2.5">
        <div>
          <div className="text-[11px] font-semibold text-ink-3">
            PnL posisi
          </div>
          <TickerValue
            value={fmtSign(result.pnl)}
            srLabel={`PnL posisi ${fmtSign(result.pnl)}`}
            className={cn(
              "font-mono text-2xl font-bold leading-none",
              result.pnl >= 0 ? "text-success" : "text-error",
            )}
          />
        </div>

        <div>
          <div className="text-[11px] font-semibold text-ink-3">ROE</div>
          <TickerValue
            value={fmtPct(result.roe)}
            srLabel={`ROE ${fmtPct(result.roe)}`}
            className={cn(
              "font-mono text-[13px] font-semibold",
              result.roe >= 0 ? "text-success" : "text-error",
            )}
          />
        </div>

        <div>
          <div className="text-[11px] font-semibold text-ink-3">
            Harga sekarang
          </div>
          <div className="font-mono text-[13px] font-semibold tabular-nums text-ink">
            {fmtUSD(price, 0)}
          </div>
        </div>

        <div className="min-w-37.5 flex-1">
          <div className="mb-1 flex justify-between gap-3 text-[11.5px] text-ink-3">
            <span>Jarak ke likuidasi</span>
            <b className="whitespace-nowrap font-mono font-semibold text-ink">
              {fmtUSD(position.liq)}, tersisa {fmtInt(Math.max(0, room))}%
            </b>
          </div>
          <svg
            viewBox="0 0 100 8"
            preserveAspectRatio="none"
            role="meter"
            aria-label="Ruang ke likuidasi"
            aria-valuemin={0}
            aria-valuemax={RISK_FULL_ROOM}
            aria-valuenow={Math.round(clampedRoom)}
            aria-valuetext={`${fmtInt(Math.max(0, room))}% ruang ke likuidasi`}
            className="h-2 w-full overflow-hidden rounded-full"
          >
            <rect
              x="0"
              y="0"
              width="100"
              height="8"
              rx="4"
              className="fill-surface-3"
            />
            <m.rect
              x="0"
              y="0"
              width="100"
              height="8"
              rx="4"
              initial={false}
              animate={{ scaleX: clampedRoom / RISK_FULL_ROOM }}
              transition={meterTransition}
              className={cn(fillTone, "[transform-box:fill-box] [transform-origin:left_center]")}
            />
          </svg>
        </div>
      </div>
    </m.div>
  );
}
