import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ToolPageHeader from "@/components/ToolPageHeader";
import KalkulatorSkalaProduksi from "@/components/KalkulatorSkalaProduksi";
import { denganOG } from "@/lib/metadata";

export const metadata: Metadata = denganOG({
  alternates: { canonical: "/skala-produksi" },
  title: "Kalkulator Skala Produksi & Takaran Resep",
  description:
    "Hitung otomatis kebutuhan bahan baku dan estimasi biaya produksi saat menaikkan atau menurunkan target jumlah produksi usaha kuliner dan UMKM.",
});

export default function SkalaProduksiPage() {
  return (
    <main>
      <Header />
      <section className="px-4 py-6 sm:px-6 sm:py-8">
        <div className="mx-auto max-w-6xl">
          <ToolPageHeader title="Kalkulator Produksi" backHref="/" />
          <KalkulatorSkalaProduksi />
        </div>
      </section>
      <Footer />
    </main>
  );
}
