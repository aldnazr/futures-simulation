"use client";

import { m } from "motion/react";
import { ThemeToggle } from "./theme/ThemeToggle";

const META = ["Sintetis", "Tanpa uang asli", "Data lokal"];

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
        Simulasi Futures BTC:{" "}
        <span className="text-success">Long</span> vs{" "}
        <span className="text-error">Short</span>
      </h1>

      <p className="mt-4 max-w-3xl text-base leading-relaxed text-ink-3 sm:text-lead">
        Chart di bawah bergerak naik-turun seperti market sungguhan. Buka posisi
        Long atau Short, lalu lihat profit atau loss kamu bergerak mengikuti
        chart, sampai kamu tutup posisi atau harga menyentuh likuidasi.
      </p>

      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[11px] text-ink-3">
        {META.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </m.header>
  );
}
