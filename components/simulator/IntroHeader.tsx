export function IntroHeader() {
  return (
    <header className="px-0.5 pt-2.5 pb-3.5">
      <span className="inline-flex items-center gap-2 rounded-full border border-link/40 bg-link/10 px-3 py-1 text-micro font-bold text-link-deep">
        <i className="block h-2 w-2 animate-pulse rounded-full bg-success" />
        SIMULATOR EDUKASI • HARGA LIVE SIMULASI • TANPA UANG ASLI
      </span>
      <h1 className="mt-3 mb-1.5 text-display text-ink">
        Simulasi Futures BTC —{" "}
        <span className="text-success">Long</span> vs{" "}
        <span className="text-error">Short</span>
      </h1>
      <p className="max-w-3xl text-base leading-relaxed text-ink-3 sm:text-lead">
        Chart di bawah bergerak naik-turun secara real-time seperti market
        sungguhan. Buka posisi Long atau Short, lalu lihat profit / loss kamu
        bergerak mengikuti chart — sampai kamu tutup posisi, atau harga
        menyentuh likuidasi.
      </p>
    </header>
  );
}
