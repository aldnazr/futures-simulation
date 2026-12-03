import { Section, Tag } from "./ui";

export function LongShortSection() {
  return (
    <Section
      title="Long vs Short — Bedanya Apa?"
      description="Di futures, kamu tidak harus membeli BTC dulu untuk untung. Kamu bisa bertaruh ke dua arah — tapi risiko keduanya sama besarnya."
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="rounded-card border border-t-4 border-hairline border-t-success bg-surface p-5">
          <Tag tone="positive">▲ Long</Tag>
          <h3 className="mt-2 mb-1.5 text-lg font-bold text-ink">
            Bertaruh Harga Naik
          </h3>
          <p className="text-sm text-ink-3">
            Kamu “membeli” kontrak di harga entry dan untung saat harga naik.
            Mirip beli biasa, tapi dengan leverage.
          </p>
          <ul className="mt-2.5 list-disc pl-5 text-sm text-ink-3">
            <li className="my-1">
              <b className="text-ink">Untung:</b> harga sekarang &gt; harga entry
            </li>
            <li className="my-1">
              <b className="text-ink">Rugi:</b> harga turun dari entry
            </li>
            <li className="my-1">
              <b className="text-ink">Likuidasi:</b> jika harga turun terlalu
              jauh (± 100% ÷ leverage)
            </li>
            <li className="my-1">
              <b className="text-ink">Contoh:</b> Long 10x di $97.000, harga naik
              ke $106.700 (+10%) → ROE +100%
            </li>
          </ul>
        </div>

        <div className="rounded-card border border-t-4 border-hairline border-t-error bg-surface p-5">
          <Tag tone="negative">▼ Short</Tag>
          <h3 className="mt-2 mb-1.5 text-lg font-bold text-ink">
            Bertaruh Harga Turun
          </h3>
          <p className="text-sm text-ink-3">
            Kamu “menjual” kontrak di harga entry dan untung saat harga turun.
            Cara profit dari market yang sedang jatuh.
          </p>
          <ul className="mt-2.5 list-disc pl-5 text-sm text-ink-3">
            <li className="my-1">
              <b className="text-ink">Untung:</b> harga sekarang &lt; harga entry
            </li>
            <li className="my-1">
              <b className="text-ink">Rugi:</b> harga naik dari entry
            </li>
            <li className="my-1">
              <b className="text-ink">Likuidasi:</b> jika harga naik terlalu jauh
              (± 100% ÷ leverage)
            </li>
            <li className="my-1">
              <b className="text-ink">Contoh:</b> Short 10x di $97.000, harga
              turun ke $87.300 (−10%) → ROE +100%
            </li>
          </ul>
        </div>
      </div>
    </Section>
  );
}
