"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  ThemeContext,
  type ResolvedTheme,
  type ThemePreference,
} from "./useTheme";

const STORAGE_KEY = "futures-sim-theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

function readStoredPreference(): ThemePreference {
  const stored = document.documentElement.dataset.themePreference;

  return stored === "light" || stored === "dark" ? stored : "system";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>("system");
  const [systemDark, setSystemDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setPreferenceState(readStoredPreference());

    const media = window.matchMedia(DARK_QUERY);
    setSystemDark(media.matches);
    setMounted(true);

    const onChange = (event: MediaQueryListEvent) => {
      setSystemDark(event.matches);
    };

    media.addEventListener("change", onChange);

    return () => media.removeEventListener("change", onChange);
  }, []);

  const resolved: ResolvedTheme =
    preference === "system" ? (systemDark ? "dark" : "light") : preference;

  useEffect(() => {
    if (!mounted) {
      return;
    }

    const root = document.documentElement;
    root.dataset.theme = resolved;
    root.dataset.themePreference = preference;

    try {
      localStorage.setItem(STORAGE_KEY, preference);
    } catch {
      // Private mode atau storage penuh: tema tetap berlaku untuk sesi ini.
    }

    window.dispatchEvent(new Event("futures-theme-change"));
  }, [mounted, preference, resolved]);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
  }, []);

  const value = useMemo(
    () => ({ preference, resolved, setPreference }),
    [preference, resolved, setPreference],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
