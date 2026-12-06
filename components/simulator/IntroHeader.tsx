"use client";

import Link from "next/link";
import { m } from "motion/react";
import { CalculatorIcon } from "./icons/CalculatorIcon";
import { ThemeToggle } from "./theme/ThemeToggle";

export function IntroHeader() {
  return (
    <m.header
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24 }}
    >
      <div className="flex items-start justify-between gap-4 pt-2">
        <span className="font-mono text-xs font-semibold text-ink-3">
          futures/sim
        </span>
        <ThemeToggle />
      </div>

      <h1 className="mt-7 max-w-4xl text-display text-ink md:text-display-lg">
        Simulasi Futures BTC: <span className="text-success">Long</span> vs{" "}
        <span className="text-error">Short</span>
      </h1>

      <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-3 sm:text-lead">
        Chart di bawah bergerak naik-turun seperti market sungguhan. Buka posisi
        Long atau Short, lalu lihat profit atau loss kamu bergerak mengikuti
        chart, sampai kamu tutup posisi atau harga menyentuh likuidasi.
      </p>

      <Link
        href="/calculator"
        className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-hairline-strong bg-surface-soft px-4 text-sm font-semibold text-ink transition-colors hover:border-link"
      >
        <CalculatorIcon />
        Buka kalkulator likuidasi
      </Link>
    </m.header>
  );
}
