import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Section } from "./ui";

type Concept = {
  title: string;
  body: ReactNode;
  emphasized?: boolean;
};

const CONCEPTS: Concept[] = [
  {
    title: "Leverage",
    body: (
      <>
        Pengali ukuran posisi. Modal $100 dengan leverage 10x menjadi posisi
        $1.000. <b className="text-ink">Profit dan rugi sama-sama dikali 10.</b>{" "}
        Leverage tidak membuat peluang menang lebih besar, hanya membuat hasil
        lebih ekstrem.
      </>
    ),
  },
  {
    title: "Likuidasi",
    emphasized: true,
    body: (
      <>
        Penutupan paksa oleh bursa saat kerugianmu hampir menyamai margin.
        Posisi ditutup otomatis dan{" "}
        <b className="text-ink">margin hangus</b>. Semakin tinggi leverage,
        semakin dekat harga likuidasi dari entry.
      </>
    ),
  },
  {
    title: "Isolated vs Cross Margin",
    body: (
      <>
        <b className="text-ink">Isolated:</b> risiko hanya sebatas margin posisi
        itu, rugi maksimal jelas. <b className="text-ink">Cross:</b> seluruh
        saldo akun jadi jaminan, satu posisi buruk bisa menguras semua saldo.
        Pemula sebaiknya pakai Isolated.
      </>
    ),
  },
  {
    title: "Funding Rate",
    body: (
      <>
        Biaya berkala (umumnya tiap 8 jam) yang dibayar antara Long dan Short
        untuk menjaga harga perpetual dekat harga spot. Jika funding positif,{" "}
        <b className="text-ink">Long membayar Short</b>, dan sebaliknya. Posisi
        lama berarti biaya menumpuk.
      </>
    ),
  },
  {
    title: "Stop Loss dan Take Profit",
    body: (
      <>
        Order otomatis untuk menutup posisi di harga rugi atau untung yang kamu
        tentukan. <b className="text-ink">Stop loss adalah rem kamu</b>, pasang
        sebelum harga likuidasi agar kamu keluar dengan sisa margin, bukan nol.
      </>
    ),
  },
  {
    title: "Position Sizing",
    emphasized: true,
    body: (
      <>
        Aturan umum manajemen risiko: risikokan hanya{" "}
        <b className="text-ink">1-2% dari total modal</b> per trade. Jika total
        modal $1.000, kerugian maksimal per posisi idealnya $10 sampai $20,
        bukan seluruh $100 sekaligus di leverage 100x.
      </>
    ),
  },
];

export function ConceptsSection() {
  return (
    <Section
      index="05"
      title="Istilah penting yang wajib dipahami"
      description="Enam konsep ini menentukan hidup-matinya posisi futures kamu."
    >
      <dl className="grid gap-x-10 gap-y-5 md:grid-cols-2">
        {CONCEPTS.map((concept, index) => (
          <div
            key={concept.title}
            className="grid grid-cols-[2rem_1fr] gap-3 border-t border-hairline pt-4"
          >
            <span
              aria-hidden="true"
              className="font-mono text-xs tabular-nums text-ink-3"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <div>
              <dt
                className={cn(
                  "text-[15.5px] text-ink",
                  concept.emphasized ? "font-bold" : "font-semibold",
                )}
              >
                {concept.title}
              </dt>
              <dd className="mt-1.5 text-[13.5px] leading-relaxed text-ink-3">
                {concept.body}
              </dd>
            </div>
          </div>
        ))}
      </dl>
    </Section>
  );
}
