import {
  LIVE_CHART_HEIGHT,
  LIVE_CHART_POINTS,
  PNL_CHART_HEIGHT,
} from "./constants";
import { calc } from "./engine";
import { fmtInt, fmtTime, fmtUSD } from "./format";
import type { CalcResult, HistPoint, Position, SimContext } from "./types";

export type ChartPalette = {
  canvas: string;
  surface3: string;
  hairline: string;
  ink: string;
  ink2: string;
  ink3: string;
  link: string;
  success: string;
  error: string;
};

export const FALLBACK_CHART_PALETTE: ChartPalette = {
  canvas: "#ffffff",
  surface3: "#ebebeb",
  hairline: "#ebebeb",
  ink: "#171717",
  ink2: "#4d4d4d",
  ink3: "#6b6b6b",
  link: "#0070f3",
  success: "#067a46",
  error: "#d10000",
};

const MONO_FONT = "11px ui-monospace, Menlo, Consolas, monospace";
const MONO_FONT_BOLD = "bold 12px ui-monospace, Menlo, Consolas, monospace";
const MONO_FONT_BOLD_SMALL =
  "bold 11px ui-monospace, Menlo, Consolas, monospace";

export function withAlpha(hex: string, alpha: number): string {
  const value = hex.trim().replace("#", "");
  if (value.length !== 6 && value.length !== 3) {
    return hex;
  }

  const full =
    value.length === 3
      ? value
          .split("")
          .map((char) => char + char)
          .join("")
      : value;
  const red = Number.parseInt(full.slice(0, 2), 16);
  const green = Number.parseInt(full.slice(2, 4), 16);
  const blue = Number.parseInt(full.slice(4, 6), 16);

  if ([red, green, blue].some((channel) => Number.isNaN(channel))) {
    return hex;
  }

  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

export function prepareCanvas(
  canvas: HTMLCanvasElement,
  cssHeight: number,
): { ctx: CanvasRenderingContext2D; width: number; height: number } | null {
  const width = canvas.clientWidth;
  if (!width) {
    return null;
  }

  const dpr = window.devicePixelRatio || 1;
  const targetWidth = Math.round(width * dpr);
  const targetHeight = Math.round(cssHeight * dpr);

  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return null;
  }

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, cssHeight);

  return { ctx, width, height: cssHeight };
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.arcTo(x + width, y, x + width, y + radius, radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
  ctx.lineTo(x + radius, y + height);
  ctx.arcTo(x, y + height, x, y + height - radius, radius);
  ctx.lineTo(x, y + radius);
  ctx.arcTo(x, y, x + radius, y, radius);
  ctx.closePath();
}

export type LiveChartInput = {
  hist: HistPoint[];
  price: number;
  position: Position | null;
};

export function drawLiveChart(
  canvas: HTMLCanvasElement,
  input: LiveChartInput,
  palette: ChartPalette,
): void {
  const prepared = prepareCanvas(canvas, LIVE_CHART_HEIGHT);
  if (!prepared) {
    return;
  }

  const { ctx, width, height } = prepared;
  const paddingLeft = 8;
  const paddingRight = 86;
  const paddingTop = 12;
  const paddingBottom = 22;
  const data = input.hist.slice(-LIVE_CHART_POINTS);

  if (data.length < 2) {
    return;
  }

  let low = Infinity;
  let high = -Infinity;

  for (const point of data) {
    low = Math.min(low, point.price);
    high = Math.max(high, point.price);
  }

  if (input.position) {
    low = Math.min(low, input.position.liq, input.position.entry);
    high = Math.max(high, input.position.liq, input.position.entry);
  }

  const padding = (high - low) * 0.14 || 100;
  low -= padding;
  high += padding;

  const xAt = (index: number) =>
    paddingLeft +
    (index / (data.length - 1)) * (width - paddingLeft - paddingRight);
  const yAt = (price: number) =>
    paddingTop +
    ((high - price) / (high - low)) * (height - paddingTop - paddingBottom);

  ctx.font = MONO_FONT;

  for (let grid = 0; grid <= 3; grid++) {
    const gridValue = low + ((high - low) * grid) / 3;
    ctx.strokeStyle = palette.hairline;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(paddingLeft, yAt(gridValue));
    ctx.lineTo(width - paddingRight, yAt(gridValue));
    ctx.stroke();
    ctx.fillStyle = palette.ink3;
    ctx.textAlign = "left";
    ctx.fillText(
      fmtInt(gridValue),
      width - paddingRight + 8,
      yAt(gridValue) + 4,
    );
  }

  if (input.position) {
    const liquidationY = yAt(input.position.liq);
    const entryY = yAt(input.position.entry);

    ctx.fillStyle = withAlpha(palette.error, 0.07);
    if (input.position.dir === "long") {
      ctx.fillRect(
        paddingLeft,
        liquidationY,
        width - paddingLeft - paddingRight,
        Math.max(0, height - paddingBottom - liquidationY),
      );
    } else {
      ctx.fillRect(
        paddingLeft,
        paddingTop,
        width - paddingLeft - paddingRight,
        Math.max(0, liquidationY - paddingTop),
      );
    }

    ctx.strokeStyle = palette.ink3;
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(paddingLeft, entryY);
    ctx.lineTo(width - paddingRight, entryY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = palette.ink2;
    ctx.textAlign = "left";
    ctx.fillText(
      `Entry ${fmtUSD(input.position.entry)}`,
      paddingLeft + 4,
      entryY - 6,
    );

    ctx.strokeStyle = palette.error;
    ctx.lineWidth = 1.2;
    ctx.setLineDash([5, 3]);
    ctx.beginPath();
    ctx.moveTo(paddingLeft, liquidationY);
    ctx.lineTo(width - paddingRight, liquidationY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = palette.error;
    ctx.fillText(
      `Liq ${fmtUSD(input.position.liq)}`,
      paddingLeft + 4,
      liquidationY + 15,
    );
  }

  const gradient = ctx.createLinearGradient(
    0,
    paddingTop,
    0,
    height - paddingBottom,
  );
  gradient.addColorStop(0, withAlpha(palette.link, 0.28));
  gradient.addColorStop(1, withAlpha(palette.link, 0));

  ctx.beginPath();
  data.forEach((point, index) => {
    const x = xAt(index);
    const y = yAt(point.price);
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.lineTo(xAt(data.length - 1), height - paddingBottom);
  ctx.lineTo(xAt(0), height - paddingBottom);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  data.forEach((point, index) => {
    const x = xAt(index);
    const y = yAt(point.price);
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  });
  ctx.strokeStyle = palette.link;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.stroke();

  const currentY = yAt(input.price);
  const currentX = xAt(data.length - 1);

  ctx.strokeStyle = withAlpha(palette.ink3, 0.55);
  ctx.lineWidth = 1;
  ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.moveTo(paddingLeft, currentY);
  ctx.lineTo(width - paddingRight, currentY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.beginPath();
  ctx.arc(currentX, currentY, 9, 0, Math.PI * 2);
  ctx.fillStyle = withAlpha(palette.link, 0.3);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(currentX, currentY, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = palette.link;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = palette.canvas;
  ctx.stroke();

  const chipText = fmtUSD(input.price, 0);
  ctx.font = MONO_FONT_BOLD;
  const chipWidth = Math.max(64, ctx.measureText(chipText).width + 18);
  const chipX = width - chipWidth - 2;
  const chipY = Math.min(
    Math.max(currentY - 11, 2),
    height - paddingBottom - 22,
  );

  roundedRect(ctx, chipX, chipY, chipWidth, 22, 6);
  ctx.fillStyle = palette.link;
  ctx.fill();
  ctx.fillStyle = palette.canvas;
  ctx.textAlign = "center";
  ctx.fillText(chipText, chipX + chipWidth / 2, chipY + 15);

  ctx.font = MONO_FONT;
  ctx.fillStyle = palette.ink3;

  for (let index = 0; index < 5; index++) {
    const dataIndex = Math.round(((data.length - 1) * index) / 4);
    ctx.textAlign = "center";
    ctx.fillText(
      fmtTime(data[dataIndex].minute),
      Math.min(Math.max(xAt(dataIndex), 22), width - paddingRight - 10),
      height - 6,
    );
  }
}

export type PnlCurveInput = {
  context: SimContext;
  result: CalcResult;
  price: number;
};

export function drawPnlCurve(
  canvas: HTMLCanvasElement,
  input: PnlCurveInput,
  palette: ChartPalette,
): void {
  const prepared = prepareCanvas(canvas, PNL_CHART_HEIGHT);
  if (!prepared) {
    return;
  }

  const { ctx, width, height } = prepared;
  const paddingLeft = 58;
  const paddingRight = 12;
  const paddingTop = 12;
  const paddingBottom = 28;
  const entry = input.context.entry;

  let low = entry * 0.55;
  let high = entry * 1.45;
  low = Math.min(low, input.result.liq * 0.97, input.price * 0.98);
  high = Math.max(high, input.result.liq * 1.03, input.price * 1.02);

  const maxPnl = input.context.margin * 1.6;
  const xAt = (price: number) =>
    paddingLeft +
    ((price - low) / (high - low)) * (width - paddingLeft - paddingRight);
  const yAt = (value: number) =>
    paddingTop + ((maxPnl - value) / (2 * maxPnl)) * (height - paddingTop - paddingBottom);

  const zeroY = yAt(0);
  const entryX = xAt(entry);
  const liquidationX = xAt(input.result.liq);
  const exitX = Math.min(Math.max(xAt(input.price), paddingLeft), width - paddingRight);
  const exitY = yAt(Math.max(input.result.pnl, -input.context.margin));

  ctx.font = MONO_FONT;
  ctx.strokeStyle = palette.ink3;
  ctx.lineWidth = 1;
  ctx.setLineDash([4, 3]);
  ctx.beginPath();
  ctx.moveTo(paddingLeft, zeroY);
  ctx.lineTo(width - paddingRight, zeroY);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = palette.ink3;
  ctx.textAlign = "right";
  ctx.fillText("$0", paddingLeft - 6, zeroY + 4);
  ctx.fillText(`+${Math.round(maxPnl)}`, paddingLeft - 6, yAt(maxPnl) + 4);
  ctx.fillText(`-${Math.round(maxPnl)}`, paddingLeft - 6, yAt(-maxPnl) + 4);

  ctx.fillStyle = withAlpha(palette.error, 0.08);
  if (input.context.dir === "long") {
    ctx.fillRect(
      paddingLeft,
      paddingTop,
      Math.max(0, liquidationX - paddingLeft),
      height - paddingTop - paddingBottom,
    );
  } else {
    ctx.fillRect(
      liquidationX,
      paddingTop,
      Math.max(0, width - paddingRight - liquidationX),
      height - paddingTop - paddingBottom,
    );
  }

  ctx.strokeStyle = palette.error;
  ctx.lineWidth = 1.5;
  ctx.setLineDash([5, 3]);
  ctx.beginPath();
  ctx.moveTo(liquidationX, paddingTop);
  ctx.lineTo(liquidationX, height - paddingBottom);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = palette.error;
  ctx.textAlign = "center";
  ctx.fillText(
    `Liq ${fmtUSD(input.result.liq)}`,
    Math.min(Math.max(liquidationX, paddingLeft + 36), width - paddingRight - 36),
    height - 10,
  );

  ctx.strokeStyle = palette.ink3;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(entryX, paddingTop);
  ctx.lineTo(entryX, height - paddingBottom);
  ctx.stroke();
  ctx.fillStyle = palette.ink3;
  ctx.fillText(
    `Entry ${fmtUSD(entry)}`,
    Math.min(Math.max(entryX, paddingLeft + 40), width - paddingRight - 40),
    height - 10,
  );

  ctx.beginPath();
  const segments = 80;
  for (let index = 0; index <= segments; index++) {
    const price = low + ((high - low) * index) / segments;
    const curve = calc(
      entry,
      input.context.margin,
      input.context.leverage,
      price,
      input.context.dir,
    );
    const x = xAt(price);
    const y = yAt(Math.max(curve.pnl, -input.context.margin));
    if (index === 0) {
      ctx.moveTo(x, y);
    } else {
      ctx.lineTo(x, y);
    }
  }
  ctx.strokeStyle =
    input.context.dir === "long" ? palette.success : palette.error;
  ctx.lineWidth = 2.5;
  ctx.lineJoin = "round";
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(exitX, exitY, 6, 0, Math.PI * 2);
  ctx.fillStyle = palette.link;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = palette.canvas;
  ctx.stroke();

  ctx.font = MONO_FONT_BOLD_SMALL;
  ctx.fillStyle = palette.link;
  ctx.textAlign = "center";
  ctx.fillText(
    `Live ${fmtUSD(input.price)}`,
    Math.min(Math.max(exitX, 74), width - 74),
    Math.max(exitY - 12, 12),
  );
}
