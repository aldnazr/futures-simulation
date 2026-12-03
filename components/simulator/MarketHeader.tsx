import { cn } from "@/lib/cn";
import { fmtPct, fmtSign, fmtUSD } from "@/lib/sim/format";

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
    <div className="flex flex-wrap items-center gap-3">
      <div className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-warning-deep text-2xl font-black leading-none text-canvas">
        ₿
      </div>
      <div>
        <div className="text-lg font-extrabold leading-tight text-ink">
          BTC{" "}
          <span className="text-sm font-semibold text-ink-3">/ USD</span>
        </div>
        <div className="text-xs text-ink-3">Bitcoin Perpetual • Simulasi</div>
      </div>
      <div>
        <div className="font-mono text-title leading-tight font-extrabold tabular-nums text-ink">
          {fmtUSD(price, 0)}
        </div>
        <span
          className={cn(
            "inline-block rounded-lg px-2 py-0.5 font-mono text-[13.5px] font-bold tabular-nums",
            positive
              ? "bg-success/15 text-success"
              : "bg-error/15 text-error",
          )}
        >
          {positive ? "▲ " : "▼ "}
          {fmtSign(change, 0)} ({fmtPct(changePct)})
        </span>
      </div>
      <div className="ml-auto hidden text-right text-xs leading-normal text-ink-3 sm:block">
        Tertinggi sesi{" "}
        <b className="font-mono font-bold text-ink">{fmtUSD(hi, 0)}</b>
        <br />
        Terendah sesi{" "}
        <b className="font-mono font-bold text-ink">{fmtUSD(lo, 0)}</b>
      </div>
    </div>
  );
}
