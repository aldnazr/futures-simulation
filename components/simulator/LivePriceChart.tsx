"use client";

import { useEffect, useRef } from "react";
import { drawLiveChart } from "@/lib/sim/chart";
import type { HistPoint, Position } from "@/lib/sim/types";
import { useChartPalette } from "@/lib/sim/useChartPalette";

type LivePriceChartProps = {
  hist: HistPoint[];
  price: number;
  position: Position | null;
};

export function LivePriceChart({
  hist,
  price,
  position,
}: LivePriceChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const palette = useChartPalette();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const render = () => drawLiveChart(canvas, { hist, price, position }, palette);
    render();

    const observer = new ResizeObserver(render);
    observer.observe(canvas);

    return () => observer.disconnect();
  }, [hist, price, position, palette]);

  return (
    <canvas
      ref={canvasRef}
      role="img"
      aria-label="Grafik harga BTC simulasi yang bergerak real-time"
      className="mt-1.5 block h-[280px] w-full"
    />
  );
}
