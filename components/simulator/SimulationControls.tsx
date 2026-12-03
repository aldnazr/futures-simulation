"use client";

import { useId } from "react";
import {
  MAX_VOLATILITY,
  MIN_VOLATILITY,
  SPEEDS,
  TREND_OPTIONS,
  VOLATILITY_STEP,
} from "@/lib/sim/constants";
import { fmtPlainPct } from "@/lib/sim/format";
import type { SimActions } from "@/lib/sim/types";
import { SegmentedControl } from "./ui";

type SimulationControlsProps = {
  playing: boolean;
  speed: number;
  drift: number;
  volatility: number;
  actions: SimActions;
};

const SPEED_OPTIONS = SPEEDS.map((speed) => ({
  value: speed,
  label: `${speed}x`,
}));

export function SimulationControls({
  playing,
  speed,
  drift,
  volatility,
  actions,
}: SimulationControlsProps) {
  const volatilityId = useId();

  return (
    <>
      <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-hairline px-0.5 pt-2.5 pb-2">
        <button
          type="button"
          onClick={() => actions.setPlaying(!playing)}
          className="min-h-9 rounded-[10px] border border-hairline-strong bg-surface-soft px-3.5 py-1.5 text-sm font-extrabold text-ink hover:border-link"
        >
          {playing ? "❚❚ Jeda" : "▶ Putar"}
        </button>

        <SegmentedControl
          label="Kecepatan simulasi"
          value={speed}
          options={SPEED_OPTIONS}
          onChange={actions.setSpeed}
        />

        <SegmentedControl
          label="Arah tren simulasi"
          value={drift}
          options={TREND_OPTIONS}
          onChange={actions.setDrift}
        />

        <div className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-3">
          <label htmlFor={volatilityId}>Volatilitas</label>
          <input
            id={volatilityId}
            type="range"
            min={MIN_VOLATILITY}
            max={MAX_VOLATILITY}
            step={VOLATILITY_STEP}
            value={volatility}
            onChange={(event) =>
              actions.setVolatility(Number.parseFloat(event.target.value))
            }
            className="h-9 w-28 cursor-pointer accent-link"
          />
          <output
            htmlFor={volatilityId}
            className="rounded-full bg-surface-3 px-2 py-0.5 font-mono text-[12.5px] font-extrabold tabular-nums text-ink"
          >
            {fmtPlainPct(volatility)}
          </output>
        </div>

        <button
          type="button"
          onClick={actions.shock}
          className="min-h-9 rounded-[10px] border border-warning/50 bg-warning-soft px-3.5 py-1.5 text-sm font-extrabold text-warning-deep"
        >
          Lonjakan Harga ±
        </button>
      </div>
      <p className="mt-0.5 mb-1 px-0.5 text-xs text-ink-3">
        Atur tren &amp; volatilitas untuk mensimulasikan kondisi market: naik,
        turun, atau liar. Tombol lonjakan menggerakkan harga ±2–6% seketika —
        cara tercepat melihat likuidasi terjadi.
      </p>
    </>
  );
}
