"use client";

import { m } from "motion/react";
import { cn } from "@/lib/cn";
import { useTheme, type ThemePreference } from "./useTheme";

function SystemIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <rect x="1.75" y="2.75" width="12.5" height="8.5" rx="1.25" />
      <path d="M5.5 14h5M8 11.25V14" strokeLinecap="round" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="3.1" />
      <path
        d="M8 1.4v1.4M8 13.2v1.4M1.4 8h1.4M13.2 8h1.4M3.3 3.3l1 1M11.7 11.7l1 1M12.7 3.3l-1 1M4.3 11.7l-1 1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        d="M13.2 9.6A5.6 5.6 0 1 1 6.4 2.8a4.6 4.6 0 0 0 6.8 6.8Z"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const OPTIONS: ReadonlyArray<{
  value: ThemePreference;
  label: string;
  ariaLabel: string;
  icon: React.ReactNode;
}> = [
  {
    value: "system",
    label: "Sistem",
    ariaLabel: "Tema: ikuti sistem",
    icon: <SystemIcon />,
  },
  {
    value: "light",
    label: "Terang",
    ariaLabel: "Tema: terang",
    icon: <SunIcon />,
  },
  {
    value: "dark",
    label: "Gelap",
    ariaLabel: "Tema: gelap",
    icon: <MoonIcon />,
  },
];

export function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <div
      role="group"
      aria-label="Tema tampilan"
      className="inline-flex items-center gap-0.5 rounded-lg border border-hairline bg-surface-soft p-1"
    >
      {OPTIONS.map((option) => {
        const active = preference === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-label={option.ariaLabel}
            aria-pressed={active}
            onClick={() => setPreference(option.value)}
            className={cn(
              "inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition-surface sm:px-3",
              active
                ? "border border-hairline bg-surface text-ink"
                : "border border-transparent text-ink-3 hover:text-ink",
            )}
          >
            <m.span
              aria-hidden="true"
              className="grid place-items-center"
              initial={false}
              animate={{ opacity: active ? 1 : 0.7 }}
              transition={{ duration: 0.18 }}
            >
              {option.icon}
            </m.span>
            <span className="hidden sm:inline">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
