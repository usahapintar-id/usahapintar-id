import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import LaporanUsahaClient from "@/components/LaporanUsahaClient";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/laporan" },
  title: "Laporan Keuangan & Pembukuan UMKM",
  description:
    "Pantau pemasukan, pengeluaran, rasio biaya, margin keuntungan usaha, nilai modal stok, serta piutang dan utang dalam satu laporan pembukuan UMKM.",
  keywords: ["pembukuan UMKM", "laporan keuangan UMKM", "keuntungan usaha", "arus kas"],
});

export default function LaporanPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Laporan Usaha" backHref="/" />
          <LaporanUsahaClient />
        </div>
      </section>
      <Footer />
    </main>
  );
}
