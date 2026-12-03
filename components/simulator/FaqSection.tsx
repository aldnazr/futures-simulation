import { Accordion, type AccordionItem } from "./Accordion";
import { Section } from "./ui";

const FAQ_ITEMS: AccordionItem[] = [
  {
    question: "Apakah kerugian bisa melebihi margin yang saya pasang?",
    answer:
      "Dengan mode Isolated, tidak. Kerugian maksimal sebatas margin posisi tersebut. Dengan mode Cross, kerugian bisa menyedot seluruh saldo akun kamu karena semua saldo menjadi jaminan. Di kondisi ekstrem seperti harga bergerak sangat cepat atau gap, bursa memiliki insurance fund, tapi jangan pernah mengandalkannya.",
  },
  {
    question: "Leverage berapa yang aman untuk pemula?",
    answer:
      "Tidak ada leverage yang benar-benar aman. Leverage kecil seperti 2x sampai 5x memberi ruang napas jauh lebih besar: di 5x, harga harus bergerak sekitar 19,5% melawan arahmu sebelum likuidasi. Di 50x jaraknya hanya sekitar 1,5%, dan di 125x sekitar 0,3%. Semakin kecil jaraknya, semakin mudah harga menyentuhnya.",
  },
  {
    question:
      "Kenapa harga likuidasi di simulator tidak persis 100% dibagi leverage?",
    answer:
      "Karena bursa mewajibkan maintenance margin (di sini diasumsikan 0,5%), yaitu sisa margin minimum yang harus selalu ada. Jadi likuidasi terjadi sedikit lebih awal daripada perhitungan kasar 100% dibagi leverage.",
  },
  {
    question: "Apa bedanya futures perpetual dengan spot?",
    answer:
      "Di spot, kamu membeli BTC asli dan tidak bisa terlikuidasi. Harga turun 50% pun koinmu tetap ada. Di futures perpetual, kamu memperdagangkan kontrak dengan leverage tanpa tanggal kedaluwarsa, ada harga likuidasi, dan ada funding rate berkala.",
  },
  {
    question: "Apakah chart di simulator ini harga BTC asli?",
    answer:
      "Bukan. Harga digerakkan oleh mesin simulasi acak di browser kamu, yaitu random walk dengan tren dan volatilitas yang bisa kamu atur, supaya kamu bisa berlatih membaca pergerakan PnL kapan pun, termasuk memicu likuidasi dengan tombol lonjakan. Ini alat belajar, bukan koneksi ke bursa dan bukan sinyal trading.",
  },
];

export function FaqSection() {
  return (
    <Section
      index="06"
      title="Pertanyaan yang sering muncul"
      className="max-w-3xl"
    >
      <Accordion items={FAQ_ITEMS} />
    </Section>
  );
}
