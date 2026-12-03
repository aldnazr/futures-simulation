export function RiskWarning() {
  return (
    <section
      aria-labelledby="risk-heading"
      className="mt-12 rounded-panel border border-warning/50 bg-warning-soft p-5 text-ink md:mt-16 md:p-6"
    >
      <h2 id="risk-heading" className="text-lg font-bold">
        Peringatan risiko: baca sebelum trading sungguhan
      </h2>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-2">
        Trading futures kripto dengan leverage berisiko sangat tinggi. Leverage
        tinggi memperbesar peluang kerugian besar dalam waktu singkat.
      </p>

      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <div>
          <h3 className="text-xs font-semibold text-warning-deep">
            Yang perlu kamu sadari
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-ink-2">
            <li>
              Kamu bisa kehilangan seluruh margin dalam hitungan menit, terutama
              di leverage tinggi.
            </li>
            <li>
              Pada leverage 10x, pergerakan sekitar 9,5% melawan posisi sudah
              menyentuh harga likuidasi.
            </li>
            <li>
              Simulator ini untuk edukasi. Bukan saran keuangan, bukan sinyal,
              dan bukan ajakan trading.
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold text-warning-deep">
            Sebelum trading sungguhan
          </h3>
          <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm leading-relaxed text-ink-2">
            <li>
              Latihan dulu dengan paper trading atau testnet bursa sampai
              konsisten.
            </li>
            <li>Jangan pernah memakai uang kebutuhan hidup.</li>
            <li>
              Tinjau jarak likuidasi sebelum membuka posisi, bukan setelah harga
              bergerak.
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
