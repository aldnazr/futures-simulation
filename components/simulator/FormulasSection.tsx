import { Section } from "./ui";

export function FormulasSection() {
  return (
    <Section
      title="Rumus yang Dipakai Simulator Ini"
      description="Tidak ada angka sulap — semua hasil di atas dihitung dengan rumus standar futures perpetual berikut:"
    >
      <pre className="overflow-x-auto rounded-card border border-hairline bg-surface-2 p-5 font-mono text-[13.5px] leading-relaxed text-ink-2">
        <code>
          <span className="text-ink-3">// Ukuran posisi</span>
          {"\n"}
          Nilai Posisi (Notional) = Margin × Leverage{"\n"}
          Jumlah BTC = Notional ÷ Harga Entry{"\n\n"}
          <span className="text-ink-3">// Profit / Loss</span>
          {"\n"}
          PnL LONG = Jumlah BTC × (Harga Sekarang − Harga Entry){"\n"}
          PnL SHORT = Jumlah BTC × (Harga Entry − Harga Sekarang){"\n"}
          ROE = PnL ÷ Margin × 100%{"\n\n"}
          <span className="text-ink-3">
            // Harga likuidasi (perkiraan, MMR 0,5%)
          </span>
          {"\n"}
          LONG : Entry × (1 − 1/Leverage + 0,005){"\n"}
          SHORT : Entry × (1 + 1/Leverage − 0,005)
        </code>
      </pre>
    </Section>
  );
}
