"use client";

import Link from "next/link";
import { m } from "motion/react";
import { ThemeToggle } from "@/components/simulator/theme/ThemeToggle";

function BackIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <path
        d="M10 3.5 5.5 8l4.5 4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CalculatorHeader() {
  return (
    <m.header
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <div className="flex items-center justify-between gap-3 pt-2">
        <Link
          href="/"
          aria-label="Kembali ke halaman simulasi"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface-soft px-3 text-sm font-semibold text-ink transition-colors hover:border-link"
        >
          <BackIcon />
          <span>
            Kembali<span className="hidden sm:inline"> ke simulasi</span>
          </span>
        </Link>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-xs font-semibold text-ink-3 sm:inline">
            kalkulator/liq
          </span>
          <ThemeToggle />
        </div>
      </div>

      <h1 className="mt-7 max-w-4xl text-display text-ink">
        Di harga berapa posisi BTC kamu{" "}
        <span className="text-link">likuidasi?</span>
      </h1>

      <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-3 sm:text-lead">
        Masukkan harga entry BTC dan modal margin, lalu pilih arah dan leverage.
        Harga likuidasi, ukuran posisi, dan jarak amanmu langsung terhitung di
        browser.
      </p>
    </m.header>
  );
}
