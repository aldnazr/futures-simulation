import { fmtUSD } from "@/lib/sim/format";
import type { Direction } from "@/lib/sim/types";

type PriceMapProps = {
  entry: number;
  liq: number | null;
  mark: number;
  dir: Direction;
  valid: boolean;
};

const PAD_Y = 18;
const PLOT_HEIGHT = 64;
const MID_Y = 50;

export function PriceMap({ entry, liq, mark, dir, valid }: PriceMapProps) {
  if (!valid || liq === null) {
    return (
      <div className="mt-4 rounded-card border border-hairline bg-surface-soft p-4">
        <h3 className="text-sm font-semibold text-ink">Peta Harga</h3>
        <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">
          Isi harga entry dan margin yang valid untuk melihat posisi entry,
          likuidasi, dan harga pasar pada satu garis.
        </p>
      </div>
    );
  }

  const lowest = Math.min(entry, liq, mark);
  const highest = Math.max(entry, liq, mark);
  const pad = Math.max((highest - lowest) * 0.22, entry * 0.04, 500);
  const lo = Math.max(0, lowest - pad);
  const hi = highest + pad > lo ? highest + pad : lo + 1;

  const point = (price: number) =>
    Math.min(100, Math.max(0, ((price - lo) / (hi - lo)) * 100));
  const entryPct = point(entry);
  const liqPct = point(liq);
  const markPct = point(mark);

  const profit =
    dir === "long"
      ? { x: entryPct, width: 100 - entryPct }
      : { x: 0, width: entryPct };
  const loss =
    dir === "long"
      ? { x: 0, width: liqPct }
      : { x: liqPct, width: 100 - liqPct };

  const label =
    dir === "long"
      ? `Zona untung di atas entry ${fmtUSD(entry)}, zona rugi di bawah likuidasi ${fmtUSD(liq)}`
      : `Zona untung di bawah entry ${fmtUSD(entry)}, zona rugi di atas likuidasi ${fmtUSD(liq)}`;

  return (
    <div className="mt-4 rounded-card border border-hairline bg-surface-soft p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">Peta Harga</h3>
        <span className="font-mono text-[11px] tabular-nums text-ink-3">
          {fmtUSD(lo)} sampai {fmtUSD(hi)}
        </span>
      </div>
      <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">
        Garis biru adalah entry, garis merah adalah likuidasi, dan garis
        putus-putus adalah harga pasar sekarang.
      </p>

      <svg
        role="img"
        aria-label={`${label}. Harga pasar sekarang ${fmtUSD(mark)}.`}
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="mt-3 h-40 w-full"
      >
        <rect
          x={profit.x}
          y={PAD_Y}
          width={profit.width}
          height={PLOT_HEIGHT}
          className="fill-success/10"
        />
        <rect
          x={loss.x}
          y={PAD_Y}
          width={loss.width}
          height={PLOT_HEIGHT}
          className="fill-error/10"
        />
        <line
          x1="0"
          y1={MID_Y}
          x2="100"
          y2={MID_Y}
          strokeWidth="1"
          vectorEffect="non-scaling-stroke"
          className="stroke-hairline-strong"
        />
        <line
          x1={entryPct}
          y1={PAD_Y}
          x2={entryPct}
          y2={PAD_Y + PLOT_HEIGHT}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          className="stroke-link"
        />
        <line
          x1={liqPct}
          y1={PAD_Y}
          x2={liqPct}
          y2={PAD_Y + PLOT_HEIGHT}
          strokeWidth="2"
          vectorEffect="non-scaling-stroke"
          className="stroke-error"
        />
        <line
          x1={markPct}
          y1={PAD_Y}
          x2={markPct}
          y2={PAD_Y + PLOT_HEIGHT}
          strokeWidth="2"
          strokeDasharray="3 3"
          vectorEffect="non-scaling-stroke"
          className="stroke-ink-3"
        />
      </svg>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[11px] text-ink-3">
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-link" />
          Entry <b className="font-mono font-semibold tabular-nums text-ink">{fmtUSD(entry)}</b>
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden="true" className="h-2.5 w-2.5 rounded-sm bg-error" />
          Likuidasi{" "}
          <b className="font-mono font-semibold tabular-nums text-ink">
            {fmtUSD(liq)}
          </b>
        </li>
        <li className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-0 w-3 border-t border-dashed border-ink-3"
          />
          Sekarang{" "}
          <b className="font-mono font-semibold tabular-nums text-ink">
            {fmtUSD(mark)}
          </b>
        </li>
        <li className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-sm bg-success/20"
          />
          Zona untung
        </li>
        <li className="flex items-center gap-1.5">
          <span
            aria-hidden="true"
            className="h-2.5 w-2.5 rounded-sm bg-error/20"
          />
          Zona rugi
        </li>
      </ul>
    </div>
  );
}
