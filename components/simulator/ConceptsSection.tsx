import type { ReactNode } from "react";
import { Section } from "./ui";

type Concept = {
  icon: string;
  title: string;
  body: ReactNode;
};

const CONCEPTS: Concept[] = [
  {
    icon: "⚖️",
    title: "Leverage",
    body: (
      <>
        Pengali ukuran posisi. Modal $100 dengan leverage 10x = posisi $1.000.{" "}
        <b className="text-ink">Profit dan rugi sama-sama dikali 10.</b>{" "}
        Leverage tidak membuat peluang menang lebih besar — hanya membuat hasil
        lebih ekstrem.
      </>
    ),
  },
  {
    icon: "💥",
    title: "Likuidasi",
    body: (
      <>
        Penutupan paksa oleh bursa saat kerugianmu hampir menyamai margin.
        Posisi ditutup otomatis dan <b className="text-ink">margin hangus</b>.
        Semakin tinggi leverage, semakin dekat harga likuidasi dari entry.
      </>
    ),
  },
  {
    icon: "🧱",
    title: "Isolated vs Cross Margin",
    body: (
      <>
        <b className="text-ink">Isolated:</b> risiko hanya sebatas margin
        posisi itu — rugi maksimal jelas.{" "}
        <b className="text-ink">Cross:</b> seluruh saldo akun jadi jaminan — satu
        posisi buruk bisa menguras semua saldo. Pemula: pakai Isolated.
      </>
    ),
  },
  {
    icon: "🔄",
    title: "Funding Rate",
    body: (
      <>
        Biaya berkala (umumnya tiap 8 jam) yang dibayar antara Long dan Short
        untuk menjaga harga perpetual dekat harga spot. Jika funding positif,{" "}
        <b className="text-ink">Long membayar Short</b>, dan sebaliknya. Posisi
        lama = biaya menumpuk.
      </>
    ),
  },
  {
    icon: "🛑",
    title: "Stop Loss & Take Profit",
    body: (
      <>
        Order otomatis untuk menutup posisi di harga rugi / untung yang kamu
        tentukan. <b className="text-ink">Stop loss adalah rem kamu</b> — pasang
        sebelum harga likuidasi agar kamu keluar dengan sisa margin, bukan nol.
      </>
    ),
  },
  {
    icon: "📐",
    title: "Position Sizing",
    body: (
      <>
        Aturan umum manajemen risiko: risikokan hanya{" "}
        <b className="text-ink">1–2% dari total modal</b> per trade. Jika total
        modal $1.000, kerugian maksimal per posisi idealnya $10–$20 — bukan
        seluruh $100 sekaligus di leverage 100x.
      </>
    ),
  },
];

export function ConceptsSection() {
  return (
    <Section
      title="Istilah Penting yang Wajib Dipahami"
      description="Enam konsep ini menentukan hidup-matinya posisi futures kamu:"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {CONCEPTS.map((concept) => (
          <div
            key={concept.title}
            className="rounded-card border border-hairline bg-surface p-4.5"
          >
            <div className="mb-2.5 grid h-10 w-10 place-items-center rounded-[10px] bg-link/10 text-xl">
              {concept.icon}
            </div>
            <h3 className="mb-1.5 text-[15.5px] font-semibold text-ink">
              {concept.title}
            </h3>
            <p className="text-[13.5px] text-ink-3">{concept.body}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
