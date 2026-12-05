function groupThousands(value: string): string {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function formatAbs(value: number, decimals: number): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const [whole, fraction] = fixed.split(".");
  const grouped = groupThousands(whole);

  return decimals > 0 ? `${grouped},${fraction}` : grouped;
}

export function fmtUSD(value: number, decimals?: number): string {
  const places = decimals ?? (Math.abs(value) < 1000 ? 2 : 0);
  const prefix = value < 0 ? "-$" : "$";

  return prefix + formatAbs(value, places);
}

export function fmtSign(value: number, decimals?: number): string {
  return (value >= 0 ? "+" : "") + fmtUSD(value, decimals);
}

export function fmtPct(value: number): string {
  return (value >= 0 ? "+" : "-") + formatAbs(value, 2) + "%";
}

export function fmtInt(value: number): string {
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";

  return sign + groupThousands(String(Math.abs(rounded)));
}

export function fmtQty(value: number): string {
  return formatAbs(value, 5) + " BTC";
}

export function fmtTime(minutes: number): string {
  const normalized = ((minutes % 1440) + 1440) % 1440;
  const hours = Math.floor(normalized / 60);
  const mins = normalized % 60;

  return `${hours < 10 ? "0" : ""}${hours}:${mins < 10 ? "0" : ""}${mins}`;
}

export function fmtSpreadPct(value: number): string {
  return formatAbs(value, 3) + "%";
}

export function fmtPlainPct(value: number, decimals = 2): string {
  return formatAbs(value, decimals) + "%";
}
