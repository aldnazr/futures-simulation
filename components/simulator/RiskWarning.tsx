export function RiskWarning() {
  return (
    <div className="mt-8 rounded-panel border border-warning/50 bg-warning-soft p-5 text-ink">
      <h2 className="mb-2 text-lg font-bold">
        ⚠️ Peringatan Risiko — Baca Sebelum Trading Sungguhan
      </h2>
      <p className="m-0 text-sm">
        Trading futures kripto dengan leverage adalah aktivitas berisiko sangat
        tinggi. Mayoritas trader ritel kehilangan uang di produk berleverage.
      </p>
      <ul className="mt-2 list-disc pl-5 text-sm">
        <li className="my-1.5">
          Kamu bisa kehilangan <b>seluruh margin dalam hitungan menit</b>,
          terutama di leverage tinggi.
        </li>
        <li className="my-1.5">
          Volatilitas BTC bisa bergerak 5–10% dalam sehari — cukup untuk
          melikuidasi leverage 10x–20x.
        </li>
        <li className="my-1.5">
          Simulator ini untuk <b>edukasi</b>. Bukan saran keuangan, bukan sinyal,
          dan bukan ajakan trading.
        </li>
        <li className="my-1.5">
          Latihan dulu dengan paper trading / testnet bursa sampai konsisten, dan
          jangan pernah memakai uang kebutuhan hidup.
        </li>
      </ul>
    </div>
  );
}
