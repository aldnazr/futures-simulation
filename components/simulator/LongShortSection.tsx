import { Section } from "./ui";

function UpMarker() {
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
      <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DownMarker() {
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
      <path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const ROWS = [
  {
    label: "Arah",
    long: "Membeli kontrak, untung saat harga naik.",
    short: "Menjual kontrak, untung saat harga turun.",
  },
  {
    label: "Untung",
    long: "Harga sekarang di atas harga entry.",
    short: "Harga sekarang di bawah harga entry.",
  },
  {
    label: "Rugi",
    long: "Harga turun dari harga entry.",
    short: "Harga naik dari harga entry.",
  },
  {
    label: "Likuidasi",
    long: "Harga turun terlalu jauh, sekitar 100% dibagi leverage.",
    short: "Harga naik terlalu jauh, sekitar 100% dibagi leverage.",
  },
  {
    label: "Contoh",
    long: "Long 10x di $97.000, harga naik ke $106.700 (+10%), ROE +100%.",
    short: "Short 10x di $97.000, harga turun ke $87.300 (-10%), ROE +100%.",
  },
];

export function LongShortSection() {
  return (
    <Section
      index="01"
      variant="split"
      title="Long vs Short: apa bedanya?"
      description="Di futures, kamu tidak harus membeli BTC dulu untuk untung. Kamu bisa bertaruh ke dua arah, tapi risiko keduanya sama besar."
    >
      <div className="overflow-hidden rounded-card border border-hairline bg-surface">
        <div className="hidden grid-cols-[9rem_1fr_1fr] border-b border-hairline bg-surface-2 sm:grid">
          <span className="p-3 text-xs font-semibold text-ink-3">Arah</span>
          <span className="flex items-center gap-1.5 border-l border-hairline p-3 text-sm font-semibold text-success">
            <UpMarker /> Long
          </span>
          <span className="flex items-center gap-1.5 border-l border-hairline p-3 text-sm font-semibold text-error">
            <DownMarker /> Short
          </span>
        </div>

        {ROWS.map((row) => (
          <div
            key={row.label}
            className="grid grid-cols-1 gap-2 border-b border-hairline p-4 last:border-b-0 sm:grid-cols-[9rem_1fr_1fr] sm:gap-0 sm:p-0"
          >
            <span className="text-xs font-semibold text-ink-3 sm:p-3">
              {row.label}
            </span>
            <p className="text-sm leading-relaxed text-ink-2 sm:border-l sm:border-hairline sm:p-3">
              <span className="mr-1 font-semibold text-success sm:hidden">
                Long:
              </span>
              {row.long}
            </p>
            <p className="text-sm leading-relaxed text-ink-2 sm:border-l sm:border-hairline sm:p-3">
              <span className="mr-1 font-semibold text-error sm:hidden">
                Short:
              </span>
              {row.short}
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
