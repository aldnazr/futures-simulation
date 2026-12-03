"use client";

import { useEffect, useRef } from "react";
import { drawPnlCurve } from "@/lib/sim/chart";
import { fmtUSD } from "@/lib/sim/format";
import { useChartPalette } from "@/lib/sim/useChartPalette";
import type { CalcResult, SimContext } from "@/lib/sim/types";

type PnlCurveChartProps = {
  context: SimContext;
  result: CalcResult;
  price: number;
};

export function PnlCurveChart({
  context,
  result,
  price,
}: PnlCurveChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const palette = useChartPalette();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const render = () =>
      drawPnlCurve(canvas, { context, result, price }, palette);
    render();

    const observer = new ResizeObserver(render);
    observer.observe(canvas);

    return () => observer.disconnect();
  }, [context, result, price, palette]);

  const label = `Kurva PnL ${context.dir === "long" ? "Long" : "Short"} ${context.leverage}x. Entry ${fmtUSD(context.entry)}, likuidasi ${fmtUSD(result.liq)}, harga live ${fmtUSD(price)}.`;
  const summary = `Pada harga live ${fmtUSD(price)}, PnL ${fmtUSD(result.pnl)} dan ROE ${result.roe.toFixed(2)} persen.`;

  return (
    <figure>
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="block h-[240px] w-full"
      />
      <figcaption className="sr-only">{summary}</figcaption>
    </figure>
  );
}
