import { cn } from "@/lib/cn";
import { Section } from "./ui";

const GROUPS = [
  {
    title: "Ukuran posisi",
    rows: [
      { label: "Nilai posisi (notional)", expr: "Margin × Leverage" },
      { label: "Jumlah BTC", expr: "Notional ÷ Harga Entry" },
    ],
  },
  {
    title: "Profit dan loss",
    rows: [
      {
        label: "PnL Long",
        expr: "Jumlah BTC × (Harga Sekarang − Harga Entry)",
      },
      {
        label: "PnL Short",
        expr: "Jumlah BTC × (Harga Entry − Harga Sekarang)",
      },
      { label: "ROE", expr: "PnL ÷ Margin × 100%" },
    ],
  },
  {
    title: "Harga likuidasi (MMR 0,5%)",
    rows: [
      { label: "Long", expr: "Entry × (1 − 1/Leverage + 0,005)" },
      { label: "Short", expr: "Entry × (1 + 1/Leverage − 0,005)" },
    ],
  },
];

export function FormulasSection() {
  return (
    <Section
      index="04"
      variant="compact"
      title="Rumus yang dipakai simulator ini"
      description="Semua hasil di terminal dihitung dengan rumus standar futures perpetual berikut."
    >
      <div className="rounded-card border border-hairline bg-surface">
        <div className="grid gap-x-10 gap-y-6 p-4 sm:p-5 md:grid-cols-2">
          {GROUPS.map((group) => (
            <div
              key={group.title}
              className={cn(
                group.title.startsWith("Harga likuidasi") &&
                  "md:col-span-2 md:max-w-2xl",
              )}
            >
              <h3 className="text-xs font-semibold text-ink-3">
                {group.title}
              </h3>
              <dl className="mt-2 space-y-2">
                {group.rows.map((row) => (
                  <div
                    key={row.label}
                    className="grid gap-1 sm:grid-cols-[10rem_1fr] sm:items-baseline"
                  >
                    <dt className="text-[13px] text-ink-3">{row.label}</dt>
                    <dd>
                      <code className="inline-block rounded-md bg-surface-2 px-2 py-1 font-mono text-[12.5px] text-ink">
                        {row.expr}
                      </code>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
