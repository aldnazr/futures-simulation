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
import { Button, IconButton, SegmentedControl } from "./ui";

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

function PlayIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M5 3.2v9.6L12.5 8 5 3.2Z" />
    </svg>
  );
}

function PauseIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
    >
      <rect x="4" y="3" width="2.75" height="10" rx="0.5" />
      <rect x="9.25" y="3" width="2.75" height="10" rx="0.5" />
    </svg>
  );
}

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
      <div className="mt-4 flex flex-col items-stretch gap-4 border-t border-hairline px-0.5 pb-2 pt-2.5 sm:flex-row sm:flex-wrap sm:items-center">
        <IconButton
          label={playing ? "Jeda simulasi" : "Putar simulasi"}
          onClick={() => actions.setPlaying(!playing)}
        >
          {playing ? <PauseIcon /> : <PlayIcon />}
        </IconButton>

        <SegmentedControl
          label="Kecepatan simulasi"
          value={speed}
          options={SPEED_OPTIONS}
          onChange={actions.setSpeed}
          className="[&>button]:flex-1 sm:[&>button]:flex-initial"
        />

        <SegmentedControl
          label="Arah tren simulasi"
          value={drift}
          options={TREND_OPTIONS}
          onChange={actions.setDrift}
          className="[&>button]:flex-1 sm:[&>button]:flex-initial"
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
            aria-valuetext={fmtPlainPct(volatility)}
            onChange={(event) =>
              actions.setVolatility(Number.parseFloat(event.target.value))
            }
            className="h-11 min-w-0 flex-1 cursor-pointer accent-link sm:w-28 sm:flex-none"
          />
          <output
            htmlFor={volatilityId}
            className="rounded-md bg-surface-3 px-2 py-0.5 font-mono text-[12px] font-semibold tabular-nums text-ink"
          >
            {fmtPlainPct(volatility)}
          </output>
        </div>

        <Button variant="secondary" size="sm" onClick={actions.shock}>
          Lonjakan 2% sampai 6%
        </Button>

        <Button variant="ghost" size="sm" onClick={actions.reset}>
          Reset sesi
        </Button>
      </div>
      <p className="mb-1 mt-0.5 px-0.5 text-xs leading-relaxed text-ink-3">
        Atur tren dan volatilitas untuk mensimulasikan kondisi market: naik,
        turun, atau liar. Tombol lonjakan menggerakkan harga 2% sampai 6%
        seketika, cara tercepat melihat likuidasi terjadi.
      </p>
    </>
  );
}
