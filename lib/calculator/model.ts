import { LEVERAGES, MMR } from "@/lib/sim/constants";
import { calc } from "@/lib/sim/engine";
import type { Direction, Tone } from "@/lib/sim/types";

export type MarginCurrency = "USD" | "IDR";

export type CalculatorState = {
  dir: Direction;
  entry: number;
  margin: number;
  currency: MarginCurrency;
  rate: number;
  leverage: number;
  mark: number;
};

export type RiskLevel = "safe" | "warn" | "danger";

export type RiskTone = Tone | "warning";

export type RiskMeta = {
  level: RiskLevel;
  label: string;
  tone: RiskTone;
};

export type LeverageRow = {
  leverage: number;
  notional: number | null;
  liq: number | null;
  maxMovePct: number;
  riskLabel: string;
  riskTone: RiskTone;
  selected: boolean;
};

export const DEFAULT_RATE = 16500;
export const ENTRY_PRESETS = [51152, 53135, 60000, 97000] as const;
export const USD_MARGIN_PRESETS = [100, 500, 1000, 5000] as const;
export const IDR_MARGIN_PRESETS = [
  500000, 1000000, 5000000, 10000000, 25000000,
] as const;
export const RATE_PRESETS = [16000, 16500, 17000] as const;
export const LEVERAGE_PRESETS = [2, 5, 10, 20, 25, 50, 75, 100] as const;

const RISK_META: Record<RiskLevel, Omit<RiskMeta, "level">> = {
  safe: { label: "Risiko Rendah", tone: "positive" },
  warn: { label: "Risiko Sedang", tone: "warning" },
  danger: { label: "Risiko Tinggi", tone: "negative" },
};

export function toMarginUSD(
  margin: number,
  currency: MarginCurrency,
  rate: number,
): number {
  if (currency === "IDR") {
    return rate > 0 ? margin / rate : 0;
  }

  return margin;
}

export function riskFor(distPct: number): RiskMeta {
  const level: RiskLevel =
    distPct >= 15 ? "safe" : distPct >= 5 ? "warn" : "danger";

  return { level, ...RISK_META[level] };
}

export function leverageRisk(leverage: number): {
  label: string;
  tone: RiskTone;
} {
  if (leverage <= 5) return { label: "Relatif aman", tone: "positive" };
  if (leverage <= 20) return { label: "Moderat", tone: "neutral" };
  if (leverage <= 50) return { label: "Berisiko", tone: "warning" };

  return { label: "Sangat berisiko", tone: "negative" };
}

export function buildLeverageRows(
  entry: number,
  marginUSD: number,
  dir: Direction,
  selectedLeverage: number,
): LeverageRow[] {
  const canCalculate = entry > 0 && marginUSD > 0;

  return LEVERAGES.map((leverage) => {
    const risk = leverageRisk(leverage);
    const result = canCalculate
      ? calc(entry, marginUSD, leverage, entry, dir)
      : null;

    return {
      leverage,
      notional: marginUSD > 0 ? marginUSD * leverage : null,
      liq: result ? result.liq : null,
      maxMovePct: Math.abs(1 / leverage - MMR) * 100,
      riskLabel: risk.label,
      riskTone: risk.tone,
      selected: leverage === selectedLeverage,
    };
  });
}

function groupThousands(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatAbs(value: number, decimals: number): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const [whole, fraction] = fixed.split(".");
  const grouped = groupThousands(whole);

  return decimals > 0 ? `${grouped},${fraction}` : grouped;
}

export function fmtIDR(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) {
    return "-";
  }

  const sign = value < 0 ? "-" : "";

  return `${sign}Rp${formatAbs(value, decimals)}`;
}
