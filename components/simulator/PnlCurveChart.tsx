"use client";

import { useEffect, useRef } from "react";
import { drawPnlCurve } from "@/lib/sim/chart";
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

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Grafik kurva profit dan loss"
      className="block h-[240px] w-full"
    />
  );
}
