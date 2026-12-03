import type { ReactNode } from "react";
import { Section } from "./ui";

type FaqItem = {
  question: string;
  answer: ReactNode;
};

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Apakah kerugian bisa melebihi margin yang saya pasang?",
    answer:
      "Dengan mode Isolated, tidak — kerugian maksimal sebatas margin posisi tersebut. Dengan mode Cross, kerugian bisa menyedot seluruh saldo akun kamu karena semua saldo menjadi jaminan. Di kondisi ekstrem (harga bergerak sangat cepat / gap), bursa memiliki insurance fund, tapi jangan pernah mengandalkannya.",
  },
  {
    question: "Leverage berapa yang aman untuk pemula?",
    answer:
      "Tidak ada leverage yang benar-benar “aman”, tapi 2x–5x memberi ruang napas jauh lebih besar: di 5x, harga harus bergerak ±20% melawan arahmu sebelum likuidasi. Leverage 50x–125x bisa terlikuidasi hanya oleh fluktuasi normal BTC dalam hitungan menit (gerak 0,8%–2%).",
  },
  {
    question:
      "Kenapa harga likuidasi di simulator tidak persis 100% ÷ leverage?",
    answer:
      "Karena bursa mewajibkan maintenance margin (di sini diasumsikan 0,5%) — sisa margin minimum yang harus selalu ada. Jadi likuidasi terjadi sedikit lebih awal daripada perhitungan kasar 100% ÷ leverage.",
  },
  {
    question: "Apa bedanya futures perpetual dengan spot?",
    answer:
      "Di spot, kamu membeli BTC asli dan tidak bisa terlikuidasi — harga turun 50% pun koinmu tetap ada. Di futures perpetual, kamu memperdagangkan kontrak dengan leverage dan tanggal tanpa kedaluwarsa, ada harga likuidasi, dan ada funding rate berkala.",
  },
  {
    question: "Apakah chart di simulator ini harga BTC asli?",
    answer:
      "Bukan. Harga digerakkan oleh mesin simulasi acak di browser kamu (random walk dengan tren & volatilitas yang bisa kamu atur) supaya kamu bisa berlatih membaca pergerakan PnL kapan pun, termasuk memicu likuidasi dengan tombol lonjakan. Ini alat belajar — bukan koneksi ke bursa dan bukan sinyal trading.",
  },
];

export function FaqSection() {
  return (
    <Section title="Pertanyaan yang Sering Muncul">
      <div className="mt-3">
        {FAQ_ITEMS.map((item) => (
          <details
            key={item.question}
            className="mb-2 rounded-xl border border-hairline bg-surface px-4 py-1"
          >
            <summary className="cursor-pointer py-2.5 text-[15px] font-bold text-ink">
              {item.question}
            </summary>
            <p className="mb-3 text-sm text-ink-3">{item.answer}</p>
          </details>
        ))}
      </div>
    </Section>
  );
}
