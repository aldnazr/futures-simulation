import type { Metadata } from "next";
import { CalculatorPage } from "@/components/calculator/CalculatorPage";

export const metadata: Metadata = {
  title: "Kalkulator Likuidasi BTC",
  description:
    "Hitung harga likuidasi posisi futures BTC dari harga entry, modal margin, arah, dan leverage. Lihat ukuran posisi, jarak ke likuidasi, dan bandingkan semua leverage.",
};

export default function CalculatorRoute() {
  return <CalculatorPage />;
}
