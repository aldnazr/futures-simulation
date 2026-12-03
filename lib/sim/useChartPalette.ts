"use client";

import { useSyncExternalStore } from "react";
import { FALLBACK_CHART_PALETTE, type ChartPalette } from "./chart";

let cachedTheme: string | null = null;
let cachedPalette: ChartPalette = FALLBACK_CHART_PALETTE;

function readPalette(): ChartPalette {
  const styles = window.getComputedStyle(document.documentElement);
  const read = (property: string, fallback: string) =>
    styles.getPropertyValue(property).trim() || fallback;

  return {
    canvas: read("--app-canvas", FALLBACK_CHART_PALETTE.canvas),
    surface3: read("--app-surface-3", FALLBACK_CHART_PALETTE.surface3),
    hairline: read("--app-hairline", FALLBACK_CHART_PALETTE.hairline),
    ink: read("--app-ink", FALLBACK_CHART_PALETTE.ink),
    ink2: read("--app-ink-2", FALLBACK_CHART_PALETTE.ink2),
    ink3: read("--app-ink-3", FALLBACK_CHART_PALETTE.ink3),
    link: read("--app-link", FALLBACK_CHART_PALETTE.link),
    success: read("--app-success", FALLBACK_CHART_PALETTE.success),
    error: read("--app-error", FALLBACK_CHART_PALETTE.error),
  };
}

function subscribe(onStoreChange: () => void): () => void {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const onThemeChange = () => onStoreChange();

  media.addEventListener("change", onThemeChange);
  window.addEventListener("futures-theme-change", onThemeChange);

  return () => {
    media.removeEventListener("change", onThemeChange);
    window.removeEventListener("futures-theme-change", onThemeChange);
  };
}

function getSnapshot(): ChartPalette {
  if (typeof window === "undefined") {
    return FALLBACK_CHART_PALETTE;
  }

  const rootTheme = document.documentElement.dataset.theme;
  const theme =
    rootTheme === "dark" || rootTheme === "light"
      ? rootTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";

  if (theme !== cachedTheme) {
    cachedTheme = theme;
    cachedPalette = readPalette();
  }

  return cachedPalette;
}

function getServerSnapshot(): ChartPalette {
  return FALLBACK_CHART_PALETTE;
}

export function useChartPalette(): ChartPalette {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
