import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import LaporanUsahaClient from "@/components/LaporanUsahaClient";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/laporan" },
  title: "Laporan Usaha",
  description:
    "Pantau pemasukan, pengeluaran, saldo, grafik arus kas, nilai stok, serta piutang dan utang usaha.",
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
