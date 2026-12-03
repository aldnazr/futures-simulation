"use client";

import { useEffect, useRef } from "react";
import { drawLiveChart } from "@/lib/sim/chart";
import { fmtUSD } from "@/lib/sim/format";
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

    const render = () =>
      drawLiveChart(canvas, { hist, price, position }, palette);
    render();

    const observer = new ResizeObserver(render);
    observer.observe(canvas);

    return () => observer.disconnect();
  }, [hist, price, position, palette]);

  const previous = hist.length > 1 ? hist[hist.length - 2].price : price;
  const direction = price >= previous ? "naik" : "turun";
  const label =
    hist.length < 2
      ? "Grafik harga BTC simulasi menunggu data"
      : `Grafik harga BTC simulasi. Harga terakhir ${fmtUSD(price, 0)}, ${direction} dari titik sebelumnya.`;
  const summary =
    hist.length < 2
      ? "Belum cukup data untuk menggambar chart."
      : `Sesi bergerak dari ${fmtUSD(hist[0].price, 0)} ke ${fmtUSD(price, 0)}. Harga ${direction} pada tick terakhir.`;

  return (
    <figure className="relative mt-1.5">
      <canvas
        ref={canvasRef}
        role="img"
        aria-label={label}
        className="block h-[280px] w-full"
      />
      {hist.length < 2 ? (
        <div className="absolute inset-0 grid place-items-center rounded-card border border-dashed border-hairline bg-surface-soft/80 text-sm text-ink-3">
          Menunggu data harga
        </div>
      ) : null}
      <figcaption className="sr-only">{summary}</figcaption>
    </figure>
  );
}
