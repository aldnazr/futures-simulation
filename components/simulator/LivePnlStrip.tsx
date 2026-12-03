import { cn } from "@/lib/cn";
import {
  RISK_DANGER_ROOM,
  RISK_FULL_ROOM,
  RISK_SAFE_ROOM,
} from "@/lib/sim/constants";
import { fmtInt, fmtPct, fmtSign, fmtUSD } from "@/lib/sim/format";
import type { CalcResult, Position } from "@/lib/sim/types";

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
    <div className="mt-3 flex flex-wrap items-center gap-4 rounded-card border border-hairline-strong bg-surface-soft px-3.5 py-2.5">
      <div>
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-3">
          PnL Posisi Terbuka
        </div>
        <div
          className={cn(
            "font-mono text-2xl font-black leading-none tabular-nums",
            result.pnl >= 0 ? "text-success" : "text-error",
          )}
        >
          {fmtSign(result.pnl)}
        </div>
      </div>
      <div>
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-3">
          ROE
        </div>
        <div
          className={cn(
            "font-mono text-[13px] font-bold tabular-nums",
            result.roe >= 0 ? "text-success" : "text-error",
          )}
        >
          {fmtPct(result.roe)}
        </div>
      </div>
      <div>
        <div className="text-[11px] font-extrabold uppercase tracking-wider text-ink-3">
          Harga Sekarang
        </div>
        <div className="font-mono text-[13px] font-bold tabular-nums text-ink">
          {fmtUSD(price, 0)}
        </div>
      </div>
      <div className="min-w-37.5 flex-1">
        <div className="mb-1 flex justify-between text-[11.5px] text-ink-3">
          <span>Jarak ke likuidasi</span>
          <b className="font-mono font-bold text-ink">
            {fmtUSD(position.liq)} • tersisa {fmtInt(Math.max(0, room))}%
          </b>
        </div>
        <svg
          viewBox="0 0 100 8"
          preserveAspectRatio="none"
          aria-hidden="true"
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
          <rect
            x="0"
            y="0"
            width={clampedRoom}
            height="8"
            rx="4"
            className={fillTone}
          />
        </svg>
      </div>
    </div>
  );
}
