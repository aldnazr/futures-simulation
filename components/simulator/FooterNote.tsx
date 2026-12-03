export function FooterNote() {
  return (
    <footer className="mt-10 border-t border-hairline pt-4 text-[12.5px] leading-relaxed text-ink-3">
      <p>
        Simulasi edukasi Futures BTC Perpetual. Harga dan order book digerakkan
        mesin simulasi lokal di browser kamu.
      </p>
      <p className="mt-1">
        Fee diasumsikan taker 0,05% per sisi dan maintenance margin 0,5%. Angka
        aktual berbeda di tiap bursa.
      </p>
    </footer>
  );
}
